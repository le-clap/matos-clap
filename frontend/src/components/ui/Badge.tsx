import { type HTMLAttributes } from 'react';
import { cn } from '@/lib/utils';

type Tone = 'neutral' | 'brand' | 'success' | 'warning' | 'info' | 'accent' | 'danger';

// Status reads as a coloured dot and a word; only "danger" tints the text.
const dots: Record<Tone, string> = {
  neutral: 'bg-content-faint',
  brand: 'bg-primary',
  success: 'bg-success',
  warning: 'bg-warning',
  info: 'bg-info',
  accent: 'bg-accent',
  danger: 'bg-primary',
};

export interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  tone?: Tone;
  /** Kept for API compatibility: every non-neutral badge shows its dot. */
  dot?: boolean;
}

export function Badge({
  className,
  tone = 'neutral',
  dot = false,
  children,
  ...props
}: BadgeProps) {
  // A plain neutral badge is a tag (catalog name, "+2"), not a status.
  if (tone === 'neutral' && !dot) {
    return (
      <span
        className={cn(
          'inline-flex items-center rounded bg-surface-raised px-2 py-0.5 text-xs font-medium text-content-muted',
          className,
        )}
        {...props}
      >
        {children}
      </span>
    );
  }

  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 whitespace-nowrap text-[13px] font-medium',
        tone === 'danger' ? 'text-brand-400' : 'text-content-muted',
        className,
      )}
      {...props}
    >
      <span className={cn('size-[7px] shrink-0 rounded-full', dots[tone])} />
      {children}
    </span>
  );
}
