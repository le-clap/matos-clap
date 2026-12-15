import { PackageSearch } from 'lucide-react';
import { useMemo, useState } from 'react';
import type { CatalogPublic } from '@/client';
import { PageHeader } from '@/components/PageHeader';
import { EmptyState } from '@/components/ui/EmptyState';
import { SearchInput } from '@/components/ui/SearchInput';
import { Skeleton } from '@/components/ui/Skeleton';
import { Tabs } from '@/components/ui/Tabs';
import { BookingDatesButton } from '@/features/cart/BookingDates';
import { useCart } from '@/features/cart/CartContext';
import { CatalogCard } from '@/features/catalog/CatalogCard';
import { useCatalogs, useCatalogsAvailability, useCategories } from '@/hooks/useInventory';
import { useTableView, type ViewConfig } from '@/lib/tableView';

const CATALOG_VIEW = {
  searchText: (c) => `${c.name} ${c.description ?? ''} ${c.category.name}`,
  sorters: { name: (c) => c.name, category: (c) => c.category.name },
  initial: { key: 'category', dir: 'asc' },
  tiebreak: ['category', 'name'],
} as const satisfies ViewConfig<CatalogPublic>;

export function CatalogPage() {
  const { data: catalogs, isLoading } = useCatalogs();
  const { data: categories } = useCategories();
  const [categoryId, setCategoryId] = useState<number | null>(null);
  const inCategory = useMemo(
    () => catalogs?.filter((c) => categoryId === null || c.category.id === categoryId),
    [catalogs, categoryId],
  );
  const { rows: filtered, search, setSearch } = useTableView(inCategory, CATALOG_VIEW);
  const { range } = useCart();
  const { data: availability } = useCatalogsAvailability(range);

  return (
    <div>
      <PageHeader
        title="Catalogue"
        description="Le nombre d'unités libres dépend des dates choisies en haut de la page."
        action={<BookingDatesButton className="sm:hidden" />}
      />

      <div className="mb-6 flex flex-col-reverse gap-3 border-b border-border sm:flex-row sm:items-end sm:justify-between">
        {categories && categories.length > 0 && (
          <Tabs
            className="border-b-0"
            value={categoryId === null ? 'all' : String(categoryId)}
            onChange={(v) => setCategoryId(v === 'all' ? null : Number(v))}
            items={[
              { value: 'all', label: 'Tout', count: catalogs?.length },
              ...categories.map((cat) => ({
                value: String(cat.id),
                label: cat.name,
                count: catalogs?.filter((c) => c.category.id === cat.id).length,
              })),
            ]}
          />
        )}
        <SearchInput
          value={search}
          onChange={setSearch}
          placeholder="Rechercher"
          className="mb-3 w-full sm:ml-auto sm:max-w-64"
        />
      </div>

      {isLoading ? (
        <div className="grid grid-cols-2 gap-x-5 gap-y-7 sm:grid-cols-3 lg:grid-cols-4">
          {Array.from({ length: 8 }).map((_, i) => (
            <Skeleton key={i} className="aspect-4/3 rounded-lg" />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={PackageSearch}
          title="Aucun résultat"
          description={
            search || categoryId !== null
              ? 'Aucun matériel ne correspond à votre recherche.'
              : 'Le catalogue est vide pour le moment.'
          }
        />
      ) : (
        <div className="grid grid-cols-2 gap-x-5 gap-y-7 sm:grid-cols-3 lg:grid-cols-4">
          {filtered.map((catalog) => (
            <CatalogCard
              key={catalog.id}
              catalog={catalog}
              availability={availability?.get(catalog.id)}
            />
          ))}
        </div>
      )}
    </div>
  );
}
