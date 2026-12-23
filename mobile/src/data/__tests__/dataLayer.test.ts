import { subscribeToChanges, type Table } from '../changes';
import { migrate, SCHEMA_VERSION } from '../db/migrations';
import { createTestDatabase } from '../db/testing/sqlJsDatabase';
import type { SqlDatabase } from '../db/types';
import { attachmentsRepository, AttachmentTooLargeError, MAX_ATTACHMENT_BYTES } from '../repositories/attachments';
import { calculationsRepository } from '../repositories/calculations';
import { consultationsRepository } from '../repositories/consultations';
import { mealPlansRepository } from '../repositories/mealPlans';
import { patientsRepository } from '../repositories/patients';
import { settingsRepository } from '../repositories/settings';
import { tasksRepository } from '../repositories/tasks';
import { agendaService } from '../services/agendaService';
import { backupOverdue, backupService, InvalidBackupError } from '../services/backupService';
import type { ReminderScheduler } from '../services/reminders';
import { restoreBackup } from '../services/restoreBackup';
import { taskService } from '../services/taskService';

async function freshDb(): Promise<SqlDatabase> {
  const db = await createTestDatabase();
  await migrate(db);
  return db;
}

function fakeScheduler() {
  const scheduled = new Map<string, { at: Date; title: string; body: string }>();
  let counter = 0;
  const scheduler: ReminderScheduler = {
    async schedule(at, title, body) {
      const id = `n${++counter}`;
      scheduled.set(id, { at, title, body });
      return id;
    },
    async cancel(id) {
      scheduled.delete(id);
    },
    async cancelAll() {
      scheduled.clear();
    },
  };
  return { scheduler, scheduled };
}

const maria = { name: 'Maria Silva', birth_date: '1985-03-10', sex: 'female' as const };

describe('migrations', () => {
  it('creates the schema and records the version', async () => {
    const db = await freshDb();
    const row = await db.getFirstAsync<{ user_version: number }>('PRAGMA user_version;');
    expect(row?.user_version).toBe(SCHEMA_VERSION);
  });

  it('is idempotent', async () => {
    const db = await freshDb();
    await expect(migrate(db)).resolves.toBeUndefined();
  });
});

describe('patients', () => {
  it('creates, searches, updates and lists patients', async () => {
    const db = await freshDb();
    const repo = patientsRepository(db);

    const id = await repo.create(maria);
    await repo.create({ name: 'João Souza', birth_date: '2018-01-01', sex: 'male' });

    expect((await repo.list('mar')).map((p) => p.name)).toEqual(['Maria Silva']);
    expect(await repo.count()).toBe(2);

    await repo.update(id, { ...maria, name: 'Maria S. Oliveira' });
    expect((await repo.get(id))?.name).toBe('Maria S. Oliveira');
  });

  it('search ignores accents and case, matches words in any order, and the list is in Portuguese alphabetical order', async () => {
    const repo = patientsRepository(await freshDb());
    for (const name of ['Zélia Reis', 'Érica João Ávila', 'bruno reis', 'Ágata Reis']) await repo.create({ ...maria, name });

    expect((await repo.list()).map((p) => p.name)).toEqual(['Ágata Reis', 'bruno reis', 'Érica João Ávila', 'Zélia Reis']);
    for (const term of ['erica', 'ÉRICA', 'joao', 'avila erica ']) expect((await repo.list(term)).map((p) => p.name)).toEqual(['Érica João Ávila']);
    // Curinga do SQL é só um caractere: não lista todo mundo.
    expect(await repo.list('%')).toEqual([]);
  });

  it('removing a patient removes their whole record (consultations, calculations, attachments)', async () => {
    const db = await freshDb();
    const id = await patientsRepository(db).create(maria);
    await consultationsRepository(db).create({ patient_id: id, occurred_at: '2026-01-10T10:00:00.000Z', kind: 'consulta', weight_kg: 70 });
    await calculationsRepository(db).create({
      patient_id: id, calculator_slug: 'imc', calculator_name: 'IMC', inputs: {}, values: { value: 22 }, classification: 'eutrofia', formula_version: 'v1',
    });

    await patientsRepository(db).remove(id);

    expect(await consultationsRepository(db).listByPatient(id)).toEqual([]);
    expect(await calculationsRepository(db).listByPatient(id)).toEqual([]);
  });

  it('notifies subscribers about which tables changed', async () => {
    const db = await freshDb();
    const seen: Table[][] = [];
    const unsubscribe = subscribeToChanges((changed) => seen.push([...changed]));

    await patientsRepository(db).create(maria);
    unsubscribe();

    expect(seen).toEqual([['patients']]);
  });
});

