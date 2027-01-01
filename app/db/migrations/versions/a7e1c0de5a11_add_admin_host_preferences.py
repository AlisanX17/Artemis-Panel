"""add per-admin host display preferences

Additive only: creates one table and leaves every existing table and row as it is.

Revision ID: a7e1c0de5a11
Revises: 1a2b3c4d5e6f
Create Date: 2027-01-01 00:00:00.000000

"""

import sqlalchemy as sa
from alembic import op

from app.db.compiles_types import SqliteCompatibleBigInteger

revision = "a7e1c0de5a11"
down_revision = "1a2b3c4d5e6f"
branch_labels = None
depends_on = None

TABLE = "admin_host_preferences"


def upgrade() -> None:
    op.create_table(
        TABLE,
        sa.Column("admin_id", SqliteCompatibleBigInteger, nullable=False),
        sa.Column("host_id", SqliteCompatibleBigInteger, nullable=False),
        sa.Column("display_name", sa.String(length=256), nullable=True),
        sa.Column("position", sa.Integer(), nullable=True),
        sa.ForeignKeyConstraint(
            ["admin_id"], ["admins.id"], name=op.f("fk_admin_host_preferences_admin_id_admins"), ondelete="CASCADE"
        ),
        sa.ForeignKeyConstraint(
            ["host_id"], ["hosts.id"], name=op.f("fk_admin_host_preferences_host_id_hosts"), ondelete="CASCADE"
        ),
        sa.PrimaryKeyConstraint("admin_id", "host_id", name=op.f("pk_admin_host_preferences")),
    )
    op.create_index(op.f("ix_admin_host_preferences_host_id"), TABLE, ["host_id"])


def downgrade() -> None:
    op.drop_table(TABLE)
