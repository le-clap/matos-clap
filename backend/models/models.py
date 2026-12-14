import secrets
from typing import Optional

from pydantic import AwareDatetime, ConfigDict, EmailStr
from sqlalchemy import Enum, Text, case
from sqlalchemy.ext.hybrid import hybrid_property
from sqlmodel import Field, Relationship, SQLModel, col

from models.enums import AccessLevel, Availability, Condition, ConventionStatus, LoanStatus, RequestStatus
from models.timestamps import SoftDeleteTimestampSQLModel, TimestampSQLModel

# --- User ---


class User(TimestampSQLModel, table=True):
    """Represents a user of the system, who can be a borrower or an assignee."""

    __tablename__ = "matos_user"  # "user" is a reserved keyword in PostgreSQL

    id: int | None = Field(default=None, primary_key=True)
    username: str = Field(max_length=50, unique=True, index=True)
    name: str = Field(max_length=255)
    email: EmailStr = Field(max_length=255, unique=True, index=True)
    access_level: AccessLevel = Field(
        default=AccessLevel.USER,
        sa_type=Enum(AccessLevel, name="access_level", native_enum=False),
    )

    sessions: list[UserSession] = Relationship(back_populates="user", cascade_delete=True, passive_deletes=True)
    requests: list[Request] = Relationship(back_populates="borrower", passive_deletes=True)
    loans_as_borrower: list[Loan] = Relationship(
        back_populates="borrower", passive_deletes=True, sa_relationship_kwargs={"foreign_keys": "Loan.borrower_id"}
    )
    loans_as_assignee: list[Loan] = Relationship(
        back_populates="assignee", passive_deletes=True, sa_relationship_kwargs={"foreign_keys": "Loan.assignee_id"}
    )


class UserSession(TimestampSQLModel, table=True):
    """Represents an active login session."""

    __tablename__ = "user_session"

    id: int | None = Field(default=None, primary_key=True)
    token: str = Field(max_length=64, unique=True, index=True, default_factory=lambda: secrets.token_urlsafe(32))
    user_id: int = Field(foreign_key="matos_user.id", index=True, ondelete="CASCADE")
    expires_at: AwareDatetime = Field(index=True)

    user: User = Relationship(back_populates="sessions")


# --- Inventory ---


class Category(SoftDeleteTimestampSQLModel, table=True):
    """Represents a category of catalogs in the inventory."""

    id: int | None = Field(default=None, primary_key=True)
    name: str = Field(max_length=255)
    description: str | None = Field(default=None, sa_type=Text)

    catalogs: list[Catalog] = Relationship(back_populates="category", passive_deletes=True)


class Catalog(SoftDeleteTimestampSQLModel, table=True):
    """Represents a catalog of items in the inventory, linked to a category."""

    id: int | None = Field(default=None, primary_key=True)
    name: str = Field(max_length=255)
    description: str | None = Field(default=None, sa_type=Text)
    category_id: int = Field(foreign_key="category.id", index=True, ondelete="RESTRICT")

    category: Category = Relationship(back_populates="catalogs")
    items: list[Item] = Relationship(back_populates="catalog", passive_deletes=True)
    requested_catalogs: list[RequestedCatalog] = Relationship(back_populates="catalog", passive_deletes=True)
    images: list[CatalogImage] = Relationship(
        back_populates="catalog",
        cascade_delete=True,
        passive_deletes=True,
        sa_relationship_kwargs={"order_by": "CatalogImage.position"},
    )

    @property
    def image_path(self) -> str | None:
        """Cover image (i.e. first by position)."""
        return self.images[0].image_path if self.images else None


class CatalogImage(SQLModel, table=True):
    """Represents one image in a catalog's ordered gallery."""

    __tablename__ = "catalog_image"

    id: int | None = Field(default=None, primary_key=True)
    catalog_id: int = Field(foreign_key="catalog.id", index=True, ondelete="CASCADE")
    image_path: str = Field(max_length=255)
    position: int = Field(default=0)

    catalog: Catalog = Relationship(back_populates="images")


class Item(SoftDeleteTimestampSQLModel, table=True):
    """Represents a physical item in the inventory, linked to a catalog."""

    id: int | None = Field(default=None, primary_key=True)
    name: str = Field(max_length=255)
    catalog_id: int = Field(foreign_key="catalog.id", index=True, ondelete="RESTRICT")
    condition: Condition = Field(
        default=Condition.NEW,
        sa_type=Enum(Condition, name="condition", native_enum=False),
    )
    availability: Availability = Field(
        default=Availability.AVAILABLE,
        sa_type=Enum(Availability, name="availability", native_enum=False),
    )
    deposit_cents: int = Field(default=0, ge=0)

    catalog: Catalog = Relationship(back_populates="items")
    loaned_items: list[LoanedItem] = Relationship(back_populates="item", passive_deletes=True)


# --- Request Flow ---


class Request(TimestampSQLModel, table=True):
    """Represents a borrower's request to loan items, which can be processed into a loan."""

    id: int | None = Field(default=None, primary_key=True)
    borrower_id: int = Field(foreign_key="matos_user.id", index=True, ondelete="RESTRICT")
    phone_number: str = Field(max_length=20)
    start_date: AwareDatetime
    end_date: AwareDatetime
    reason: str | None = Field(default=None, max_length=255)
    status: RequestStatus = Field(
        default=RequestStatus.PENDING,
        sa_type=Enum(RequestStatus, name="request_status", native_enum=False),
    )

    borrower: User = Relationship(back_populates="requests")
    requested_catalogs: list[RequestedCatalog] = Relationship(
        back_populates="request", cascade_delete=True, passive_deletes=True
    )
    loan: Optional[Loan] = Relationship(back_populates="request")  # noqa: UP045

    @property
    def loan_id(self) -> int | None:
        """ID of the loan created from this request, if any."""
        return self.loan.id if self.loan else None

    @property
    def processed(self) -> bool:
        """Whether the request has been processed (approved or refused)."""
        return self.status in {RequestStatus.APPROVED, RequestStatus.REFUSED}

    @property
    def refused(self) -> bool:
        """Whether the request has been refused."""
        return self.status == RequestStatus.REFUSED


