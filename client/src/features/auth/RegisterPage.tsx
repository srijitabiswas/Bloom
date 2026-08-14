import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Link, useNavigate } from 'react-router';
import toast from 'react-hot-toast';
import { Input } from '../../components/ui/Input';
import { Button } from '../../components/ui/Button';
import { useRegister } from './hooks';
import { getErrorMessage } from '../../lib/errors';

const registerSchema = z.object({
  name: z.string().trim().min(1, 'Name is required').max(80),
  email: z.string().trim().toLowerCase().email('Enter a valid email'),
  password: z.string().min(8, 'Password must be at least 8 characters').max(72),
});

type RegisterFormValues = z.infer<typeof registerSchema>;

export default function RegisterPage() {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<RegisterFormValues>({ resolver: zodResolver(registerSchema) });
  const registerMutation = useRegister();
  const navigate = useNavigate();

  const onSubmit = (values: RegisterFormValues) => {
    registerMutation.mutate(values, {
      onSuccess: () => navigate('/app', { replace: true }),
      onError: (error) => toast.error(getErrorMessage(error)),
    });
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-cream px-6">
      <div className="w-full max-w-sm">
        <Link to="/" className="font-display text-2xl text-ink block text-center mb-8">
          Bloom
        </Link>
        <div className="bg-surface rounded-lg shadow-md border border-border p-8">
          <h1 className="font-display text-2xl text-ink mb-1">Plant your first seed</h1>
          <p className="text-ink-soft text-sm mb-6">Takes about a minute to get started.</p>

          <form onSubmit={handleSubmit(onSubmit)} noValidate>
            <Input label="Name" autoComplete="name" error={errors.name?.message} {...register('name')} />
            <Input label="Email" type="email" autoComplete="email" error={errors.email?.message} {...register('email')} />
            <Input
              label="Password"
              type="password"
              autoComplete="new-password"
              error={errors.password?.message}
              {...register('password')}
            />
            <Button type="submit" className="w-full mt-2" disabled={registerMutation.isPending}>
              {registerMutation.isPending ? 'Creating your account…' : 'Start free'}
            </Button>
          </form>

          <p className="text-sm text-ink-soft text-center mt-6">
            Already have an account?{' '}
            <Link to="/login" className="text-primary font-semibold hover:underline">
              Log in
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
