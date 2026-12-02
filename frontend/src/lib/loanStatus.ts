import type { LoanPublic } from '@/client';

/** Whether a loan is overdue (active and past its planned end date). */
export function isOverdue(loan: LoanPublic): boolean {
  return loan.status === 'active' && new Date(loan.end_date) < new Date();
}

export const LOAN_STATUS_LABELS: Record<string, string> = {
  scheduled: 'Planifié',
  active: 'En cours',
  returned: 'Rendu',
};
