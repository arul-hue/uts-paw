import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import useKoleksi from "../hooks/useKoleksi.js";
import { ambilKategori } from "../api.js";
import "./Tambah.css";

const AWAL = {
  judul: "",
  kategori_id: "",
  tanggal: "",
  durasi: "",
  kalori: "",
};

export default function Tambah() {
  const { tambah } = useKoleksi();
  const navigate = useNavigate();
  const [form, setForm] = useState(AWAL);
  const [kategori, setKategori] = useState([]);
  const [galat, setGalat] = useState("");
  const [proses, setProses] = useState(false);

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

  const ubah = (e) => setForm({ ...form, [e.target.name]: e.target.value });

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
