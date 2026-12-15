import { ArrowRight } from 'lucide-react';
import { useId } from 'react';
import dayjs, { type Dayjs } from 'dayjs';
import { Field } from './Field';
import { Input } from './Input';
import { cn } from '@/lib/utils';

const FORMAT = 'YYYY-MM-DDTHH:mm';

function toInput(value: Dayjs | null): string {
  return value?.isValid() ? value.format(FORMAT) : '';
}

function fromInput(value: string): Dayjs | null {
  const parsed = dayjs(value);
  return value && parsed.isValid() ? parsed : null;
}

/**
 * Two native date-time inputs for a [start, end] window. Values are `Dayjs`
 * (or `null` when unset); call `.toISOString()` before sending.
 *
 * Pass `stack` in narrow containers (e.g. a sidebar column) so the two inputs
 * stack vertically instead of overflowing.
 */
export function DateRangeField({
  start,
  end,
  onStartChange,
  onEndChange,
  startLabel = 'Début',
  endLabel = 'Fin',
  required,
  error,
  stack = false,
}: {
  start: Dayjs | null;
  end: Dayjs | null;
  onStartChange: (value: Dayjs | null) => void;
  onEndChange: (value: Dayjs | null) => void;
  startLabel?: string;
  endLabel?: string;
  required?: boolean;
  error?: string | null;
  stack?: boolean;
}) {
  const id = useId();
  return (
    <div className="flex flex-col gap-2">
      <div className={cn('flex flex-col gap-3', !stack && 'sm:flex-row sm:items-end')}>
        <Field
          label={startLabel}
          required={required}
          htmlFor={`${id}-start`}
          className="min-w-0 flex-1"
        >
          <Input
            id={`${id}-start`}
            type="datetime-local"
            step={300}
            required={required}
            value={toInput(start)}
            onChange={(e) => onStartChange(fromInput(e.target.value))}
          />
        </Field>
        {!stack && (
          <ArrowRight className="hidden size-4 shrink-0 -translate-y-3 text-content-faint sm:block" />
        )}
        <Field
          label={endLabel}
          required={required}
          htmlFor={`${id}-end`}
          className="min-w-0 flex-1"
        >
          <Input
            id={`${id}-end`}
            type="datetime-local"
            step={300}
            required={required}
            min={toInput(start) || undefined}
            value={toInput(end)}
            onChange={(e) => onEndChange(fromInput(e.target.value))}
          />
        </Field>
      </div>
      {error && <p className="text-xs text-brand-400">{error}</p>}
    </div>
  );
}
