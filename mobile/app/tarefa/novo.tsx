import { useLocalSearchParams } from 'expo-router';
import { useData } from '../../src/data/DataProvider';
import { usePatient } from '../../src/data/hooks';
import { toastTaskSaved } from '../../src/features/agenda/reminderToast';
import { TaskForm } from '../../src/features/tasks/TaskForm';
import { useGoBack } from '../../src/lib/useGoBack';
import { Screen } from '../../src/ui/Screen';

export default function NewTaskScreen() {
  const { patientId } = useLocalSearchParams<{ patientId?: string }>();
  const goBack = useGoBack();
  const { taskActions, tasks } = useData();
  const { data: patient, loading } = usePatient(patientId);

  return (
    <Screen back title="Nova tarefa">
      {(!patientId || !loading) && (
        <TaskForm
          initial={{ patient_id: patient?.id ?? null, patient_name: patient?.name ?? null }}
          submitLabel="Adicionar tarefa"
          onSubmit={async (input) => {
            const id = await taskActions.create(input);
            toastTaskSaved('Tarefa adicionada', await tasks.get(id));
            goBack();
          }}
        />
      )}
    </Screen>
  );
}
