-- Tabel kategori: jenis latihan (Kardio, Kekuatan, Fleksibilitas, ...)
CREATE TABLE kategori (
  id    SERIAL PRIMARY KEY,
  nama  VARCHAR(50) UNIQUE NOT NULL
);

-- Tabel latihan: satu catatan latihan yang dilakukan pengguna
CREATE TABLE latihan (
  id           SERIAL PRIMARY KEY,
  judul        VARCHAR(120) NOT NULL
               CHECK (length(trim(judul)) >= 3),
  kategori_id  INT NOT NULL
               REFERENCES kategori(id) ON DELETE RESTRICT,
  tanggal      DATE NOT NULL,
  durasi       INT NOT NULL CHECK (durasi > 0),
  kalori       INT NOT NULL CHECK (kalori >= 0),
  dibuat_pada  TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Index untuk pencarian dan pengurutan yang sering dipakai
CREATE INDEX idx_latihan_kategori ON latihan(kategori_id);
CREATE INDEX idx_latihan_tanggal  ON latihan(tanggal DESC);