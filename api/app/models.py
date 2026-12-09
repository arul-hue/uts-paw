"""Pemetaan tabel PostgreSQL menjadi class Python."""

from datetime import date, datetime

from sqlalchemy import Date, DateTime, ForeignKey, Integer, String, func
from sqlalchemy.orm import Mapped, mapped_column, relationship

from .database import Base


class Kategori(Base):
    __tablename__ = "kategori"

    id: Mapped[int] = mapped_column(primary_key=True)
    nama: Mapped[str] = mapped_column(String(50), unique=True, nullable=False)

    # satu kategori punya banyak latihan
    latihan: Mapped[list["Latihan"]] = relationship(back_populates="kategori")


class Latihan(Base):
    __tablename__ = "latihan"

    id: Mapped[int] = mapped_column(primary_key=True)
    judul: Mapped[str] = mapped_column(String(120), nullable=False)
    kategori_id: Mapped[int] = mapped_column(
        ForeignKey("kategori.id", ondelete="RESTRICT"), nullable=False
    )
    tanggal: Mapped[date] = mapped_column(Date, nullable=False)
    durasi: Mapped[int] = mapped_column(Integer, nullable=False)
    kalori: Mapped[int] = mapped_column(Integer, nullable=False)
    dibuat_pada: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now(), nullable=False
    )

    kategori: Mapped["Kategori"] = relationship(back_populates="latihan")