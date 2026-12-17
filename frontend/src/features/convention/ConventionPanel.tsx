import { FileText, Pencil, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import type { ConventionPublic, UserBrief } from '@/client';
import { Button } from '@/components/ui/Button';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { Field } from '@/components/ui/Field';
import { Modal } from '@/components/ui/Modal';
import { ConventionStatusBadge } from '@/components/ui/StatusBadge';
import { useToast } from '@/components/ui/Toast';
import { UserCombobox } from '@/features/loans/UserCombobox';
import { useConvention, useConventionDefaults, useConventionMutations } from '@/hooks/useLoans';
import { ApiError } from '@/lib/api';

/** Convention block of the admin loan page: generate, edit contacts, open, delete. */
export function ConventionPanel({
  loanId,
  hasConvention,
}: {
  loanId: number;
  hasConvention: boolean;
}) {
  const toast = useToast();
  const { data: convention } = useConvention(loanId, hasConvention);
  const { create, update, remove } = useConventionMutations(loanId);
  const [editing, setEditing] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);

  const pending = convention?.status === 'pending';

  const save = async (body: { president_id: number; vp_tech_id: number }) => {
    try {
      if (convention) await update.mutateAsync(body);
      else await create.mutateAsync(body);
      toast.success(convention ? 'Convention mise à jour' : 'Convention générée');
      setEditing(false);
    } catch (err) {
      toast.error('Échec', err instanceof ApiError ? err.detail : undefined);
    }
  };

  return (
    <div className="py-3">
      <dt className="text-[13px] text-content-faint">Convention</dt>
      <dd className="mt-1 text-content">
        {!hasConvention ? (
          <Button size="sm" variant="secondary" onClick={() => setEditing(true)}>
            <FileText className="size-4" /> Générer une convention
          </Button>
        ) : (
          convention && (
            <div className="flex flex-wrap items-center gap-2">
              <ConventionStatusBadge status={convention.status} />
              <Link
                to={`/admin/loans/${loanId}/convention`}
                className="text-sm underline underline-offset-2 hover:text-content-muted"
              >
                Ouvrir
              </Link>
              {pending && (
                <>
                  <Button
                    variant="ghost"
                    size="icon-sm"
                    aria-label="Modifier la convention"
                    onClick={() => setEditing(true)}
                  >
                    <Pencil className="size-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon-sm"
                    aria-label="Supprimer la convention"
                    onClick={() => setConfirmDelete(true)}
                  >
                    <Trash2 className="size-4" />
                  </Button>
                </>
              )}
            </div>
          )
        )}
      </dd>

      {editing && (
        <ContactsModal
          loanId={loanId}
          convention={convention}
          saving={create.isPending || update.isPending}
          onClose={() => setEditing(false)}
          onSave={save}
        />
      )}

      <ConfirmDialog
        open={confirmDelete}
        onClose={() => setConfirmDelete(false)}
        onConfirm={async () => {
          await remove.mutateAsync();
          toast.success('Convention supprimée');
          setConfirmDelete(false);
        }}
        loading={remove.isPending}
        title="Supprimer la convention ?"
        description="Personne ne l’a encore signée. Vous pourrez en générer une nouvelle."
        confirmLabel="Supprimer"
      />
    </div>
  );
}

function ContactsModal({
  loanId,
  convention,
  saving,
  onClose,
  onSave,
}: {
  loanId: number;
  convention?: ConventionPublic;
  saving: boolean;
  onClose: () => void;
  onSave: (body: { president_id: number; vp_tech_id: number }) => void;
}) {
  // New convention: prefill with the contacts of the last one generated.
  const { data: defaults, isLoading } = useConventionDefaults(loanId, !convention);
  if (!convention && isLoading) return null;
  return (
    <ContactsForm
      initialPresident={convention?.president ?? defaults?.president ?? null}
      initialVpTech={convention?.vp_tech ?? defaults?.vp_tech ?? null}
      isNew={!convention}
      saving={saving}
      onClose={onClose}
      onSave={onSave}
    />
  );
}

function ContactsForm({
  initialPresident,
  initialVpTech,
  isNew,
  saving,
  onClose,
  onSave,
}: {
  initialPresident: UserBrief | null;
  initialVpTech: UserBrief | null;
  isNew: boolean;
  saving: boolean;
  onClose: () => void;
  onSave: (body: { president_id: number; vp_tech_id: number }) => void;
}) {
  const [president, setPresident] = useState(initialPresident);
  const [vpTech, setVpTech] = useState(initialVpTech);

  return (
    <Modal
      open
      onClose={onClose}
      onSubmit={() => onSave({ president_id: president!.id, vp_tech_id: vpTech!.id })}
      title={isNew ? 'Générer la convention' : 'Modifier la convention'}
      description={
        isNew
          ? 'L’emprunteur pourra la signer depuis son espace. Votre signature sera apposée au démarrage du prêt, ou tout de suite s’il a déjà démarré.'
          : 'Les personnes à contacter ne sont modifiables que tant que personne n’a signé.'
      }
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>
            Annuler
          </Button>
          <Button type="submit" loading={saving} disabled={!president || !vpTech}>
            {isNew ? 'Générer' : 'Enregistrer'}
          </Button>
        </>
      }
    >
      <div className="flex flex-col gap-4">
        <Field label="Président(e)">
          <UserCombobox value={president} onChange={setPresident} />
        </Field>
        <Field label="Vice-Président(e) Technique">
          <UserCombobox value={vpTech} onChange={setVpTech} />
        </Field>
      </div>
    </Modal>
  );
}
