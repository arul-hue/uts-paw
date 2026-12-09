import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import useKoleksi from "../hooks/useKoleksi.js";
import PesanStatus from "../components/PesanStatus.jsx";
import "./Detail.css";

export default function Detail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { items, loading, hapus, error } = useKoleksi();
  const [galatHapus, setGalatHapus] = useState("");

  if (loading || error) return <PesanStatus loading={loading} error={error} />;

  const item = items.find((i) => String(i.id) === id);

  if (!item) {
    return (
      <section>
        <h1>Item tidak ditemukan</h1>
        <Link to="/koleksi">Kembali ke koleksi</Link>
      </section>
    );
  }

  // hapus kini memanggil API, jadi perlu ditunggu dan bisa gagal
  const konfirmasiHapus = async () => {
    if (!window.confirm(`Hapus "${item.judul}"?`)) return;
    try {
      await hapus(item.id);
      navigate("/koleksi");
    } catch (err) {
      setGalatHapus(err.message);
    }
  };

  return (
    <section>
      <h1 className="judul-detail">{item.judul}</h1>
      <dl className="detail">
        <dt>Kategori</dt>
        <dd>{item.kategori}</dd>
        <dt>Tanggal</dt>
        <dd>{item.tanggal}</dd>
        <dt>Durasi</dt>
        <dd>{item.durasi} menit</dd>
        <dt>Kalori Terbakar</dt>
        <dd>{item.kalori} kkal</dd>
      </dl>
      {galatHapus && <p role="alert">{galatHapus}</p>}
      <div className="aksi">
        <button
          className="button-hapus"
          type="button"
          onClick={konfirmasiHapus}
        >
          Hapus
        </button>
        <Link className="button-kembali" to="/koleksi">
          Kembali &gt;&gt;
        </Link>
      </div>
    </section>
  );
}
