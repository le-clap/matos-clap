from pydantic import AwareDatetime, BaseModel, ConfigDict, Field, model_validator

from models.enums import Condition, ConventionStatus, LoanStatus
from schemas.items import ItemBrief
from schemas.users import UserBrief
from schemas.utils import NonNull


class LoanedItemPublic(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    item: ItemBrief
    actual_return_date: AwareDatetime | None = None
    return_condition: Condition | None = None


class LoanPost(BaseModel):
    borrower_id: int
    assignee_id: int | None = None
    start_date: AwareDatetime
    end_date: AwareDatetime
    total_deposit_cents: int = Field(default=0, ge=0)
    request_id: int | None = None
    comments: str | None = None
    item_ids: list[int] = Field(min_length=1)

    @model_validator(mode="after")
    def validate_dates(self):
        if self.start_date >= self.end_date:
            raise ValueError("start_date must be before end_date")
        return self


class LoanPatch(BaseModel):
    borrower_id: NonNull[int] = None
    assignee_id: NonNull[int] = None
    start_date: NonNull[AwareDatetime] = None
    end_date: NonNull[AwareDatetime] = None
    total_deposit_cents: NonNull[int] = Field(default=None, ge=0)
    actual_start_date: AwareDatetime | None = None
    actual_return_date: AwareDatetime | None = None
    retained_deposit_cents: int | None = Field(default=None, ge=0)
    comments: str | None = None
    # Structural edits (items, borrower, assignee): only allowed while the loan has not started.
    item_ids: NonNull[list[int]] = Field(default=None, min_length=1)


class LoanPostWarning(BaseModel):
    code: str
    message: str
    item_id: int | None = None


class LoanPostResponse(BaseModel):
    loan: LoanPublic
    warnings: list[LoanPostWarning]


class LoanReturnItemCondition(BaseModel):
    item_id: int
    return_condition: Condition


class LoanItemConditionPatch(BaseModel):
    return_condition: Condition


class LoanPartialReturnItem(BaseModel):
    item_id: int
    return_condition: Condition | None = None


class LoanPartialReturnPost(BaseModel):
    items: list[LoanPartialReturnItem] = Field(min_length=1)


class LoanReturnPost(BaseModel):
    retained_deposit_cents: int = Field(ge=0)
    item_return_conditions: list[LoanReturnItemCondition] = Field(default_factory=list)
    comments: str | None = None


class LoanPublic(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    borrower: UserBrief
    assignee: UserBrief
    status: LoanStatus
    start_date: AwareDatetime
    end_date: AwareDatetime
    total_deposit_cents: int
    actual_start_date: AwareDatetime | None = None
    actual_return_date: AwareDatetime | None = None
    retained_deposit_cents: int | None = None
    request_id: int | None = None
    comments: str | None = None
    loaned_items: list[LoanedItemPublic]
    convention_status: ConventionStatus | None = None
