from pydantic import AwareDatetime, BaseModel, ConfigDict

from models.enums import ConventionStatus
from schemas.loans import LoanPublic
from schemas.users import UserBrief
from schemas.utils import NonNull


class ConventionPost(BaseModel):
    president_id: int
    vp_tech_id: int


class ConventionPatch(BaseModel):
    president_id: NonNull[int] = None
    vp_tech_id: NonNull[int] = None


class ConventionDefaults(BaseModel):
    president: UserBrief | None = None
    vp_tech: UserBrief | None = None


class ConventionPublic(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    status: ConventionStatus
    created_at: AwareDatetime
    president: UserBrief
    vp_tech: UserBrief
    borrower_signed_at: AwareDatetime | None = None
    clap_signer: UserBrief | None = None
    clap_signed_at: AwareDatetime | None = None
    reason: str | None = None
    loan: LoanPublic
