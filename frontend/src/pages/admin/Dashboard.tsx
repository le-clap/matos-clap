import { Link, useNavigate } from 'react-router-dom';
import dayjs from 'dayjs';
import type { LoanPublic } from '@/client';
import { useAuth } from '@/auth/AuthContext';
import { PageHeader } from '@/components/PageHeader';
import { Avatar } from '@/components/ui/Avatar';
import { Badge } from '@/components/ui/Badge';
import { EmptyState } from '@/components/ui/EmptyState';
import { Skeleton } from '@/components/ui/Skeleton';
import { Table, TBody, Td, Th, THead, Tr } from '@/components/ui/Table';
import { useLoans } from '@/hooks/useLoans';
import { useRequests } from '@/hooks/useRequests';
import { formatDateShort, formatWeekday } from '@/lib/format';
import { isOverdue } from '@/lib/loanStatus';
import { cn } from '@/lib/utils';
import { PackageCheck } from 'lucide-react';

/** Today's call sheet: what goes out, what comes back, what is late. */
export function DashboardPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const pending = useRequests({ processed: false, limit: 1 });
  // ponytail: first 100 loans by start date per status; add a server-side
  // "due today" filter if CLAP ever has more than that in flight.
  const scheduled = useLoans({ status: 'scheduled', limit: 100 });
  const active = useLoans({ status: 'active', limit: 100 });

  const today = dayjs();
  const endOfToday = today.endOf('day');
  const activeLoans = active.data?.items ?? [];

  // Scheduled loans due to start today, or earlier and still not handed over.
  const departures = (scheduled.data?.items ?? []).filter((l) =>
    dayjs(l.start_date).isBefore(endOfToday),
  );
  const returns = activeLoans.filter(
    (l) => !isOverdue(l) && dayjs(l.end_date).isSame(today, 'day'),
  );
  const late = activeLoans.filter(isOverdue).sort((a, b) => a.end_date.localeCompare(b.end_date));

  const outItems = activeLoans.flatMap((loan) =>
    loan.loaned_items
      .filter((li) => !li.actual_return_date)
      .map((li) => ({
        key: li.id,
        itemName: li.item.name,
        borrowerName: loan.borrower.name,
        loanId: loan.id,
        endDate: loan.end_date,
        overdue: isOverdue(loan),
      })),
  );

  const pendingCount = pending.data?.total ?? 0;
  const nextRequest = pending.data?.items[0];
  const title = today.format('dddd D MMMM');

  return (
    <div>
      <PageHeader
        title={title.charAt(0).toUpperCase() + title.slice(1)}
        description={`Bonjour ${user?.name.split(' ')[0] ?? ''}, voici ce qui se passe aujourd'hui.`}
      />

      {pendingCount > 0 && (
        <Link
          to="/admin/requests"
          className="mb-8 flex flex-wrap items-baseline gap-x-3 gap-y-1 rounded-lg bg-surface px-4 py-3 transition-colors hover:bg-surface-raised"
        >
          <span className="font-display text-2xl font-bold tabular-nums">{pendingCount}</span>
          <span>
            demande{pendingCount > 1 ? 's attendent' : ' attend'} une réponse
            {nextRequest && (
              <span className="text-content-muted">
                , la plus proche pour le {formatWeekday(nextRequest.start_date)}
              </span>
            )}
          </span>
          <span className="ml-auto text-sm font-medium underline-offset-2 hover:underline">
            Les traiter
          </span>
        </Link>
      )}

      <div className="grid gap-8 lg:grid-cols-3">
        <SheetColumn
          title="Sorties"
          loans={departures}
          loading={scheduled.isLoading}
          empty="Rien à remettre aujourd'hui."
          meta={(l) =>
            dayjs(l.start_date).isSame(today, 'day')
              ? dayjs(l.start_date).format('HH:mm')
              : `prévu le ${formatWeekday(l.start_date)}`
          }
        />
        <SheetColumn
          title="Retours"
          loans={returns}
          loading={active.isLoading}
          empty="Aucun retour prévu aujourd'hui."
          meta={(l) => dayjs(l.end_date).format('HH:mm')}
        />
        <SheetColumn
          title="En retard"
          late
          loans={late}
          loading={active.isLoading}
          empty="Aucun prêt en retard."
          meta={(l) => {
            const days = today.diff(dayjs(l.end_date), 'day');
            return days < 1 ? "depuis aujourd'hui" : `${days} jour${days > 1 ? 's' : ''}`;
          }}
        />
      </div>

      <div className="mt-12">
        <div className="mb-3 flex items-baseline justify-between">
          <h2 className="font-display text-2xl font-semibold">Matériel dehors</h2>
          {!active.isLoading && (
            <span className="text-sm text-content-muted tabular-nums">
              {outItems.length} article{outItems.length > 1 ? 's' : ''}
            </span>
          )}
        </div>

        {active.isLoading ? (
          <Skeleton className="h-40 rounded-lg" />
        ) : outItems.length === 0 ? (
          <EmptyState
            icon={PackageCheck}
            title="Tout est rangé"
            description="Aucun matériel n'est prêté en ce moment."
          />
        ) : (
          <Table>
            <THead>
              <Tr>
                <Th>Article</Th>
                <Th>Emprunteur</Th>
                <Th>Retour prévu</Th>
              </Tr>
            </THead>
            <TBody>
              {outItems.map((o) => (
                <Tr
                  key={o.key}
                  className="cursor-pointer"
                  onClick={() => navigate(`/admin/loans/${o.loanId}`)}
                >
                  <Td className="font-medium">{o.itemName}</Td>
                  <Td>
                    <div className="flex items-center gap-2.5">
                      <Avatar name={o.borrowerName} size="sm" />
                      {o.borrowerName}
                    </div>
                  </Td>
                  <Td>
                    <div className="flex items-center gap-3">
                      <span className="text-content-muted tabular-nums">
                        {formatDateShort(o.endDate)}
                      </span>
                      {o.overdue && <Badge tone="danger">En retard</Badge>}
                    </div>
                  </Td>
                </Tr>
              ))}
            </TBody>
          </Table>
        )}
      </div>
    </div>
  );
}

