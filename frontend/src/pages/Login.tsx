import { LogIn } from 'lucide-react';
import { Link, Navigate } from 'react-router-dom';
import { useAuth } from '@/auth/AuthContext';
import { Button } from '@/components/ui/Button';
import { PageSpinner } from '@/components/ui/Spinner';

export function LoginPage() {
  const { isAuthenticated, isLoading, login } = useAuth();

  if (isLoading) return <PageSpinner />;
  if (isAuthenticated) return <Navigate to="/" replace />;

  return (
    <div className="flex min-h-screen flex-col bg-bg">
      <main className="flex flex-1 items-center justify-center px-4 py-16">
        <div className="flex w-full max-w-sm animate-fade-in flex-col items-center text-center">
          <img src="/logo-clap.png" alt="CLAP" className="w-40 -rotate-3" />
          <h1 className="mt-8 font-display text-5xl font-bold leading-none">Matos</h1>
          <p className="mt-3 text-content-muted">
            Réservez le matériel audiovisuel du CLAP pour vos tournages.
          </p>
          <Button size="lg" className="mt-8 w-full" onClick={login}>
            <LogIn className="size-4" />
            Se connecter avec CLA
          </Button>
        </div>
      </main>
      <footer className="py-6 text-center text-xs text-content-faint">
        <Link to="/mentions-legales" className="underline-offset-2 hover:underline">
          Mentions légales
        </Link>
      </footer>
    </div>
  );
}
