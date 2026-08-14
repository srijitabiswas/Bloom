import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import toast from 'react-hot-toast';
import { Modal } from '../../components/ui/Modal';
import { Input } from '../../components/ui/Input';
import { Button } from '../../components/ui/Button';
import { useCreateTask } from './hooks';
import { getErrorMessage } from '../../lib/errors';

const taskFormSchema = z.object({
  title: z.string().trim().min(1, 'Give it a title').max(200),
  category: z.string().trim().max(60).optional(),
  priority: z.enum(['low', 'medium', 'high', 'critical']),
  dueDate: z.string().optional(),
});

type TaskFormValues = z.infer<typeof taskFormSchema>;

export function TaskFormModal({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) {
  const createTask = useCreateTask();
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<TaskFormValues>({
    resolver: zodResolver(taskFormSchema),
    defaultValues: { priority: 'medium' },
  });

  const onSubmit = (values: TaskFormValues) => {
    createTask.mutate(
      { ...values, dueDate: values.dueDate ? new Date(values.dueDate).toISOString() : undefined },
      {
        onSuccess: () => {
          toast.success('Task added');
          reset();
          onClose();
        },
        onError: (error) => toast.error(getErrorMessage(error)),
      },
    );
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="New task">
      <form onSubmit={handleSubmit(onSubmit)} noValidate>
        <Input label="Title" autoFocus error={errors.title?.message} {...register('title')} />
        <Input label="Category" placeholder="Personal, Study, Work…" error={errors.category?.message} {...register('category')} />
        <div className="mb-4">
          <label htmlFor="priority" className="block text-sm font-medium text-ink mb-1.5">
            Priority
          </label>
          <select
            id="priority"
            className="w-full rounded-sm border border-border bg-surface px-3.5 py-2.5 text-sm text-ink"
            {...register('priority')}
          >
            <option value="low">Low</option>
            <option value="medium">Medium</option>
            <option value="high">High</option>
            <option value="critical">Critical</option>
          </select>
        </div>
        <Input label="Due date" type="date" error={errors.dueDate?.message} {...register('dueDate')} />
        <div className="flex justify-end gap-2 mt-2">
          <Button type="button" variant="ghost" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" disabled={createTask.isPending}>
            {createTask.isPending ? 'Adding…' : 'Add task'}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
