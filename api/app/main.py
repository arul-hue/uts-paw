"""API Atleticsz — jurnal latihan olahraga.

Menyediakan CRUD /latihan dan daftar /kategori, dengan data
disimpan di PostgreSQL melalui SQLAlchemy.
"""

from typing import Annotated

from fastapi import Depends, FastAPI, HTTPException, Response
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy import select
from sqlalchemy.orm import Session

from .ai import AMBANG_YAKIN, MODE, GagalAI, saran_kategori
from .database import get_db
from .models import Kategori, Latihan
from .schemas import (
    KategoriOut,
    LatihanIn,
    LatihanOut,
    SaranIn,
    SaranOut,
)

app = FastAPI(title="API Atleticsz")

# --- CORS: izinkan Vite dev server (5173) dan preview (4173) ---
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://localhost:4173",
        "https://arul-hue.github.io",
    ],
    allow_methods=["*"],
    allow_headers=["*"],
)

DB = Annotated[Session, Depends(get_db)]


@app.get("/", tags=["Beranda"])
def beranda():
    return {"pesan": "API Atleticsz berjalan"}


# ---------------- GET /kategori ----------------
@app.get("/kategori", response_model=list[KategoriOut], tags=["Kategori"])
def daftar_kategori(db: DB):
    return db.scalars(select(Kategori).order_by(Kategori.nama)).all()


# ---------------- GET /latihan ----------------
@app.get("/latihan", response_model=list[LatihanOut], tags=["Latihan"])
def daftar_latihan(db: DB, kategori_id: int | None = None):
    """Daftar latihan; opsional disaring berdasarkan kategori."""
    query = select(Latihan).order_by(Latihan.tanggal.desc())
    if kategori_id is not None:
        query = query.where(Latihan.kategori_id == kategori_id)
    return db.scalars(query).all()


# ---------------- GET /latihan/{id} ----------------
@app.get("/latihan/{id}", response_model=LatihanOut, tags=["Latihan"])
def detail_latihan(id: int, db: DB):
    latihan = db.get(Latihan, id)
    if latihan is None:
        raise HTTPException(status_code=404, detail="Latihan tidak ditemukan")
    return latihan


# ---------------- POST /latihan ----------------
@app.post("/latihan", response_model=LatihanOut, status_code=201, tags=["Latihan"])
def tambah_latihan(data: LatihanIn, db: DB):
    # pastikan kategori benar-benar ada
    if db.get(Kategori, data.kategori_id) is None:
        raise HTTPException(status_code=404, detail="Kategori tidak ditemukan")

    baru = Latihan(**data.model_dump())
    db.add(baru)
    db.commit()
    db.refresh(baru)
    return baru


# ---------------- PUT /latihan/{id} ----------------
@app.put("/latihan/{id}", response_model=LatihanOut, tags=["Latihan"])
def ubah_latihan(id: int, data: LatihanIn, db: DB):
    latihan = db.get(Latihan, id)
    if latihan is None:
        raise HTTPException(status_code=404, detail="Latihan tidak ditemukan")
    if db.get(Kategori, data.kategori_id) is None:
        raise HTTPException(status_code=404, detail="Kategori tidak ditemukan")

    latihan.judul = data.judul
    latihan.kategori_id = data.kategori_id
    latihan.tanggal = data.tanggal
    latihan.durasi = data.durasi
    latihan.kalori = data.kalori

    db.commit()
    db.refresh(latihan)
    return latihan


# ---------------- POST /saran-kategori (Tugas 4: AI) ----------------
# Alamatnya sengaja TIDAK di bawah /latihan/... supaya tidak tertabrak
# rute /latihan/{id} yang bertipe int.
@app.post("/saran-kategori", response_model=SaranOut, tags=["AI"])
async def saran_kategori_latihan(data: SaranIn, db: DB):
    """Menyarankan kategori latihan memakai layanan AI.

    Daftar kategori dibaca dari PostgreSQL dan dijadikan satu-satunya nilai
    yang boleh dipilih model. Kunci API hanya dibaca di server dari .env.
    """
    daftar = [k.nama for k in db.scalars(select(Kategori).order_by(Kategori.nama)).all()]
    if not daftar:
        raise HTTPException(status_code=503, detail="Belum ada kategori di basis data")

    try:
        saran = await saran_kategori(data.judul, data.deskripsi or "", daftar)
    except GagalAI as galat:
        # Layanan hulu bermasalah atau keluarannya menyimpang -> 502
        raise HTTPException(status_code=502, detail=str(galat))

    return SaranOut(
        kategori=saran.kategori,
        keyakinan=saran.keyakinan,
        alasan=saran.alasan,
        yakin=saran.keyakinan >= AMBANG_YAKIN,
        mode=MODE,
    )


# ---------------- DELETE /latihan/{id} ----------------
@app.delete("/latihan/{id}", status_code=204, tags=["Latihan"])
def hapus_latihan(id: int, db: DB):
    latihan = db.get(Latihan, id)
    if latihan is None:
        raise HTTPException(status_code=404, detail="Latihan tidak ditemukan")

    db.delete(latihan)
    db.commit()
    return Response(status_code=204)