describe('consultations', () => {
  it('combines the latest value of each measurement across consultations (calculator auto-fill)', async () => {
    const db = await freshDb();
    const patientId = await patientsRepository(db).create(maria);
    const repo = consultationsRepository(db);

    await repo.create({ patient_id: patientId, occurred_at: '2026-01-10T10:00:00.000Z', kind: 'consulta', weight_kg: 72, height_cm: 165 });
    await repo.create({ patient_id: patientId, occurred_at: '2026-02-10T10:00:00.000Z', kind: 'retorno', weight_kg: 70 });

    expect(await repo.latestMeasurements(patientId)).toEqual({ weight_kg: 70, height_cm: 165 });
    expect((await repo.measurementSeries(patientId, 'weight_kg')).map((p) => p.value)).toEqual([72, 70]);
  });
});

describe('measurements at a given consultation', () => {
  it('uses the values up to that date, not the latest ones', async () => {
    const db = await freshDb();
    const patient_id = await patientsRepository(db).create(maria);
    const repo = consultationsRepository(db);
    await repo.create({ patient_id, occurred_at: '2026-01-10T10:00:00.000Z', kind: 'consulta', weight_kg: 82, height_cm: 164 });
    await repo.create({ patient_id, occurred_at: '2026-02-10T10:00:00.000Z', kind: 'retorno', weight_kg: 80 });
    await repo.create({ patient_id, occurred_at: '2026-03-10T10:00:00.000Z', kind: 'retorno', weight_kg: 77, waist_cm: 82 });

    expect(await repo.latestMeasurements(patient_id, '2026-02-10T10:00:00.000Z')).toEqual({ weight_kg: 80, height_cm: 164 });
    expect(await repo.latestMeasurements(patient_id)).toEqual({ weight_kg: 77, height_cm: 164, waist_cm: 82 });
  });
});

describe('calculations', () => {
  it('stores results and ranks the most used calculators', async () => {
    const db = await freshDb();
    const repo = calculationsRepository(db);
    const base = { inputs: { weight_kg: 70 }, values: { value: 1 }, classification: null, formula_version: 'v1' };

    await repo.create({ ...base, calculator_slug: 'imc', calculator_name: 'IMC' });
    await repo.create({ ...base, calculator_slug: 'imc', calculator_name: 'IMC' });
    await repo.create({ ...base, calculator_slug: 'glim', calculator_name: 'GLIM' });

    expect(await repo.mostUsedSlugs()).toEqual(['imc', 'glim']);
    expect((await repo.recent(1))[0].inputs).toEqual({ weight_kg: 70 });
  });
});

describe('attachments', () => {
  it('rejects files over the size limit', async () => {
    const db = await freshDb();
    const patientId = await patientsRepository(db).create(maria);

    await expect(
      attachmentsRepository(db).create({ patient_id: patientId, name: 'x.pdf', mime_type: 'application/pdf', size_bytes: MAX_ATTACHMENT_BYTES + 1, content_base64: '' }),
    ).rejects.toBeInstanceOf(AttachmentTooLargeError);
  });
});

