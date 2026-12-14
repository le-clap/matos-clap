"""Loan convention endpoints."""

from datetime import UTC, datetime
from typing import Annotated

from fastapi import APIRouter, Depends, HTTPException, Path, status
from sqlmodel import Session, col, select

from db.database import get_session
from dependencies.auth import get_current_user, has_role, require_role
from models.enums import AccessLevel, ConventionStatus
from models.models import Convention, Loan, User
from schemas.conventions import ConventionDefaults, ConventionPatch, ConventionPost, ConventionPublic
from services.loans import clap_sign_convention, get_loan_or_404

router = APIRouter(prefix="/loans/{loan_id}/convention", tags=["loans"])

SessionDep = Annotated[Session, Depends(get_session)]
CurrentUserDep = Annotated[User, Depends(get_current_user)]
ClapDep = Annotated[User, Depends(require_role(AccessLevel.CLAP))]


def _get_convention_or_404(loan: Loan) -> Convention:
    if loan.convention is None:
        raise HTTPException(status_code=404, detail=f"Loan with ID {loan.id} has no convention")
    return loan.convention


def _check_users_exist(session: Session, *user_ids: int) -> None:
    for user_id in user_ids:
        if not session.get(User, user_id):
            raise HTTPException(status_code=404, detail=f"User with ID {user_id} not found")


@router.get(
    "/defaults",
    response_model=ConventionDefaults,
    responses={404: {"description": "Loan not found"}},
)
def get_convention_defaults(
    session: SessionDep,
    _user: ClapDep,
    loan_id: Annotated[int, Path(ge=1)],
) -> ConventionDefaults:
    """Contacts of the most recent convention, to prefill this loan's one."""
    get_loan_or_404(session, loan_id)
    last = session.exec(
        select(Convention).order_by(col(Convention.created_at).desc(), col(Convention.id).desc())
    ).first()
    if last is None:
        return ConventionDefaults()
    return ConventionDefaults.model_validate({"president": last.president, "vp_tech": last.vp_tech})


@router.get(
    "",
    response_model=ConventionPublic,
    responses={404: {"description": "Loan or convention not found"}},
)
def get_convention(
    session: SessionDep,
    current_user: CurrentUserDep,
    loan_id: Annotated[int, Path(ge=1)],
) -> Convention:
    loan = get_loan_or_404(session, loan_id)
    if not has_role(current_user, AccessLevel.CLAP) and loan.borrower_id != current_user.id:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Insufficient permissions")
    return _get_convention_or_404(loan)


@router.post(
    "",
    response_model=ConventionPublic,
    status_code=status.HTTP_201_CREATED,
    responses={404: {"description": "Loan or user not found"}, 409: {"description": "Convention already exists"}},
)
def create_convention(
    session: SessionDep,
    current_user: ClapDep,
    loan_id: Annotated[int, Path(ge=1)],
    payload: ConventionPost,
) -> Convention:
    loan = get_loan_or_404(session, loan_id)
    if loan.convention is not None:
        raise HTTPException(status_code=409, detail="This loan already has a convention")
    _check_users_exist(session, payload.president_id, payload.vp_tech_id)

    convention = Convention(loan_id=loan_id, **payload.model_dump())
    # Generated after the hand-over: the generating member countersigns right away.
    if loan.actual_start_date is not None:
        clap_sign_convention(convention, current_user)
    session.add(convention)
    session.commit()
    session.refresh(loan)
    return _get_convention_or_404(loan)


@router.patch(
    "",
    response_model=ConventionPublic,
    responses={404: {"description": "Loan, convention or user not found"}, 409: {"description": "Already signed"}},
)
def update_convention(
    session: SessionDep,
    _user: ClapDep,
    loan_id: Annotated[int, Path(ge=1)],
    payload: ConventionPatch,
) -> Convention:
    convention = _get_convention_or_404(get_loan_or_404(session, loan_id))
    if convention.status != ConventionStatus.PENDING:
        raise HTTPException(status_code=409, detail="A signed convention can no longer be changed")
    update_data = payload.model_dump(exclude_unset=True)
    _check_users_exist(session, *update_data.values())
    convention.sqlmodel_update(update_data)
    session.commit()
    session.refresh(convention)
    return convention


@router.delete(
    "",
    status_code=status.HTTP_204_NO_CONTENT,
    responses={404: {"description": "Loan or convention not found"}, 409: {"description": "Already signed"}},
)
def delete_convention(
    session: SessionDep,
    _user: ClapDep,
    loan_id: Annotated[int, Path(ge=1)],
) -> None:
    convention = _get_convention_or_404(get_loan_or_404(session, loan_id))
    if convention.status != ConventionStatus.PENDING:
        raise HTTPException(status_code=409, detail="A signed convention can no longer be deleted")
    session.delete(convention)
    session.commit()


@router.post(
    "/sign",
    response_model=ConventionPublic,
    responses={
        403: {"description": "Only the borrower can sign"},
        404: {"description": "Loan or convention not found"},
        409: {"description": "Already signed"},
    },
)
def sign_convention(
    session: SessionDep,
    current_user: CurrentUserDep,
    loan_id: Annotated[int, Path(ge=1)],
) -> Convention:
    loan = get_loan_or_404(session, loan_id)
    if loan.borrower_id != current_user.id:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Only the borrower can sign the convention")
    convention = _get_convention_or_404(loan)
    if convention.borrower_signed_at is not None:
        raise HTTPException(status_code=409, detail="The convention is already signed by the borrower")
    convention.borrower_signed_at = datetime.now(UTC)
    session.commit()
    session.refresh(convention)
    return convention
