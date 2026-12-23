/**
 * O lembrete pedido não foi agendado no aparelho? Explica por quê — um lembrete
 * que nunca vai tocar não pode parecer ativo. (No navegador, o formulário já avisa.)
 */
export function reminderNotice(remindAt: Date | null, notificationId: string | null, now = new Date()): string | null {
  if (!remindAt || notificationId) return null;
  return remindAt <= now ? 'sem lembrete: o horário do aviso já passou' : 'sem lembrete: permita as notificações do app nos ajustes do aparelho';
}
