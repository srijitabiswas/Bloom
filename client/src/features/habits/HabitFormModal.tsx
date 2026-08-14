import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import toast from 'react-hot-toast';
import { Modal } from '../../components/ui/Modal';
import { Input } from '../../components/ui/Input';
import { Button } from '../../components/ui/Button';
import { useCreateHabit } from './hooks';
import { getErrorMessage } from '../../lib/errors';

const habitFormSchema = z.object({
  name: z.string().trim().min(1, 'Give it a name').max(80),
  emoji: z.string().max(8).optional(),
});
type HabitFormValues = z.infer<typeof habitFormSchema>;

export function HabitFormModal({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) {
  const createHabit = useCreateHabit();
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<HabitFormValues>({ resolver: zodResolver(habitFormSchema) });

  const onSubmit = (values: HabitFormValues) => {
    createHabit.mutate(values, {
      onSuccess: () => {
        toast.success('Habit added');
        reset();
        onClose();
      },
      onError: (error) => toast.error(getErrorMessage(error)),
    });
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="New habit">
      <form onSubmit={handleSubmit(onSubmit)} noValidate>
        <Input label="Name" placeholder="Drink water, Read, Meditate…" autoFocus error={errors.name?.message} {...register('name')} />
        <Input label="Emoji (optional)" placeholder="💧" error={errors.emoji?.message} {...register('emoji')} />
        <div className="flex justify-end gap-2 mt-2">
          <Button type="button" variant="ghost" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" disabled={createHabit.isPending}>
            {createHabit.isPending ? 'Adding…' : 'Add habit'}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
