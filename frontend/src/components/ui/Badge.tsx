import { type HTMLAttributes } from 'react';
import { cn } from '@/lib/utils';

type Tone = 'neutral' | 'brand' | 'success' | 'warning' | 'info' | 'accent' | 'danger';

// With a tone, a status: a coloured dot and a word (only "danger" tints the text).
// Without, a plain grey chip (item names, counts).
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
}

export function Badge({ className, tone, children, ...props }: BadgeProps) {
  if (!tone) {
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
