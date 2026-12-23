import { useLocalSearchParams } from 'expo-router';
import { useData } from '../../src/data/DataProvider';
import { usePatient } from '../../src/data/hooks';
import { AppointmentForm } from '../../src/features/agenda/AppointmentForm';
import { toastAppointmentSaved } from '../../src/features/agenda/reminderToast';
import { isSameDay, parseDate } from '../../src/lib/format';
import { useGoBack } from '../../src/lib/useGoBack';
import { Screen } from '../../src/ui/Screen';

function initialStart(date?: string): string {
  const now = new Date();
  const start = date ? parseDate(date) : now;
  // Outro dia: 9h. Hoje: a próxima hora cheia, porque as 9h podem já ter passado.
  if (date && !isSameDay(start, now)) start.setHours(9, 0, 0, 0);
  else start.setHours(now.getHours() + 1, 0, 0, 0);
  return start.toISOString();
}

export default function NewAppointmentScreen() {
  const { date, patientId } = useLocalSearchParams<{ date?: string; patientId?: string }>();
  const goBack = useGoBack();
  const { agenda, appointments } = useData();
  const { data: patient, loading } = usePatient(patientId);

  return (
    <Screen back title="Novo compromisso">
      {(!patientId || !loading) && (
        <AppointmentForm
          initial={{ starts_at: initialStart(date), patient_id: patient?.id ?? null, patient_name: patient?.name ?? null }}
          submitLabel="Agendar"
          onSubmit={async (input) => {
            const id = await agenda.create(input);
            toastAppointmentSaved('Compromisso agendado', await appointments.get(id));
            goBack();
          }}
        />
      )}
    </Screen>
  );
}
