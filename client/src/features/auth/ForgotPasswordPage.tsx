import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Link } from 'react-router';
import { Input } from '../../components/ui/Input';
import { Button } from '../../components/ui/Button';
import { api } from '../../lib/axios';
import { getErrorMessage } from '../../lib/errors';

const schema = z.object({ email: z.string().trim().toLowerCase().email('Enter a valid email') });
type FormValues = z.infer<typeof schema>;

export default function ForgotPasswordPage() {
  const [sent, setSent] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({ resolver: zodResolver(schema) });

  const onSubmit = async (values: FormValues) => {
    setError(null);
    try {
      await api.post('/auth/forgot-password', values);
      setSent(true);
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
          {sent ? (
            <>
              <h1 className="font-display text-2xl text-ink mb-2">Check your email</h1>
              <p className="text-ink-soft text-sm">
                If an account exists for that address, a reset link is on its way. It expires in an hour.
              </p>
            </>
          ) : (
            <>
              <h1 className="font-display text-2xl text-ink mb-1">Reset your password</h1>
              <p className="text-ink-soft text-sm mb-6">We'll email you a link to get back in.</p>
              <form onSubmit={handleSubmit(onSubmit)} noValidate>
                <Input label="Email" type="email" autoComplete="email" error={errors.email?.message} {...register('email')} />
                {error && <p className="text-xs text-coral mb-4">{error}</p>}
                <Button type="submit" className="w-full" disabled={isSubmitting}>
                  {isSubmitting ? 'Sending…' : 'Send reset link'}
                </Button>
              </form>
            </>
          )}
          <p className="text-sm text-ink-soft text-center mt-6">
            <Link to="/login" className="text-primary font-semibold hover:underline">
              Back to log in
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
