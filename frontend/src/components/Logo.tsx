import { Link } from 'react-router-dom';
import { cn } from '@/lib/utils';

export function Logo({
  to = '/',
  className,
  compact = false,
}: {
  to?: string;
  className?: string;
  compact?: boolean;
}) {
  return (
    <Link
      to={to}
      className={cn('flex items-center gap-2.5 transition-opacity hover:opacity-90', className)}
    >
      <img src="/logo-clap.png" alt="CLAP" className="size-9 object-contain" />
      {!compact && (
        <span className="font-display text-2xl font-bold leading-none text-content">Matos</span>
      )}
    </Link>
  );
}
