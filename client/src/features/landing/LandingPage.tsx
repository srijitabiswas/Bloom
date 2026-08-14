import { useNavigate } from 'react-router';
import { motion } from 'motion/react';
import { CheckCircle2, Sparkles, Sprout } from 'lucide-react';
import toast from 'react-hot-toast';
import { Button } from '../../components/ui/Button';
import { useCurrentUser, useStartGuestSession } from '../auth/hooks';
import { getErrorMessage } from '../../lib/errors';

const FEATURES = [
  { icon: CheckCircle2, title: 'Tasks that feel light', body: 'Categories, priority, due dates — without turning your day into a spreadsheet.' },
  { icon: Sprout, title: 'A garden that grows', body: 'Every finished task nudges something forward. Progress you can actually see.' },
  { icon: Sparkles, title: 'Small, satisfying moments', body: 'A checkbox that feels good to tap. That\u2019s most of the job, done well.' },
];

export default function LandingPage() {
  const { data: user } = useCurrentUser();
  const startGuestSession = useStartGuestSession();
  const navigate = useNavigate();

  // No more auto-redirect-past-the-landing-page — that made it impossible to
  // ever see this page again once you had a session. The button below just
  // adapts instead: same page, smarter CTA.
  const hasSession = Boolean(user);
  const ctaLabel = startGuestSession.isPending ? 'Getting ready…' : hasSession ? 'Continue to your tasks' : 'Get started';

  const handleCta = () => {
    if (hasSession) {
      // Already have a session — go back to it. Calling startGuestSession
      // again here would spin up a second, empty account and overwrite the
      // cookies for the one that actually has your tasks in it.
      navigate('/app');
      return;
    }
    startGuestSession.mutate(undefined, {
      onSuccess: () => navigate('/app'),
      onError: (error) => toast.error(getErrorMessage(error)),
    });
  };

  return (
    <div className="bg-cream min-h-screen">
      <header className="sticky top-0 z-10 flex items-center justify-between px-6 md:px-12 py-4 backdrop-blur-md bg-cream/70 border-b border-border">
        <span className="font-display text-xl text-ink">Bloom</span>
        <Button onClick={handleCta} disabled={startGuestSession.isPending} className="text-sm px-4 py-2">
          {ctaLabel}
        </Button>
      </header>

      <main className="px-6 md:px-12">
        <motion.section
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
          className="max-w-2xl mx-auto text-center pt-20 pb-16"
        >
          <h1 className="font-display text-5xl md:text-6xl text-ink leading-[1.05] mb-5">
            Plan softly.
            <br />
            Achieve confidently.
          </h1>
          <p className="text-ink-soft text-lg mb-3 max-w-md mx-auto">
            Bloom turns everyday planning into something calmer — tasks, habits, and a garden that grows with you.
          </p>
          <p className="text-ink-soft text-xs mb-8">No account, no password — everything you add saves automatically.</p>
          <Button onClick={handleCta} disabled={startGuestSession.isPending} className="px-6 py-3">
            {ctaLabel}
          </Button>
        </motion.section>

        <section className="max-w-4xl mx-auto grid md:grid-cols-3 gap-5 pb-24">
          {FEATURES.map(({ icon: Icon, title, body }) => (
            <div key={title} className="bg-surface rounded-lg shadow-sm border border-border p-6">
              <div className="w-10 h-10 rounded-full bg-lavender flex items-center justify-center mb-4">
                <Icon size={18} className="text-primary" />
              </div>
              <h3 className="font-semibold text-ink mb-1.5">{title}</h3>
              <p className="text-sm text-ink-soft">{body}</p>
            </div>
          ))}
        </section>
      </main>

      <footer className="text-center text-xs text-ink-soft py-8 border-t border-border">
        Bloom — a portfolio project.
      </footer>
    </div>
  );
}
