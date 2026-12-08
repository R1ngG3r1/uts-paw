from sqlalchemy import CheckConstraint, ForeignKey, Identity, String, Text, false
from sqlalchemy.orm import Mapped, mapped_column

from database import Base


class Kategori(Base):
    __tablename__ = "kategori"

    id: Mapped[int] = mapped_column(Identity(), primary_key=True)
    nama: Mapped[str] = mapped_column(String(50), unique=True)


class Item(Base):
    __tablename__ = "item"
    __table_args__ = (
        CheckConstraint("char_length(btrim(judul)) >= 3", name="item_judul_check"),
        CheckConstraint("frekuensi_siram >= 0", name="item_frekuensi_siram_check"),
        CheckConstraint(
            "kebutuhan_cahaya IN ('tinggi', 'sedang', 'teduh')",
            name="item_kebutuhan_cahaya_check",
        ),
    )

    id: Mapped[int] = mapped_column(Identity(), primary_key=True)
    kategori_id: Mapped[int] = mapped_column(ForeignKey("kategori.id"))
    judul: Mapped[str] = mapped_column(Text)
    nama_latin: Mapped[str | None] = mapped_column(Text)
    frekuensi_siram: Mapped[int | None]
    kebutuhan_cahaya: Mapped[str] = mapped_column(Text)
    favorit: Mapped[bool] = mapped_column(server_default=false())