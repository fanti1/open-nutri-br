import { Platform } from 'react-native';
import type { Appointment, Task } from '../../data/models';
import { toast } from '../../ui/Toast';
import { reminderNotice } from './reminderNotice';

function toastSaved(message: string, remindAt: Date | null, notificationId: string | null): void {
  const notice = Platform.OS === 'web' ? null : reminderNotice(remindAt, notificationId);
  if (notice) toast.error(`${message}, mas ${notice}.`);
  else toast.success(message);
}

/** Aviso ao salvar um compromisso: confirma, ou diz que o lembrete pedido não ficou ativo. */
export function toastAppointmentSaved(message: string, appointment: Appointment | null): void {
  const wanted = appointment?.status === 'agendado' && appointment.reminder_minutes != null;
  const remindAt = wanted ? new Date(new Date(appointment.starts_at).getTime() - appointment.reminder_minutes! * 60_000) : null;
  toastSaved(message, remindAt, appointment?.notification_id ?? null);
}

/** O mesmo, para tarefas. */
export function toastTaskSaved(message: string, task: Task | null): void {
  toastSaved(message, task?.remind_at && !task.done ? new Date(task.remind_at) : null, task?.notification_id ?? null);
}
