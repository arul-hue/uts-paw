// Alamat API FastAPI. Ganti di sini kalau port API berubah.
const ALAMAT_API = import.meta.env.VITE_API_URL ?? "http://127.0.0.1:8000";

/** Mengubah satu objek latihan dari API menjadi bentuk yang dipakai halaman. */
export function rapikan(item) {
  return {
    ...item,
    id: String(item.id), // KartuItem & Detail memakai id sebagai string di URL
    kategori: item.kategori?.nama ?? "", // objek {id, nama} -> teks
    tanggal: formatTanggal(item.tanggal),
  };
}

/** "2026-10-13" -> "13 Oktober 2026" supaya tampilan tetap seperti sebelumnya. */
export function formatTanggal(iso) {
  const d = new Date(`${iso}T00:00:00`);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleDateString("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

/** Membaca isi respons; melempar Error berisi pesan dari API bila gagal. */
async function baca(res) {
  if (!res.ok) {
    let pesan = `Permintaan gagal (status ${res.status})`;
    try {
      const isi = await res.json();
      if (typeof isi.detail === "string") pesan = isi.detail;
    } catch {
      // respons bukan JSON, pakai pesan bawaan
    }
    throw new Error(pesan);
  }
  return res.status === 204 ? null : res.json();
}

// ---------------- Kategori ----------------
export async function ambilKategori() {
  const res = await fetch(`${ALAMAT_API}/kategori`);
  return baca(res);
}

// ---------------- Latihan ----------------
export async function ambilLatihan() {
  const res = await fetch(`${ALAMAT_API}/latihan`);
  return (await baca(res)).map(rapikan);
}

export async function tambahLatihan(data) {
  const res = await fetch(`${ALAMAT_API}/latihan`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  return rapikan(await baca(res));
}

export async function hapusLatihan(id) {
  const res = await fetch(`${ALAMAT_API}/latihan/${id}`, { method: "DELETE" });
  return baca(res);
}

// ---------------- AI: saran kategori (Tugas 4) ----------------
/**
 * Meminta saran kategori ke layanan AI di server.
 * `signal` dipakai supaya tombol Batal bisa menghentikan permintaan.
 */
export async function saranKategori({ judul, deskripsi, signal }) {
  const res = await fetch(`${ALAMAT_API}/saran-kategori`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ judul, deskripsi }),
    signal,
  });
  return baca(res);
}
