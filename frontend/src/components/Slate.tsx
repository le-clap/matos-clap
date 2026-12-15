import { type ReactNode } from 'react';
import { cn } from '@/lib/utils';

export interface SlateField {
  label: string;
  value: ReactNode;
  /** Draw the value in the clap red (late dates, refusals). */
  alert?: boolean;
}

/**
 * The key facts of a loan or request, laid out like the chalk fields
 * under a clapperboard's sticks. The borders assume exactly 4 fields
 * (2×2 on mobile, 1×4 on desktop).
 */
export function Slate({ fields, className }: { fields: SlateField[]; className?: string }) {
  return (
    <div className={cn('overflow-hidden rounded-lg border border-border bg-surface', className)}>
      <div className="bg-stripe h-5" aria-hidden />
      <dl className="grid grid-cols-2 lg:grid-cols-4">
        {fields.map((f) => (
          <div
            key={f.label}
            className="min-w-0 border-border px-4 py-3 sm:px-5 [&:nth-child(-n+2)]:border-b [&:nth-child(odd)]:border-r lg:[&:nth-child(-n+2)]:border-b-0 lg:not-last:border-r"
          >
            <dt className="text-[13px] text-content-faint">{f.label}</dt>
            <dd
              className={cn(
                'mt-0.5 font-display text-2xl font-semibold leading-tight break-words',
                f.alert && 'text-brand-400',
              )}
            >
              {f.value}
            </dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
