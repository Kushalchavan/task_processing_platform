"""add job creation timestamp

Revision ID: 5951fc34c62c
Revises: be100c1b5b1e
Create Date: 2026-12-30 14:44:57.762733
"""

from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


revision: str = "5951fc34c62c"
down_revision: Union[str, Sequence[str], None] = "be100c1b5b1e"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    """Upgrade schema."""

    op.add_column(
        "jobs",
        sa.Column(
            "created_at",
            sa.DateTime(timezone=True),
            server_default=sa.text("now()"),
            nullable=False,
        ),
    )

    op.create_index(
        "ix_jobs_created_at_id",
        "jobs",
        ["created_at", "id"],
        unique=False,
    )


def downgrade() -> None:
    """Downgrade schema."""

    op.drop_index(
        "ix_jobs_created_at_id",
        table_name="jobs",
    )

    op.drop_column("jobs", "created_at")