describe('meal plans', () => {
  it('keeps foods per meal in order, duplicates a plan and is removed with the patient', async () => {
    const db = await freshDb();
    const patientId = await patientsRepository(db).create(maria);
    const repo = mealPlansRepository(db);

    const planId = await repo.create({ patient_id: patientId, kind: 'plano', title: 'Plano Maria', target_kcal: 1800 });
    await repo.addItem(planId, { meal: 'almoco', food_id: 1, food_name: 'Arroz, integral, cozido', quantity_g: 150, household_measure: '4 col. sopa' });
    await repo.addItem(planId, { meal: 'almoco', food_id: 561, food_name: 'Feijão, carioca, cozido', quantity_g: 100 });
    await repo.addItem(planId, { meal: 'cafe_da_manha', food_id: 1, food_name: 'Arroz, integral, cozido', quantity_g: 50 });

    const items = await repo.items(planId);
    expect(items.filter((i) => i.meal === 'almoco').map((i) => i.position)).toEqual([0, 1]);
    expect((await repo.list(patientId))[0]).toMatchObject({ title: 'Plano Maria', item_count: 3, patient_name: 'Maria Silva' });

    const copyId = await repo.duplicate(planId, 'Plano Maria (retorno)');
    expect((await repo.items(copyId)).map((i) => i.quantity_g).sort((a, b) => a - b)).toEqual([50, 100, 150]);
    expect((await repo.get(copyId))?.target_kcal).toBe(1800);

    const rice = items.find((i) => i.meal === 'almoco' && i.food_id === 1)!;
    await repo.updateItem(rice.id, { quantity_g: 200 });
    expect((await repo.items(planId)).find((i) => i.id === rice.id)?.quantity_g).toBe(200);

    await patientsRepository(db).remove(patientId);
    expect(await repo.list()).toEqual([]);
    expect(await repo.items(planId)).toEqual([]);
  });
  it('duplicates a plan in one batch, keeping meal order and renumbering positions', async () => {
    const db = await freshDb();
    const repo = mealPlansRepository(db);
    const planId = await repo.create({ kind: 'plano', title: 'Plano' });
    for (const [meal, food_id] of [['almoco', 1], ['almoco', 2], ['almoco', 3], ['jantar', 4]] as const) {
      await repo.addItem(planId, { meal, food_id, food_name: `Alimento ${food_id}`, quantity_g: 100 });
    }
    // Buraco na numeração (0, 2): a cópia sai 0, 1 — como addItem() faria item a item.
    await repo.removeItem((await repo.items(planId)).find((i) => i.food_id === 2)!.id);

    const changes: Table[][] = [];
    const unsubscribe = subscribeToChanges((changed) => changes.push([...changed]));
    const copyId = await repo.duplicate(planId, 'Cópia');
    unsubscribe();

    const copy = await repo.items(copyId);
    const byMeal = (meal: string) => copy.filter((i) => i.meal === meal).map((i) => [i.food_id, i.position]);
    expect(byMeal('almoco')).toEqual([
      [1, 0],
      [3, 1],
    ]);
    expect(byMeal('jantar')).toEqual([[4, 0]]);
    expect(new Set(copy.map((i) => i.id)).size).toBe(3);
    // Um aviso ao criar o plano e um pelos alimentos — não um por alimento.
    expect(changes).toEqual([['meal_plans'], ['meal_plans', 'meal_plan_items']]);
  });
});

describe('settings and favorites', () => {
  it('returns defaults, persists values and toggles favorites', async () => {
    const db = await freshDb();
    const repo = settingsRepository(db);

    expect((await repo.all()).onboarding_done).toBe(false);
    await repo.set('onboarding_done', true);
    expect((await repo.all()).onboarding_done).toBe(true);

    expect(await repo.toggleFavorite('imc')).toBe(true);
    expect(await repo.favoriteSlugs()).toEqual(['imc']);
    expect(await repo.toggleFavorite('imc')).toBe(false);
    expect(await repo.favoriteSlugs()).toEqual([]);
  });

  it('an unreadable value falls back to the default instead of keeping the app from opening', async () => {
    const db = await freshDb();
    const repo = settingsRepository(db);
    await repo.set('onboarding_done', true);
    await db.runAsync("INSERT INTO settings (key, value) VALUES ('theme', '{quebrado')");
    expect(await repo.all()).toMatchObject({ theme: 'system', onboarding_done: true });
  });

  it('remembers the profile chosen for each calculator separately', async () => {
    const db = await freshDb();
    const repo = settingsRepository(db);

    expect((await repo.all()).calculator_profiles).toEqual({});

    await repo.setCalculatorProfile('harris-benedict', { stage: 'adulto', sex: 'female' });
    await repo.setCalculatorProfile('mna-sf', { stage: 'idoso', sex: 'male' });
    await repo.setCalculatorProfile('harris-benedict', { stage: 'idoso', sex: 'female' });

    expect((await repo.all()).calculator_profiles).toEqual({
      'harris-benedict': { stage: 'idoso', sex: 'female' },
      'mna-sf': { stage: 'idoso', sex: 'male' },
    });
  });
});

