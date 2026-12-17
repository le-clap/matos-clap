import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  LoansService,
  type Condition,
  type ConventionPatch,
  type ConventionPost,
  type LoanPartialReturnPost,
  type LoanPatch,
  type LoanPost,
  type LoanReturnPost,
  type LoanStatus,
} from '@/client';
import { unwrap } from '@/lib/api';
import { qk } from '@/lib/queryKeys';

export interface LoanFilters {
  borrowerId?: number;
  status?: LoanStatus;
  page?: number;
  limit?: number;
  search?: string;
}

export function useLoans(filters: LoanFilters = {}) {
  const { borrowerId, status, page = 0, limit = 20, search } = filters;
  return useQuery({
    queryKey: qk.loans({ borrowerId, status, page, limit, search }),
    queryFn: () =>
      unwrap(
        LoansService.loansGetLoans({
          query: {
            borrower_id: borrowerId ?? null,
            status: status ?? null,
            page,
            limit,
            search,
          },
        }),
      ),
    placeholderData: keepPreviousData,
  });
}

export function useLoan(id: number) {
  return useQuery({
    queryKey: qk.loan(id),
    queryFn: () => unwrap(LoansService.loansGetLoanById({ path: { loan_id: id } })),
    enabled: Number.isFinite(id),
  });
}

export function useLoanTimeline(startIso: string, endIso: string, enabled = true) {
  return useQuery({
    queryKey: qk.loansTimeline(startIso, endIso),
    queryFn: () =>
      unwrap(
        LoansService.loansGetLoansTimeline({
          query: { start_date: startIso, end_date: endIso },
        }),
      ),
    enabled: enabled && !!startIso && !!endIso,
    placeholderData: keepPreviousData,
  });
}

export function useLoanMutations() {
  const qc = useQueryClient();
  const invalidate = () => {
    qc.invalidateQueries({ queryKey: ['loans'] });
    qc.invalidateQueries({ queryKey: ['items'] });
    qc.invalidateQueries({ queryKey: ['requests'] });
  };

  const create = useMutation({
    mutationFn: (body: LoanPost) => unwrap(LoansService.loansCreateLoan({ body })),
    onSuccess: invalidate,
  });
  const update = useMutation({
    mutationFn: ({ id, body }: { id: number; body: LoanPatch }) =>
      unwrap(LoansService.loansUpdateLoan({ path: { loan_id: id }, body })),
    onSuccess: invalidate,
  });
  const returnLoan = useMutation({
    mutationFn: ({ id, body }: { id: number; body: LoanReturnPost }) =>
      unwrap(LoansService.loansReturnLoan({ path: { loan_id: id }, body })),
    onSuccess: invalidate,
  });
  const partialReturn = useMutation({
    mutationFn: ({ id, body }: { id: number; body: LoanPartialReturnPost }) =>
      unwrap(
        LoansService.loansPartialReturnLoanItems({
          path: { loan_id: id },
          body,
        }),
      ),
    onSuccess: invalidate,
  });
  const updateReturnCondition = useMutation({
    mutationFn: ({ id, itemId, condition }: { id: number; itemId: number; condition: Condition }) =>
      unwrap(
        LoansService.loansUpdateReturnCondition({
          path: { loan_id: id, item_id: itemId },
          body: { return_condition: condition },
        }),
      ),
    onSuccess: invalidate,
  });
  const remove = useMutation({
    mutationFn: (id: number) => unwrap(LoansService.loansDeleteLoan({ path: { loan_id: id } })),
    onSuccess: invalidate,
  });

  return { create, update, returnLoan, partialReturn, updateReturnCondition, remove };
}

export function useConvention(loanId: number, enabled = true) {
  return useQuery({
    queryKey: qk.convention(loanId),
    queryFn: () => unwrap(LoansService.loansGetConvention({ path: { loan_id: loanId } })),
    enabled: enabled && Number.isFinite(loanId),
    retry: false,
  });
}

export function useConventionDefaults(loanId: number, enabled = true) {
  return useQuery({
    queryKey: qk.conventionDefaults(loanId),
    queryFn: () => unwrap(LoansService.loansGetConventionDefaults({ path: { loan_id: loanId } })),
    enabled,
  });
}

export function useConventionMutations(loanId: number) {
  const qc = useQueryClient();
  const path = { loan_id: loanId };
  // Conventions live under the 'loans' key: the loan's badge follows its convention.
  const invalidate = () => qc.invalidateQueries({ queryKey: ['loans'] });

  const create = useMutation({
    mutationFn: (body: ConventionPost) =>
      unwrap(LoansService.loansCreateConvention({ path, body })),
    onSuccess: invalidate,
  });
  const update = useMutation({
    mutationFn: (body: ConventionPatch) =>
      unwrap(LoansService.loansUpdateConvention({ path, body })),
    onSuccess: invalidate,
  });
  const remove = useMutation({
    mutationFn: () => unwrap(LoansService.loansDeleteConvention({ path })),
    onSuccess: invalidate,
  });
  const sign = useMutation({
    mutationFn: () => unwrap(LoansService.loansSignConvention({ path })),
    onSuccess: invalidate,
  });

  return { create, update, remove, sign };
}
