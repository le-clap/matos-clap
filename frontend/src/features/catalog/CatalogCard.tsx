import { Check, Plus } from 'lucide-react';
import { Link } from 'react-router-dom';
import type { CatalogAvailabilityCount, CatalogPublic } from '@/client';
import { useCart } from '@/features/cart/CartContext';
import { cn } from '@/lib/utils';

export function CatalogThumb({
  imagePath,
  className = 'size-full',
}: {
  imagePath?: string | null;
  className?: string;
}) {
  return (
    <img
      src={imagePath || '/placeholder.jpg'}
      alt=""
      className={`${className} object-cover`}
      loading="lazy"
    />
  );
}

export function CatalogCard({
  catalog,
  availability,
}: {
  catalog: CatalogPublic;
  /** Free units on the booking dates; undefined while loading or without dates. */
  availability?: CatalogAvailabilityCount;
}) {
  const { add, has } = useCart();
  const inCart = has(catalog.id);

  return (
    <div className="group flex flex-col gap-2.5">
      <div className="relative aspect-4/3 overflow-hidden rounded-lg bg-surface">
        <Link to={`/catalog/${catalog.id}`} className="block size-full" tabIndex={-1}>
          <CatalogThumb
            imagePath={catalog.image_path}
            className="size-full transition-transform duration-300 group-hover:scale-[1.03]"
          />
        </Link>
        <button
          type="button"
          onClick={() =>
            add({
              catalogId: catalog.id,
              name: catalog.name,
              imagePath: catalog.image_path,
            })
          }
          aria-label={inCart ? `${catalog.name} : ajouter un de plus` : `Ajouter ${catalog.name}`}
          title={inCart ? 'Dans ma demande, ajouter un de plus' : 'Ajouter à ma demande'}
          className={cn(
            'absolute bottom-2 right-2 flex size-9 items-center justify-center rounded-lg transition-colors active:scale-95',
            inCart
              ? 'bg-primary text-white hover:bg-primary-hover'
              : 'bg-content text-bg hover:bg-ink-100',
          )}
        >
          {inCart ? (
            <Check className="size-4" strokeWidth={2.5} />
          ) : (
            <Plus className="size-4" strokeWidth={2.5} />
          )}
        </button>
      </div>
      <Link to={`/catalog/${catalog.id}`} className="min-w-0">
        <h3 className="truncate font-semibold leading-snug text-content">{catalog.name}</h3>
        <div className="mt-0.5 flex items-center justify-between gap-2 text-[13px] text-content-faint">
          <span className="truncate">{catalog.category.name}</span>
          {availability && <FreeCount {...availability} />}
        </div>
      </Link>
    </div>
  );
}

/** "2 / 3" with a dot: green when plenty, amber when one left, hollow when none. */
function FreeCount({ available, total }: CatalogAvailabilityCount) {
  const label =
    available === 0
      ? 'Aucune unité libre sur ces dates'
      : `${available} unité${available > 1 ? 's' : ''} libre${available > 1 ? 's' : ''} sur ${total}`;
  return (
    <span
      className={cn(
        'inline-flex shrink-0 items-center gap-1.5 tabular-nums',
        available > 0 ? 'text-content-muted' : 'text-content-faint',
      )}
      title={label}
      aria-label={label}
    >
      <span
        className={cn(
          'size-[7px] rounded-full',
          available === 0
            ? 'border-[1.5px] border-content-faint'
            : available === 1 && total > 1
              ? 'bg-warning'
              : 'bg-success',
        )}
      />
      {available} / {total}
    </span>
  );
}
