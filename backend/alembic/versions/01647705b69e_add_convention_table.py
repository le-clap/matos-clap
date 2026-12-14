"""Add convention table

Revision ID: 01647705b69e
Revises: 2b6515838487
Create Date: 2026-12-14 15:39:45.111336

"""

from collections.abc import Sequence

import sqlalchemy as sa

from alembic import op

# revision identifiers, used by Alembic.
revision: str = "01647705b69e"
down_revision: str | Sequence[str] | None = "2b6515838487"
branch_labels: str | Sequence[str] | None = None
depends_on: str | Sequence[str] | None = None


def upgrade() -> None:
    """Upgrade schema."""
    op.create_table(
        "convention",
        sa.Column("id", sa.Integer(), nullable=False),
        sa.Column("loan_id", sa.Integer(), nullable=False),
        sa.Column("president_id", sa.Integer(), nullable=False),
        sa.Column("vp_tech_id", sa.Integer(), nullable=False),
        sa.Column("borrower_signed_at", sa.DateTime(timezone=True), nullable=True),
        sa.Column("clap_signer_id", sa.Integer(), nullable=True),
        sa.Column("clap_signed_at", sa.DateTime(timezone=True), nullable=True),
        sa.Column("created_at", sa.DateTime(timezone=True), server_default=sa.func.now(), nullable=False),
        sa.Column("updated_at", sa.DateTime(timezone=True), server_default=sa.func.now(), nullable=False),
        sa.ForeignKeyConstraint(["clap_signer_id"], ["matos_user.id"], ondelete="RESTRICT"),
        sa.ForeignKeyConstraint(["loan_id"], ["loan.id"], ondelete="CASCADE"),
        sa.ForeignKeyConstraint(["president_id"], ["matos_user.id"], ondelete="RESTRICT"),
        sa.ForeignKeyConstraint(["vp_tech_id"], ["matos_user.id"], ondelete="RESTRICT"),
        sa.PrimaryKeyConstraint("id"),
        sa.UniqueConstraint("loan_id"),
    )
    with op.batch_alter_table("convention", schema=None) as batch_op:
        batch_op.create_index(batch_op.f("ix_convention_clap_signer_id"), ["clap_signer_id"], unique=False)
        batch_op.create_index(batch_op.f("ix_convention_president_id"), ["president_id"], unique=False)
        batch_op.create_index(batch_op.f("ix_convention_vp_tech_id"), ["vp_tech_id"], unique=False)


def downgrade() -> None:
    """Downgrade schema."""
    with op.batch_alter_table("convention", schema=None) as batch_op:
        batch_op.drop_index(batch_op.f("ix_convention_vp_tech_id"))
        batch_op.drop_index(batch_op.f("ix_convention_president_id"))
        batch_op.drop_index(batch_op.f("ix_convention_clap_signer_id"))

    op.drop_table("convention")
