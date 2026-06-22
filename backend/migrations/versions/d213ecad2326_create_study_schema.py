"""create study schema

Revision ID: d213ecad2326
Revises:
Create Date: 2026-06-18 22:53:16.161271

"""

from collections.abc import Sequence

from alembic import op

# revision identifiers, used by Alembic.
revision: str = "d213ecad2326"
down_revision: str | Sequence[str] | None = None
branch_labels: str | Sequence[str] | None = None
depends_on: str | Sequence[str] | None = None


def upgrade() -> None:
    op.execute("CREATE SCHEMA IF NOT EXISTS study")


def downgrade() -> None:
    raise NotImplementedError("Dropping the study schema is not supported.")
