"""Loan helpers shared by routers."""

from datetime import UTC, datetime

from fastapi import HTTPException
from sqlalchemy.orm import joinedload, selectinload
from sqlmodel import Session, select

from models.models import Convention, Loan, LoanedItem, User


def loan_load_options():
    return [
        joinedload(Loan.borrower),  # ty: ignore[invalid-argument-type]
        joinedload(Loan.assignee),  # ty: ignore[invalid-argument-type]
        selectinload(Loan.loaned_items).joinedload(LoanedItem.item),  # ty: ignore[invalid-argument-type]
        selectinload(Loan.convention),  # ty: ignore[invalid-argument-type]
    ]


def get_loan_or_404(session: Session, loan_id: int) -> Loan:
    loan = session.exec(select(Loan).where(Loan.id == loan_id).options(*loan_load_options())).first()
    if not loan:
        raise HTTPException(status_code=404, detail=f"Loan with ID {loan_id} not found")
    return loan


def clap_sign_convention(convention: Convention, signer: User) -> None:
    """Countersign on behalf of the CLAP, unless already done."""
    if convention.clap_signed_at is None:
        convention.clap_signer_id = signer.id
        convention.clap_signed_at = datetime.now(UTC)