describe('agenda service', () => {
  const future = new Date(Date.now() + 3 * 24 * 3600_000);

  it('schedules the reminder N minutes before the appointment', async () => {
    const db = await freshDb();
    const { scheduler, scheduled } = fakeScheduler();

    await agendaService(db, scheduler).create({ title: 'Retorno Maria', starts_at: future.toISOString(), duration_minutes: 60, reminder_minutes: 30 });

    const [reminder] = [...scheduled.values()];
    expect(reminder.at.getTime()).toBe(future.getTime() - 30 * 60_000);
    expect(reminder.body).toBe('Retorno Maria');
  });

  it('reschedules on edit and cancels when done or removed', async () => {
    const db = await freshDb();
    const { scheduler, scheduled } = fakeScheduler();
    const agenda = agendaService(db, scheduler);

    const id = await agenda.create({ title: 'A', starts_at: future.toISOString(), duration_minutes: 60, reminder_minutes: 30 });
    await agenda.update(id, { title: 'A', starts_at: future.toISOString(), duration_minutes: 60, reminder_minutes: 60 });
    expect(scheduled.size).toBe(1);
    expect([...scheduled.values()][0].at.getTime()).toBe(future.getTime() - 60 * 60_000);

    await agenda.setStatus(id, 'realizado');
    expect(scheduled.size).toBe(0);

    const other = await agenda.create({ title: 'B', starts_at: future.toISOString(), duration_minutes: 30, reminder_minutes: 15 });
    await agenda.remove(other);
    expect(scheduled.size).toBe(0);
  });

  it('does not schedule anything without a reminder', async () => {
    const db = await freshDb();
    const { scheduler, scheduled } = fakeScheduler();

    await agendaService(db, scheduler).create({ title: 'Sem lembrete', starts_at: future.toISOString(), duration_minutes: 60 });

    expect(scheduled.size).toBe(0);
  });
});

describe('task service', () => {
  it('schedules a reminder and cancels it when the task is completed', async () => {
    const db = await freshDb();
    const { scheduler, scheduled } = fakeScheduler();
    const tasks = taskService(db, scheduler);
    const remindAt = new Date(Date.now() + 3600_000).toISOString();

    const id = await tasks.create({ title: 'Enviar plano alimentar', remind_at: remindAt });
    expect(scheduled.size).toBe(1);

    await tasks.setDone(id, true);
    expect(scheduled.size).toBe(0);
    expect(await tasksRepository(db).countOpen()).toBe(0);
  });
});

