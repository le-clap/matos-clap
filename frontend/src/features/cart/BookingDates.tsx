import { CalendarDays } from 'lucide-react';
import { useState } from 'react';
import { Button } from '@/components/ui/Button';
import { DateRangeField } from '@/components/ui/DateRangeField';
import { Modal } from '@/components/ui/Modal';
import { useCart } from '@/features/cart/CartContext';
import { formatWeekday } from '@/lib/format';
import { cn } from '@/lib/utils';

/** Header pill showing the booking window; opens a dialog to change it. */
export function BookingDatesButton({ className }: { className?: string }) {
  const { start, end, setStart, setEnd, datesValid } = useCart();
  const [open, setOpen] = useState(false);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className={cn(
          'inline-flex h-9 items-center gap-2 whitespace-nowrap rounded-lg border border-border bg-surface px-3 text-sm transition-colors hover:border-border-strong',
          className,
        )}
        aria-label="Changer les dates de la demande"
      >
        <CalendarDays className="size-4 text-content-faint" />
        {datesValid && start && end ? (
          <span>
            <span className="text-content-faint">Du </span>
            <span className="font-semibold">{formatWeekday(start.toDate())}</span>
            <span className="text-content-faint"> au </span>
            <span className="font-semibold">{formatWeekday(end.toDate())}</span>
          </span>
        ) : (
          <span className="font-semibold">Choisir les dates</span>
        )}
      </button>
      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title="Dates de la demande"
        description="Le catalogue affiche le matériel libre sur cette période."
        size="sm"
        footer={
          <Button onClick={() => setOpen(false)} disabled={!datesValid}>
            Voir le matériel libre
          </Button>
        }
      >
        <DateRangeField
          start={start}
          end={end}
          onStartChange={setStart}
          onEndChange={setEnd}
          startLabel="Sortie"
          endLabel="Retour"
          error={start && end && !datesValid ? 'Le retour doit être après la sortie.' : null}
          stack
        />
      </Modal>
    </>
  );
}