class RequestedCatalog(SQLModel, table=True):
    """Represents a specific catalog and quantity requested within a borrower's request."""

    __tablename__ = "requested_catalog"

    id: int | None = Field(default=None, primary_key=True)
    request_id: int = Field(foreign_key="request.id", index=True, ondelete="CASCADE")
    catalog_id: int = Field(foreign_key="catalog.id", index=True, ondelete="RESTRICT")
    quantity: int = Field(default=1)

    request: Request = Relationship(back_populates="requested_catalogs")
    catalog: Catalog = Relationship(back_populates="requested_catalogs")


# --- Loan Flow ---


class Loan(TimestampSQLModel, table=True):
    """Represents an actual loan of items to a borrower, for example processed from a request."""

    id: int | None = Field(default=None, primary_key=True)
    borrower_id: int = Field(foreign_key="matos_user.id", index=True, ondelete="RESTRICT")
    assignee_id: int = Field(foreign_key="matos_user.id", index=True, ondelete="RESTRICT")
    start_date: AwareDatetime
    end_date: AwareDatetime
    total_deposit_cents: int = Field(default=0, ge=0)
    actual_start_date: AwareDatetime | None = None
    actual_return_date: AwareDatetime | None = None
    retained_deposit_cents: int | None = Field(default=None, ge=0)
    request_id: int | None = Field(default=None, foreign_key="request.id", index=True, ondelete="SET NULL")
    comments: str | None = Field(default=None, sa_type=Text)

    borrower: User = Relationship(
        back_populates="loans_as_borrower", sa_relationship_kwargs={"foreign_keys": "Loan.borrower_id"}
    )
    assignee: User = Relationship(
        back_populates="loans_as_assignee", sa_relationship_kwargs={"foreign_keys": "Loan.assignee_id"}
    )
    request: Request | None = Relationship(back_populates="loan")
    loaned_items: list[LoanedItem] = Relationship(back_populates="loan", cascade_delete=True, passive_deletes=True)
    convention: Optional[Convention] = Relationship(back_populates="loan", cascade_delete=True, passive_deletes=True)  # noqa: UP045

    @property
    def convention_status(self) -> ConventionStatus | None:
        return self.convention.status if self.convention else None

    # status: hybrid property derived from the actual dates
    model_config = ConfigDict(ignored_types=(hybrid_property,))  # ty: ignore[invalid-assignment]

    @hybrid_property
    def status(self) -> LoanStatus:
        """Lifecycle status derived from the actual start/return timestamps."""
        if self.actual_return_date is not None:
            return LoanStatus.RETURNED
        if self.actual_start_date is not None:
            return LoanStatus.ACTIVE
        return LoanStatus.SCHEDULED

    @status.expression
    def status(cls):
        return case(
            (col(cls.actual_return_date).is_not(None), LoanStatus.RETURNED.value),
            (col(cls.actual_start_date).is_not(None), LoanStatus.ACTIVE.value),
            else_=LoanStatus.SCHEDULED.value,
        )


class LoanedItem(SQLModel, table=True):
    """Represents a specific item that was loaned within a loan."""

    __tablename__ = "loaned_item"

    id: int | None = Field(default=None, primary_key=True)
    loan_id: int = Field(foreign_key="loan.id", index=True, ondelete="CASCADE")
    item_id: int = Field(foreign_key="item.id", index=True, ondelete="RESTRICT")
    actual_return_date: AwareDatetime | None = None
    return_condition: Condition | None = Field(
        default=None,
        sa_type=Enum(Condition, name="condition", native_enum=False),
    )

    loan: Loan = Relationship(back_populates="loaned_items")
    item: Item = Relationship(back_populates="loaned_items")


class Convention(TimestampSQLModel, table=True):
    """Represents the loan agreement signed by the borrower and countersigned by a CLAP member."""

    id: int | None = Field(default=None, primary_key=True)
    loan_id: int = Field(foreign_key="loan.id", unique=True, ondelete="CASCADE")
    president_id: int = Field(foreign_key="matos_user.id", index=True, ondelete="RESTRICT")
    vp_tech_id: int = Field(foreign_key="matos_user.id", index=True, ondelete="RESTRICT")
    borrower_signed_at: AwareDatetime | None = None
    clap_signer_id: int | None = Field(default=None, foreign_key="matos_user.id", index=True, ondelete="RESTRICT")
    clap_signed_at: AwareDatetime | None = None

    loan: Loan = Relationship(back_populates="convention")
    president: User = Relationship(sa_relationship_kwargs={"foreign_keys": "Convention.president_id"})
    vp_tech: User = Relationship(sa_relationship_kwargs={"foreign_keys": "Convention.vp_tech_id"})
    clap_signer: User | None = Relationship(sa_relationship_kwargs={"foreign_keys": "Convention.clap_signer_id"})

    @property
    def status(self) -> ConventionStatus:
        if self.borrower_signed_at and self.clap_signed_at:
            return ConventionStatus.SIGNED
        if self.borrower_signed_at:
            return ConventionStatus.BORROWER_SIGNED
        if self.clap_signed_at:
            return ConventionStatus.CLAP_SIGNED
        return ConventionStatus.PENDING

    @property
    def reason(self) -> str | None:
        """Loan purpose, only known when the loan comes from a request."""
        return self.loan.request.reason if self.loan.request else None
