import { reminderNotice } from '../reminderNotice';

describe('aviso de lembrete que não ficou ativo', () => {
  const now = new Date('2026-11-10T12:00:00Z');

  it('sem lembrete pedido ou com a notificação agendada, não há aviso', () => {
    expect(reminderNotice(null, null, now)).toBeNull();
    expect(reminderNotice(new Date('2026-11-10T13:00:00Z'), 'n1', now)).toBeNull();
  });

  it('diz se o horário já passou ou se falta a permissão', () => {
    expect(reminderNotice(new Date('2026-11-10T11:30:00Z'), null, now)).toMatch(/já passou/);
    expect(reminderNotice(new Date('2026-11-10T13:00:00Z'), null, now)).toMatch(/permita as notificações/);
  });
});
