import { LOAN_STATUS_LABELS } from '@/lib/loanStatus';
import { Badge } from './Badge';

/** Loan lifecycle status. */
export function LoanStatusBadge({ status }: { status: string }) {
  const map: Record<string, { label: string; tone: Parameters<typeof Badge>[0]['tone'] }> = {
    scheduled: { label: LOAN_STATUS_LABELS.scheduled, tone: 'info' },
    active: { label: LOAN_STATUS_LABELS.active, tone: 'success' },
    returned: { label: LOAN_STATUS_LABELS.returned, tone: 'neutral' },
  };
  const cfg = map[status] ?? { label: status, tone: 'neutral' as const };
  return <Badge tone={cfg.tone}>{cfg.label}</Badge>;
}

/** Item availability. */
export function AvailabilityBadge({ availability }: { availability: string }) {
  const map: Record<string, { label: string; tone: Parameters<typeof Badge>[0]['tone'] }> = {
    available: { label: 'Disponible', tone: 'success' },
    maintenance: { label: 'Maintenance', tone: 'warning' },
    private: { label: 'Privé', tone: 'accent' },
    retired: { label: 'Retiré', tone: 'neutral' },
  };
  const cfg = map[availability] ?? { label: availability, tone: 'neutral' as const };
  return <Badge tone={cfg.tone}>{cfg.label}</Badge>;
}

/** Physical condition. */
export function ConditionBadge({ condition }: { condition: string | null | undefined }) {
  if (!condition) return <span className="text-content-faint">—</span>;
  const map: Record<string, { label: string; tone: Parameters<typeof Badge>[0]['tone'] }> = {
    new: { label: 'Neuf', tone: 'success' },
    good: { label: 'Bon état', tone: 'info' },
    degraded: { label: 'Dégradé', tone: 'warning' },
  };
  const cfg = map[condition] ?? { label: condition, tone: 'neutral' as const };
  return <Badge tone={cfg.tone}>{cfg.label}</Badge>;
}

/** Request lifecycle: pending → accepted (loan) or refused. */
export function RequestStatusBadge({
  refused,
  loanId,
}: {
  refused?: boolean;
  loanId?: number | null;
}) {
  if (refused) return <Badge tone="danger">Refusée</Badge>;
  if (loanId != null) return <Badge tone="success">Acceptée</Badge>;
  return <Badge tone="warning">En attente</Badge>;
}

/** Loan convention signature state, from the borrower's or the CLAP's point of view. */
export function ConventionStatusBadge({
  status,
  borrowerView = false,
}: {
  status: string | null | undefined;
  borrowerView?: boolean;
}) {
  if (!status) return null;
  const map: Record<string, { label: string; tone: Parameters<typeof Badge>[0]['tone'] }> = {
    pending: {
      label: borrowerView ? 'Convention à signer' : 'Convention non signée',
      tone: 'warning',
    },
    borrower_signed: {
      label: borrowerView ? 'Signée, en attente du CLAP' : 'Signée par l’emprunteur',
      tone: 'info',
    },
    clap_signed: {
      label: borrowerView ? 'Convention à signer' : 'Signée par le CLAP',
      tone: borrowerView ? 'warning' : 'info',
    },
    signed: { label: 'Convention signée', tone: 'success' },
  };
  const cfg = map[status] ?? { label: status, tone: 'neutral' as const };
  return (
    <Badge tone={cfg.tone} dot>
      {cfg.label}
    </Badge>
  );
}
