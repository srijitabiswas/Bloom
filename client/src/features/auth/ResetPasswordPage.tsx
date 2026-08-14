import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Link, useNavigate, useParams } from 'react-router';
import { Input } from '../../components/ui/Input';
import { Button } from '../../components/ui/Button';
import { api } from '../../lib/axios';
import { getErrorMessage } from '../../lib/errors';

const schema = z.object({ password: z.string().min(8, 'Password must be at least 8 characters').max(72) });
type FormValues = z.infer<typeof schema>;

export default function ResetPasswordPage() {
  const { token } = useParams<{ token: string }>();
  const navigate = useNavigate();
  const [error, setError] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({ resolver: zodResolver(schema) });

  const onSubmit = async (values: FormValues) => {
    setError(null);
    try {
      await api.post(`/auth/reset-password/${token}`, values);
      navigate('/login', { replace: true });
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-cream px-6">
      <div className="w-full max-w-sm">
        <Link to="/" className="font-display text-2xl text-ink block text-center mb-8">
          Bloom
        </Link>
        <div className="bg-surface rounded-lg shadow-md border border-border p-8">
          <h1 className="font-display text-2xl text-ink mb-1">Set a new password</h1>
          <p className="text-ink-soft text-sm mb-6">Make it one you haven't used here before.</p>
          <form onSubmit={handleSubmit(onSubmit)} noValidate>
            <Input
              label="New password"
              type="password"
              autoComplete="new-password"
              error={errors.password?.message}
              {...register('password')}
            />
            {error && <p className="text-xs text-coral mb-4">{error}</p>}
            <Button type="submit" className="w-full" disabled={isSubmitting}>
              {isSubmitting ? 'Saving…' : 'Reset password'}
            </Button>
          </form>
        </div>
      </div>
    </div>
  );
}
