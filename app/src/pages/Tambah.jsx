import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import useKoleksi from "../hooks/useKoleksi.js";
import { ambilKategori, saranKategori } from "../api.js";
import "./Tambah.css";

const AWAL = {
  judul: "",
  kategori_id: "",
  tanggal: "",
  durasi: "",
  kalori: "",
};

// Perkiraan waktu tunggu jawaban AI, ditampilkan apa adanya ke pengguna
const PERKIRAAN_DETIK = 8;

export default function Tambah() {
  const { tambah } = useKoleksi();
  const navigate = useNavigate();
  const [form, setForm] = useState(AWAL);
  const [kategori, setKategori] = useState([]);
  const [galat, setGalat] = useState("");
  const [proses, setProses] = useState(false);

  // --- Keadaan AI saran kategori (Tugas 4) ---
  const [memuatAi, setMemuatAi] = useState(false);
  const [detik, setDetik] = useState(0);
  const [galatAi, setGalatAi] = useState("");
  const [saran, setSaran] = useState(null); // { kategori, keyakinan, alasan, yakin, mode }
  const pembatal = useRef(null); // AbortController, disimpan di ref

  // kategori diambil dari tabel kategori di database, bukan ditulis di kode
  useEffect(() => {
    ambilKategori()
      .then((data) => {
        setKategori(data);
        if (data.length > 0)
          setForm((lama) => ({ ...lama, kategori_id: String(data[0].id) }));
      })
      .catch((err) => setGalat(err.message));
  }, []);

  // Penghitung detik selama menunggu jawaban AI
  useEffect(() => {
    if (!memuatAi) return;
    setDetik(0);
    const jam = setInterval(() => setDetik((d) => d + 1), 1000);
    return () => clearInterval(jam);
  }, [memuatAi]);

  // Bersihkan permintaan yang masih jalan bila pengguna pindah halaman
  useEffect(() => {
    return () => pembatal.current?.abort();
  }, []);

  const ubah = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  // Meminta saran kategori ke AI
  async function mintaSaran() {
    setGalatAi("");
    setSaran(null);

    if (form.judul.trim().length < 3) {
      setGalatAi("Isi judul latihan dulu (minimal 3 karakter).");
      return;
    }

    const kontrol = new AbortController();
    pembatal.current = kontrol;
    setMemuatAi(true);

    try {
      const hasil = await saranKategori({
        judul: form.judul.trim(),
        deskripsi: null,
        signal: kontrol.signal, // <- inilah yang membuat tombol Batal bekerja
      });
      setSaran(hasil);
    } catch (err) {
      // AbortError muncul saat tombol Batal ditekan -- bukan kegagalan
      if (err.name === "AbortError") {
        setGalatAi("Permintaan dibatalkan. Tidak ada saran yang ditampilkan.");
        return;
      }
      setGalatAi(err.message);
    } finally {
      setMemuatAi(false);
      pembatal.current = null;
    }
  }

  function batalkanSaran() {
    pembatal.current?.abort();
  }

  // Mengisi dropdown kategori dengan saran AI; pengguna tetap bisa menggantinya
  function pakaiSaran() {
    const cocok = kategori.find((k) => k.nama === saran.kategori);
    if (!cocok) {
      setGalatAi(`Kategori "${saran.kategori}" tidak ada di daftar.`);
      return;
    }
    setForm((lama) => ({ ...lama, kategori_id: String(cocok.id) }));
  }

  const simpan = async (e) => {
    e.preventDefault();
    if (form.judul.trim().length < 3) {
      setGalat("Judul wajib diisi, minimal 3 karakter.");
      return;
    }
    if (!form.kategori_id) {
      setGalat("Kategori wajib dipilih.");
      return;
    }

    setGalat("");
    setProses(true);
    try {
      await tambah({
        judul: form.judul.trim(),
        kategori_id: Number(form.kategori_id),
        tanggal: form.tanggal,
        durasi: Number(form.durasi),
        kalori: Number(form.kalori),
      });
      navigate("/koleksi");
    } catch (err) {
      setGalat(err.message);
    } finally {
      setProses(false);
    }
  };

  return (
    <form className="formulir" onSubmit={simpan} noValidate>
      <h1>Tambah Latihan</h1>
      <label htmlFor="judul">Judul</label>
      <input id="judul" name="judul" value={form.judul} onChange={ubah} />
      {galat && <p role="alert">{galat}</p>}{" "}

      {/* --- Saran kategori dengan AI (Tugas 4) --- */}
      <div style={{ margin: "8px 0 16px" }}>
        <button
          type="button"
          onClick={mintaSaran}
          disabled={memuatAi || form.judul.trim().length < 3}
        >
          {memuatAi ? "Meminta saran…" : "Saran kategori AI"}
        </button>

        {memuatAi && (
          <>
            <button type="button" onClick={batalkanSaran} style={{ marginLeft: 8 }}>
              Batal
            </button>
            <p role="status" style={{ fontSize: 13, color: "#555" }}>
              Menunggu jawaban AI… {detik} detik (perkiraan {PERKIRAAN_DETIK} detik).
            </p>
          </>
        )}

        {galatAi && <p role="alert">{galatAi}</p>}

        {saran && (
          <div style={kotakSaran}>
            <p style={{ margin: "0 0 8px" }}>
              <span style={labelAi}>Dibuat AI</span>{" "}
              <strong>{saran.kategori}</strong>{" "}
              <span style={{ fontSize: 13, color: "#666" }}>
                (keyakinan {Math.round(saran.keyakinan * 100)}%)
              </span>
            </p>
            <p style={{ margin: "0 0 8px", fontSize: 13, color: "#555" }}>
              {saran.alasan}
            </p>

            {!saran.yakin && (
              <p style={{ margin: "0 0 8px", fontSize: 13, color: "#8c1515" }}>
                AI belum yakin. Silakan periksa dan pilih kategori sendiri.
              </p>
            )}

            <p style={{ margin: "0 0 8px", fontSize: 12, color: "#666" }}>
              Periksa sebelum dipakai. Hasil AI bisa salah.
            </p>

            <button type="button" onClick={pakaiSaran}>
              Pakai kategori ini
            </button>
          </div>
        )}
      </div>

      <label htmlFor="kategori">Kategori</label>
      <select
        id="kategori"
        name="kategori_id"
        value={form.kategori_id}
        onChange={ubah}
      >
        {kategori.map((k) => (
          <option key={k.id} value={k.id}>
            {k.nama}
          </option>
        ))}
      </select>
      <label htmlFor="tanggal">Tanggal</label>
      <input
        id="tanggal"
        name="tanggal"
        type="date"
        value={form.tanggal}
        onChange={ubah}
      />
      <label htmlFor="durasi">Durasi (menit)</label>
      <input
        id="durasi"
        name="durasi"
        type="number"
        value={form.durasi}
        onChange={ubah}
      />
      <label htmlFor="kalori">Kalori Terbakar (kkal)</label>
      <input
        id="kalori"
        name="kalori"
        type="number"
        value={form.kalori}
        onChange={ubah}
      />
      <button type="submit" disabled={proses}>
        {proses ? "Menyimpan..." : "Simpan"}
      </button>
    </form>
  );
}

const kotakSaran = {
  marginTop: 12,
  padding: 12,
  border: "1px solid #c9a227",
  borderRadius: 8,
  background: "#fffaf2",
  color: "#111",
};

const labelAi = {
  background: "#c9a227",
  color: "white",
  fontSize: 12,
  padding: "2px 8px",
  borderRadius: 10,
};