describe('backup', () => {
  it('reminds when there was never a backup or the last one is older than 7 days', () => {
    const now = new Date('2026-09-23T12:00:00Z');
    expect(backupOverdue(null, now)).toBe(true);
    expect(backupOverdue('2026-09-20T12:00:00Z', now)).toBe(false);
    expect(backupOverdue('2026-09-15T12:00:00Z', now)).toBe(true);
  });

  it('carries meal plans but never the device PIN or error log (a forgotten PIN is fixed by reinstalling + restoring)', async () => {
    const source = await freshDb();
    const patientId = await patientsRepository(source).create(maria);
    const planId = await mealPlansRepository(source).create({ patient_id: patientId, kind: 'plano', title: 'Plano' });
    await mealPlansRepository(source).addItem(planId, { meal: 'almoco', food_id: 1, food_name: 'Arroz, integral, cozido', quantity_g: 100 });
    const sourceLock = { pin_hash: 'hash-origem', salt: 's', pin_length: 4, biometrics: false, timeout_s: 60 };
    await settingsRepository(source).set('app_lock', sourceLock);
    await settingsRepository(source).set('theme', 'dark');
    const errorAt = (message: string) => [{ at: '2026-10-28T10:00:00.000Z', message, stack: null, route: '/', appVersion: '1.0.0' }];
    await settingsRepository(source).saveErrorLog(errorAt('erro-origem'));

    const file = await backupService(source).exportData();
    expect(JSON.stringify(file)).not.toContain('hash-origem');
    expect(JSON.stringify(file)).not.toContain('erro-origem');

    const target = await freshDb();
    const targetLock = { ...sourceLock, pin_hash: 'hash-destino' };
    await settingsRepository(target).set('app_lock', targetLock);
    await settingsRepository(target).saveErrorLog(errorAt('erro-destino'));
    await backupService(target).restore(backupService(target).parse(JSON.stringify(file)));

    expect((await mealPlansRepository(target).items(planId))[0].food_name).toBe('Arroz, integral, cozido');
    const restored = await settingsRepository(target).all();
    expect(restored.theme).toBe('dark');
    expect(restored.app_lock).toEqual(targetLock);
    expect(restored.error_log).toEqual(errorAt('erro-destino'));
  });

  it('round-trips every table into a fresh device and drops notification ids', async () => {
    const source = await freshDb();
    const { scheduler } = fakeScheduler();
    const patientId = await patientsRepository(source).create(maria);
    await consultationsRepository(source).create({ patient_id: patientId, occurred_at: '2026-01-10T10:00:00.000Z', kind: 'consulta', weight_kg: 70 });
    await attachmentsRepository(source).create({ patient_id: patientId, name: 'exame.pdf', mime_type: 'application/pdf', size_bytes: 3, content_base64: 'YWJj' });
    await taskService(source, scheduler).create({ title: 'Ligar', remind_at: new Date(Date.now() + 3600_000).toISOString() });
    await settingsRepository(source).toggleFavorite('imc');

    const file = await backupService(source).exportData();

    const target = await freshDb();
    const backup = backupService(target);
    await backup.restore(backup.parse(JSON.stringify(file)));

    expect((await patientsRepository(target).list()).map((p) => p.name)).toEqual(['Maria Silva']);
    expect(await consultationsRepository(target).latestMeasurements(patientId)).toEqual({ weight_kg: 70 });
    expect((await attachmentsRepository(target).content((await attachmentsRepository(target).listByPatient(patientId))[0].id))?.content_base64).toBe('YWJj');
    expect((await tasksRepository(target).list())[0].notification_id).toBeNull();
    expect(await settingsRepository(target).favoriteSlugs()).toEqual(['imc']);
  });

  it('restoring replaces existing data instead of merging', async () => {
    const empty = await backupService(await freshDb()).exportData();
    const db = await freshDb();
    await patientsRepository(db).create(maria);

    await backupService(db).restore(empty);

    expect(await patientsRepository(db).count()).toBe(0);
  });

  it('restoring cancels the reminders of the replaced data and schedules the restored ones once', async () => {
    const db = await freshDb();
    const { scheduler, scheduled } = fakeScheduler();
    const services = { backup: backupService(db), agenda: agendaService(db, scheduler), taskActions: taskService(db, scheduler), reminders: scheduler };
    const appointment = { starts_at: '2099-01-10T13:00:00.000Z', duration_minutes: 60, reminder_minutes: 60 };

    await services.agenda.create({ ...appointment, title: 'No backup' });
    const file = JSON.stringify(await services.backup.exportData());
    await services.agenda.create({ ...appointment, title: 'Depois do backup' });
    expect(scheduled.size).toBe(2);

    expect(await restoreBackup(services, file)).toBe(true);
    expect([...scheduled.values()].map((n) => n.body)).toEqual(['No backup']);
  });

  it('a failure in the reminders does not turn a finished restore into an error', async () => {
    const db = await freshDb();
    const { scheduler } = fakeScheduler();
    const broken: ReminderScheduler = { ...scheduler, cancelAll: () => Promise.reject(new Error('sem serviço')) };
    const services = { backup: backupService(db), agenda: agendaService(db, broken), taskActions: taskService(db, broken), reminders: broken };
    await patientsRepository(db).create(maria);
    const file = JSON.stringify(await services.backup.exportData());

    expect(await restoreBackup(services, file)).toBe(false);
    expect(await patientsRepository(db).count()).toBe(1);
  });

  it('rejects files that are not OpenNutri backups or come from a newer app version', async () => {
    const backup = backupService(await freshDb());

    expect(() => backup.parse('not json')).toThrow(InvalidBackupError);
    expect(() => backup.parse(JSON.stringify({ format: 'other', data: {} }))).toThrow(InvalidBackupError);
    expect(() => backup.parse(JSON.stringify({ format: 'opennutri-br-backup', schema_version: 999, data: {} }))).toThrow(/versão mais nova/);
    expect(() => backup.parse(JSON.stringify({ format: 'opennutri-br-backup', schema_version: 1, data: { patients: 'x' } }))).toThrow(/corrompido/);
    expect(() => backup.parse(JSON.stringify({ format: 'opennutri-br-backup', schema_version: 1, data: { patients: [1] } }))).toThrow(/corrompido/);
  });

  it('only writes columns the table really has (a tampered file cannot inject SQL)', async () => {
    const source = await freshDb();
    const patientId = await patientsRepository(source).create(maria);
    const file = await backupService(source).exportData();
    const hostile = 'name) VALUES (1); DROP TABLE patients; --';
    file.data.patients = file.data.patients!.map((row) => ({ ...row, [hostile]: 'x', coluna_futura: 'y' }));

    const target = await freshDb();
    await backupService(target).restore(backupService(target).parse(JSON.stringify(file)));

    expect((await patientsRepository(target).get(patientId))?.name).toBe('Maria Silva');
  });
});

