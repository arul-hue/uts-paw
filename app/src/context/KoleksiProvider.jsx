import { useCallback, useEffect, useState } from "react";
import { KoleksiContext } from "./koleksiContext.js";
import {
  ambilLatihan,
  tambahLatihan as tambahKeApi,
  hapusLatihan as hapusDiApi,
} from "../api.js";

export function KoleksiProvider({ children }) {
  // Data sekarang berasal dari API (PostgreSQL), bukan localStorage.
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // memuat daftar latihan saat aplikasi pertama dibuka
  useEffect(() => {
    let batal = false; // mencegah setState setelah komponen dilepas
    async function muat() {
      try {
        const data = await ambilLatihan();
        if (!batal) setItems(data);
      } catch (err) {
        if (!batal) setError(err.message);
      } finally {
        if (!batal) setLoading(false);
      }
    }
    muat();
    return () => {
      batal = true;
    };
  }, []);

  // tambah: kirim POST, lalu selipkan hasilnya ke daftar
  const tambah = useCallback(async (item) => {
    const baru = await tambahKeApi(item);
    setItems((lama) => [baru, ...lama]);
    return baru;
  }, []);

  // hapus: kirim DELETE, lalu buang dari daftar
  const hapus = useCallback(async (id) => {
    await hapusDiApi(id);
    setItems((lama) => lama.filter((item) => item.id !== String(id)));
  }, []);

  return (
    <KoleksiContext.Provider value={{ items, loading, error, tambah, hapus }}>
      {children}
    </KoleksiContext.Provider>
  );
}
