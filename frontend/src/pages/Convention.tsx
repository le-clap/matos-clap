import { FileSignature, FileX, Printer } from 'lucide-react';
import { useState } from 'react';
import { useLocation, useParams } from 'react-router-dom';
import { useAuth } from '@/auth/AuthContext';
import { PageHeader } from '@/components/PageHeader';
import { Button } from '@/components/ui/Button';
import { EmptyState } from '@/components/ui/EmptyState';
import { PageSpinner } from '@/components/ui/Spinner';
import { ConventionStatusBadge } from '@/components/ui/StatusBadge';
import { useToast } from '@/components/ui/Toast';
import { ConventionDocument } from '@/features/convention/ConventionDocument';
import { useConvention, useConventionMutations } from '@/hooks/useLoans';
import { ApiError } from '@/lib/api';
import dayjs from 'dayjs';

/** A loan's convention, for the CLAP (/admin/loans/:id/convention) and the borrower (/my/loans/:id/convention). */
export function ConventionPage() {
  const { id } = useParams();
  const loanId = Number(id);
  const adminView = useLocation().pathname.startsWith('/admin');
  const { user } = useAuth();
  const toast = useToast();
  const { data: convention, isLoading } = useConvention(loanId);
  const { sign } = useConventionMutations(loanId);
  const [accepted, setAccepted] = useState(false);

  const back = adminView
    ? { to: `/admin/loans/${loanId}`, label: `Prêt #${loanId}` }
    : { to: '/my/loans', label: 'Mes prêts' };

  if (isLoading) return <PageSpinner />;
  if (!convention) {
    return (
      <div>
        <PageHeader title="Convention" back={back} />
        <EmptyState icon={FileX} title="Aucune convention pour ce prêt" />
      </div>
    );
  }

  const canSign = user?.id === convention.loan.borrower.id && !convention.borrower_signed_at;

  // The browser names the PDF after the page title: "2026-11-26_Arthur_Julien".
  const print = () => {
    const previous = document.title;
    document.title = `${dayjs(convention.created_at).format('YYYY-MM-DD')}_${convention.loan.borrower.name.trim().replace(/\s+/g, '_')}`;
    window.addEventListener('afterprint', () => (document.title = previous), { once: true });
    window.print();
  };

  const onSign = async () => {
    try {
      await sign.mutateAsync();
      toast.success('Convention signée', 'Merci, votre signature a été enregistrée.');
    } catch (err) {
      toast.error('Échec de la signature', err instanceof ApiError ? err.detail : undefined);
    }
  };

  return (
    <div>
      <PageHeader
        title={`Convention du prêt #${loanId}`}
        description={<ConventionStatusBadge status={convention.status} borrowerView={!adminView} />}
        back={back}
        action={
          <Button variant="secondary" onClick={print}>
            <Printer className="size-4" /> Imprimer
          </Button>
        }
      />

      <ConventionDocument convention={convention} />

      {canSign && (
        <div className="mx-auto mt-6 flex max-w-3xl flex-col gap-4 rounded-card border border-border bg-surface-raised p-5 sm:flex-row sm:items-center sm:justify-between">
          <label className="flex items-start gap-3 text-sm">
            <input
              type="checkbox"
              checked={accepted}
              onChange={(e) => setAccepted(e.target.checked)}
              className="mt-0.5 size-4 shrink-0 accent-(--color-primary)"
            />
            J’ai lu la convention et j’accepte l’ensemble de ses conditions.
          </label>
          <Button disabled={!accepted} loading={sign.isPending} onClick={onSign}>
            <FileSignature className="size-4" /> Signer
          </Button>
        </div>
      )}
    </div>
  );
}