function SheetColumn({
  title,
  loans,
  loading,
  empty,
  meta,
  late = false,
}: {
  title: string;
  loans: LoanPublic[];
  loading: boolean;
  empty: string;
  meta: (loan: LoanPublic) => string;
  late?: boolean;
}) {
  return (
    <section className="min-w-0">
      <h2
        className={cn(
          'flex items-baseline gap-2 border-b-2 pb-2 font-display text-2xl font-semibold',
          late && loans.length > 0 ? 'border-primary' : 'border-content',
        )}
      >
        {title}
        {!loading && (
          <span className="font-sans text-sm font-medium text-content-faint">{loans.length}</span>
        )}
      </h2>
      {loading ? (
        <div className="mt-3 flex flex-col gap-2">
          <Skeleton className="h-12 rounded-lg" />
          <Skeleton className="h-12 rounded-lg" />
        </div>
      ) : loans.length === 0 ? (
        <p className="py-4 text-sm text-content-faint">{empty}</p>
      ) : (
        <ul>
          {loans.map((loan) => (
            <li key={loan.id} className="border-b border-border">
              <Link
                to={`/admin/loans/${loan.id}`}
                className="-mx-2 block rounded-lg px-2 py-2.5 transition-colors hover:bg-surface"
              >
                <div className="flex items-baseline justify-between gap-3">
                  <span className="truncate font-medium">{loan.borrower.name}</span>
                  <span
                    className={cn(
                      'shrink-0 text-sm tabular-nums',
                      late ? 'text-brand-400' : 'text-content-muted',
                    )}
                  >
                    {meta(loan)}
                  </span>
                </div>
                <p className="mt-0.5 truncate text-[13px] text-content-faint">
                  {loan.loaned_items.map((li) => li.item.name).join(', ')}
                </p>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
