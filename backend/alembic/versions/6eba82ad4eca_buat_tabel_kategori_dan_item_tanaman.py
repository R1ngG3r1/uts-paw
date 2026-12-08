"""Buat tabel kategori dan item tanaman.

Revision ID: 6eba82ad4eca
Revises:
Create Date: 2026-12-09 00:30:00.703851
"""

from typing import Sequence, Union

import sqlalchemy as sa
from alembic import op

revision: str = "6eba82ad4eca"
down_revision: Union[str, Sequence[str], None] = None
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    op.create_table(
        "kategori",
        sa.Column("id", sa.Integer(), sa.Identity(always=False), nullable=False),
        sa.Column("nama", sa.String(length=50), nullable=False),
        sa.PrimaryKeyConstraint("id"),
        sa.UniqueConstraint("nama"),
    )

    op.create_table(
        "item",
        sa.Column("id", sa.Integer(), sa.Identity(always=False), nullable=False),
        sa.Column("kategori_id", sa.Integer(), nullable=False),
        sa.Column("judul", sa.Text(), nullable=False),
        sa.Column("nama_latin", sa.Text(), nullable=True),
        sa.Column("frekuensi_siram", sa.Integer(), nullable=True),
        sa.Column("kebutuhan_cahaya", sa.Text(), nullable=False),
        sa.Column("favorit", sa.Boolean(), server_default=sa.text("false"), nullable=False),
        sa.CheckConstraint(
            "kebutuhan_cahaya IN ('tinggi', 'sedang', 'teduh')",
            name="item_kebutuhan_cahaya_check",
        ),
        sa.CheckConstraint(
            "char_length(btrim(judul)) >= 3",
            name="item_judul_check",
        ),
        sa.CheckConstraint(
            "frekuensi_siram >= 0",
            name="item_frekuensi_siram_check",
        ),
        sa.ForeignKeyConstraint(["kategori_id"], ["kategori.id"]),
        sa.PrimaryKeyConstraint("id"),
    )

    op.execute(
        "INSERT INTO kategori (nama) VALUES "
        "('Daun'), ('Bunga'), ('Sukulen'), ('Gantung')"
    )


def downgrade() -> None:
    op.drop_table("item")
    op.drop_table("kategori")