import { useLocalSearchParams } from 'expo-router';
import { View } from 'react-native';
import { useData } from '../../src/data/DataProvider';
import { usePatient } from '../../src/data/hooks';
import { useLiveQuery } from '../../src/data/useLiveQuery';
import { toastTaskSaved } from '../../src/features/agenda/reminderToast';
import { TaskForm } from '../../src/features/tasks/TaskForm';
import { useGoBack } from '../../src/lib/useGoBack';
import { Button } from '../../src/ui/Button';
import { confirm } from '../../src/ui/dialogs';
import { EmptyState } from '../../src/ui/EmptyState';
import { Screen } from '../../src/ui/Screen';
import { toast } from '../../src/ui/Toast';

export default function TaskScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const goBack = useGoBack();
  const { tasks, taskActions } = useData();
  const { data: task, loading: taskLoading } = useLiveQuery(['tasks'], () => tasks.get(id), [id]);
  const { data: patient, loading } = usePatient(task?.patient_id ?? undefined);

  if (!task && !taskLoading) {
    return (
      <Screen back title="Tarefa">
        <EmptyState icon="checkbox-outline" title="Tarefa não encontrada" />
      </Screen>
    );
  }
  if (!task || (task.patient_id && loading)) return <Screen back title="Tarefa" />;

  const done = task.done === 1;

  const remove = async () => {
    if (!(await confirm('Excluir tarefa', `Remover “${task.title}”?`, 'Excluir', true))) return;
    await taskActions.remove(task.id);
    toast.success('Tarefa excluída');
    goBack();
  };

  return (
    <Screen back title="Tarefa">
      <Button
        label={done ? 'Reabrir tarefa' : 'Marcar como concluída'}
        icon={done ? 'refresh' : 'checkmark-circle'}
        variant={done ? 'secondary' : 'primary'}
        onPress={async () => {
          await taskActions.setDone(task.id, !done);
          toast.success(done ? 'Tarefa reaberta' : 'Tarefa concluída');
          if (!done) goBack();
        }}
      />
      <TaskForm
        key={task.updated_at}
        initial={{ ...task, patient_name: patient?.name ?? null }}
        submitLabel="Salvar alterações"
        onSubmit={async (input) => {
          await taskActions.update(task.id, input);
          toastTaskSaved('Tarefa atualizada', await tasks.get(task.id));
        }}
      />
      <View>
        <Button label="Excluir tarefa" icon="trash-outline" variant="danger" onPress={remove} fullWidth />
      </View>
    </Screen>
  );
}
