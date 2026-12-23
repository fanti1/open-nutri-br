import type { agendaService } from './agendaService';
import type { backupService } from './backupService';
import type { ReminderScheduler } from './reminders';
import type { taskService } from './taskService';

interface RestoreDependencies {
  backup: ReturnType<typeof backupService>;
  agenda: ReturnType<typeof agendaService>;
  taskActions: ReturnType<typeof taskService>;
  reminders: ReminderScheduler;
}

/**
 * Restaura o backup e refaz os lembretes. Os que o aparelho já tinha são
 * cancelados antes: eram dos dados substituídos e tocariam em duplicidade.
 * Uma falha nos lembretes não desfaz a restauração, que já terminou; devolve
 * false para a tela avisar.
 */
export async function restoreBackup({ backup, agenda, taskActions, reminders }: RestoreDependencies, json: string): Promise<boolean> {
  await backup.restore(backup.parse(json));
  try {
    await reminders.cancelAll();
    await agenda.rescheduleAll();
    await taskActions.rescheduleAll();
    return true;
  } catch {
    return false;
  }
}