describe('change notifications', () => {
  it('deleting a patient refreshes the screens of everything deleted with it, meal plans included', async () => {
    const db = await freshDb();
    const patientId = await patientsRepository(db).create(maria);
    await mealPlansRepository(db).create({ patient_id: patientId, kind: 'plano', title: 'Plano' });

    const changed = new Set<Table>();
    const unsubscribe = subscribeToChanges((tables) => tables.forEach((table) => changed.add(table)));
    await patientsRepository(db).remove(patientId);
    unsubscribe();

    expect(changed).toEqual(new Set(['patients', 'consultations', 'calculations', 'attachments', 'tasks', 'appointments', 'meal_plans', 'meal_plan_items']));
    expect(await mealPlansRepository(db).list()).toEqual([]);
  });

  it('meal plan updates ignore keys that are not editable columns', async () => {
    const db = await freshDb();
    const planId = await mealPlansRepository(db).create({ kind: 'plano', title: 'Plano' });

    const fields = { title: 'Novo', 'id = 1; --': 'x' } as unknown as { title: string };
    await mealPlansRepository(db).update(planId, fields);

    expect((await mealPlansRepository(db).get(planId))?.title).toBe('Novo');
  });
});

describe('patient record counts', () => {
  it('counts each tab of the record without loading the lists', async () => {
    const db = await freshDb();
    const patientId = await patientsRepository(db).create(maria);
    await consultationsRepository(db).create({ patient_id: patientId, occurred_at: '2026-01-10T10:00:00.000Z', kind: 'consulta', weight_kg: 70, height_cm: 165 });
    await consultationsRepository(db).create({ patient_id: patientId, occurred_at: '2026-02-10T10:00:00.000Z', kind: 'retorno', weight_kg: 68 });
    await mealPlansRepository(db).create({ patient_id: patientId, kind: 'plano', title: 'Plano' });

    expect(await patientsRepository(db).recordCounts(patientId)).toEqual({ consultations: 2, calculations: 0, attachments: 0, mealPlans: 1 });
    // Cada medida vem do atendimento mais recente que a tem.
    expect(await consultationsRepository(db).latestMeasurements(patientId)).toEqual({ weight_kg: 68, height_cm: 165 });
  });
});

describe('migration failure', () => {
  it('rolls back and leaves no transaction open', async () => {
    const db = await createTestDatabase();
    const broken = { ...db, execAsync: async (sql: string) => (sql.startsWith('BEGIN;') ? db.execAsync('BEGIN; CREATE TABLE x (a); SELECT * FROM tabela_inexistente;') : db.execAsync(sql)) };

    await expect(migrate(broken)).rejects.toThrow();
    // Sem ROLLBACK, este BEGIN falharia com "cannot start a transaction within a transaction".
    await expect(db.execAsync('BEGIN; COMMIT;')).resolves.toBeUndefined();
    expect(await db.getAllAsync("SELECT name FROM sqlite_master WHERE name = 'x'")).toEqual([]);
  });
});
