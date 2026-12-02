import { Plus } from 'lucide-react';
import { useState } from 'react';
import { useParams } from 'react-router-dom';
import { PageHeader } from '@/components/PageHeader';
import { Button } from '@/components/ui/Button';
import { Card, CardBody } from '@/components/ui/Card';
import { DateRangeField } from '@/components/ui/DateRangeField';
import { EmptyState } from '@/components/ui/EmptyState';
import { QuantityStepper } from '@/components/ui/QuantityStepper';
import { PageSpinner } from '@/components/ui/Spinner';
import { CatalogCarousel } from '@/features/catalog/CatalogCarousel';
import { useCart } from '@/features/cart/CartContext';
import { useCatalog, useCatalogAvailability } from '@/hooks/useInventory';
import { cn } from '@/lib/utils';

export function CatalogDetailPage() {
  const { id } = useParams();
  const catalogId = Number(id);
  const { add, start, end, setStart, setEnd, datesValid: rangeReady } = useCart();
  const [quantity, setQuantity] = useState(1);

  const { data: catalog, isLoading } = useCatalog(catalogId);

  const startIso = rangeReady && start ? start.toISOString() : '';
  const endIso = rangeReady && end ? end.toISOString() : '';
  const { data: availability, isFetching } = useCatalogAvailability(
    catalogId,
    startIso,
    endIso,
    rangeReady,
  );

  const availableCount = availability?.available.length ?? 0;
  // Bookable units only (maintenance / private items never count), same as the catalogue cards.
  const totalCount =
    availableCount +
    (availability?.unavailable.filter((i) => i.availability === 'available').length ?? 0);

  if (isLoading) return <PageSpinner />;
  if (!catalog) {
    return <EmptyState title="Matériel introuvable" description="Ce matériel n'existe pas." />;
  }

  return (
    <div>
      <PageHeader
        title={catalog.name}
        description={catalog.category.name}
        back={{ to: '/catalog', label: 'Catalogue' }}
      />

      <div className="grid items-start gap-8 lg:grid-cols-[1.6fr_1fr]">
        <div className="min-w-0">
          <div className="aspect-video w-full overflow-hidden rounded-lg bg-surface">
            <CatalogCarousel key={catalog.id} images={catalog.images ?? []} />
          </div>
          {catalog.description && (
            <p className="mt-5 max-w-prose leading-relaxed text-content-muted">
              {catalog.description}
            </p>
          )}
        </div>

        <Card>
          <CardBody className="flex flex-col gap-5">
            <DateRangeField
              start={start}
              end={end}
              onStartChange={setStart}
              onEndChange={setEnd}
              startLabel="Sortie"
              endLabel="Retour"
              stack
            />
            {rangeReady && (
              <p className="flex items-center gap-2 text-sm" aria-live="polite">
                {isFetching ? (
                  <span className="text-content-muted">Vérification…</span>
                ) : (
                  <>
                    <span
                      className={cn(
                        'size-2 rounded-full',
                        availableCount > 0 ? 'bg-success' : 'border-[1.5px] border-content-faint',
                      )}
                    />
                    <span>
                      <strong className="font-display text-xl tabular-nums">
                        {availableCount} / {totalCount}
                      </strong>{' '}
                      <span className="text-content-muted">libres sur ces dates</span>
                    </span>
                  </>
                )}
              </p>
            )}
            <p className="-mt-2 text-xs text-content-faint">
              Ces dates sont celles de votre demande : les changer ici les change partout.
            </p>
            <div className="flex items-center justify-between border-t border-border pt-5">
              <span className="text-sm text-content-muted">Quantité</span>
              <QuantityStepper value={quantity} onChange={setQuantity} />
            </div>
            <Button
              size="lg"
              onClick={() =>
                add(
                  {
                    catalogId: catalog.id,
                    name: catalog.name,
                    imagePath: catalog.image_path,
                  },
                  quantity,
                )
              }
            >
              <Plus className="size-4" />
              Ajouter à ma demande
            </Button>
          </CardBody>
        </Card>
      </div>
    </div>
  );
}
