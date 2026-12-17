import { PackageCheck, TriangleAlert } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '@/auth/AuthContext';
import { PageHeader } from '@/components/PageHeader';
import { Badge } from '@/components/ui/Badge';
import { EmptyState } from '@/components/ui/EmptyState';
import { Pagination } from '@/components/ui/Pagination';
import { Skeleton } from '@/components/ui/Skeleton';
import { ConventionStatusBadge, LoanStatusBadge } from '@/components/ui/StatusBadge';
import { useLoans } from '@/hooks/useLoans';
import { formatMoney, formatWeekday } from '@/lib/format';
import { isOverdue } from '@/lib/loanStatus';

const LIMIT = 10;

export function MyLoansPage() {
  const { user } = useAuth();
  const [page, setPage] = useState(0);
  const { data, isLoading } = useLoans({
    borrowerId: user?.id,
    page,
    limit: LIMIT,
  });

  return (
    <div>
      <PageHeader
        title="Mes prêts"
        description="Le matériel qui vous est confié et son historique."
      />

      {isLoading ? (
        <div className="flex flex-col gap-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <Skeleton key={i} className="h-32 rounded-card" />
          ))}
        </div>
      ) : !data || data.items.length === 0 ? (
        <EmptyState
          icon={PackageCheck}
          title="Aucun prêt"
          description="Vous n'avez aucun prêt en cours ni passé pour le moment."
        />
      ) : (
        <div className="flex flex-col border-t border-border">
          {data.items.map((loan) => {
            const status = loan.status;
            const overdue = isOverdue(loan);
            return (
              <article
                key={loan.id}
                className="flex flex-col gap-3 border-b border-border py-5 sm:flex-row sm:items-start sm:justify-between"
              >
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <LoanStatusBadge status={status} />
                    {overdue && (
                      <Badge tone="danger">
                        <TriangleAlert className="size-3" /> En retard
                      </Badge>
                    )}
                    <span className="text-xs text-content-faint">Prêt #{loan.id}</span>
                  </div>
                  <p className="mt-1.5 font-display text-2xl font-semibold leading-tight">
                    {formatWeekday(loan.start_date)} → {formatWeekday(loan.end_date)}
                  </p>
                  <div className="mt-2.5 flex flex-wrap gap-1.5">
                    {loan.loaned_items.map((li) => (
                      <Badge key={li.id} tone={li.actual_return_date ? undefined : 'info'}>
                        {li.item.name}
                      </Badge>
                    ))}
                  </div>
                  {loan.convention_status && (
                    <Link
                      to={`/my/loans/${loan.id}/convention`}
                      className="mt-3 inline-flex items-center gap-2 text-sm underline-offset-2 hover:underline"
                    >
                      <ConventionStatusBadge status={loan.convention_status} borrowerView />
                      <span className="text-content-muted">Voir la convention →</span>
                    </Link>
                  )}
                </div>
                {loan.total_deposit_cents > 0 && (
                  <div className="text-right">
                    <p className="text-xs text-content-faint">Caution</p>
                    <p className="font-semibold tabular-nums">
                      {formatMoney(loan.total_deposit_cents)}
                    </p>
                  </div>
                )}
              </article>
            );
          })}
          <Pagination page={page} limit={LIMIT} total={data.total} onPageChange={setPage} />
        </div>
      )}
    </div>
  );
}
