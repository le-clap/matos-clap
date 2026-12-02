import { PackageOpen, Trash2, X } from 'lucide-react';
import { useEffect } from 'react';
import { createPortal } from 'react-dom';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/Button';
import { QuantityStepper } from '@/components/ui/QuantityStepper';
import { CatalogThumb } from '@/features/catalog/CatalogCard';
import { useCart } from '@/features/cart/CartContext';
import { useCatalogsAvailability } from '@/hooks/useInventory';
import { formatWeekday } from '@/lib/format';

/** Slide-over listing the request lines, so members can review without leaving the catalogue. */
export function CartSheet({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { lines, setQuantity, remove, start, end, datesValid } = useCart();
  const startIso = datesValid && start ? start.toISOString() : '';
  const endIso = datesValid && end ? end.toISOString() : '';
  const { data: availability } = useCatalogsAvailability(startIso, endIso, open && datesValid);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  return createPortal(
    <div className="fixed inset-0 z-50">
      <div
        className="absolute inset-0 animate-overlay-in bg-ink-950/70"
        onClick={onClose}
        aria-hidden
      />
      <aside
        role="dialog"
        aria-modal="true"
        aria-label="Ma demande"
        className="absolute inset-y-0 right-0 flex w-full max-w-md animate-toast-in flex-col border-l border-border bg-bg"
      >
        <div className="flex items-center justify-between px-5 py-4">
          <div>
            <h2 className="font-display text-3xl font-bold leading-none">Ma demande</h2>
            {datesValid && start && end && (
              <p className="mt-1.5 text-sm text-content-muted">
                Du {formatWeekday(start.toDate())} au {formatWeekday(end.toDate())}
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-content-faint transition-colors hover:bg-surface hover:text-content"
            aria-label="Fermer"
          >
            <X className="size-5" />
          </button>
        </div>

        {lines.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center px-6 text-center">
            <PackageOpen className="mb-3 size-7 text-content-faint" strokeWidth={1.5} />
            <p className="text-content-muted">Votre demande est vide.</p>
            <Button variant="secondary" className="mt-4" onClick={onClose}>
              Parcourir le catalogue
            </Button>
          </div>
        ) : (
          <>
            <ul className="flex-1 divide-y divide-border overflow-y-auto border-y border-border">
              {lines.map((line) => {
                const free = availability?.get(line.catalogId)?.available;
                const short = free !== undefined && line.quantity > free;
                return (
                  <li key={line.catalogId} className="flex items-center gap-3 px-5 py-3">
                    <div className="size-12 shrink-0 overflow-hidden rounded-lg bg-surface">
                      <CatalogThumb imagePath={line.imagePath} />
                    </div>
                    <div className="min-w-0 flex-1">
                      <Link
                        to={`/catalog/${line.catalogId}`}
                        onClick={onClose}
                        className="block truncate font-medium hover:underline"
                      >
                        {line.name}
                      </Link>
                      {free !== undefined && (
                        <p
                          className={
                            short ? 'text-[13px] text-warning' : 'text-[13px] text-content-faint'
                          }
                        >
                          {free === 0 ? 'Aucun libre' : `${free} libre${free > 1 ? 's' : ''}`} sur
                          ces dates
                        </p>
                      )}
                    </div>
                    <QuantityStepper
                      value={line.quantity}
                      onChange={(q) => setQuantity(line.catalogId, q)}
                    />
                    <button
                      type="button"
                      onClick={() => remove(line.catalogId)}
                      className="rounded-lg p-2 text-content-faint transition-colors hover:text-brand-400"
                      aria-label={`Retirer ${line.name}`}
                    >
                      <Trash2 className="size-4" />
                    </button>
                  </li>
                );
              })}
            </ul>
            <div className="p-5">
              <Button asChild size="lg" className="w-full">
                <Link to="/request" onClick={onClose}>
                  Finaliser la demande
                </Link>
              </Button>
            </div>
          </>
        )}
      </aside>
    </div>,
    document.body,
  );
}
