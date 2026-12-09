"""Model Pydantic untuk validasi request dan response."""

from datetime import date, datetime

from pydantic import BaseModel, ConfigDict, Field


# ---------- Kategori ----------
class KategoriOut(BaseModel):
    id: int
    nama: str

    model_config = ConfigDict(from_attributes=True)


# ---------- Latihan ----------
class LatihanIn(BaseModel):
    """Data yang masuk dari pengguna."""

    judul: str = Field(min_length=3, max_length=120)
    kategori_id: int
    tanggal: date
    durasi: int = Field(gt=0)
    kalori: int = Field(ge=0)


class LatihanOut(LatihanIn):
    """Data yang keluar; menambah id, waktu dibuat, dan nama kategori."""

    id: int
    dibuat_pada: datetime
    kategori: KategoriOut

    model_config = ConfigDict(from_attributes=True)


# ---------- Saran kategori dengan AI (Tugas 4) ----------
class SaranIn(BaseModel):
    """Masukan untuk meminta saran kategori."""

    judul: str = Field(min_length=3, max_length=120)
    deskripsi: str | None = Field(default=None, max_length=1000)


class SaranOut(BaseModel):
    """Keluaran saran kategori; bentuknya sudah divalidasi di ai.py."""

    kategori: str
    keyakinan: float = Field(ge=0.0, le=1.0)
    alasan: str
    yakin: bool  # False bila keyakinan di bawah ambang
    mode: str  # "tiruan" atau "sungguhan", ditampilkan agar UI jujur