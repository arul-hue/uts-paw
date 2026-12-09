import { fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { beforeEach, expect, test, vi } from "vitest";
import App from "./App.jsx";

const CONTOH = [
  {
    id: 1,
    judul: "Yoga",
    kategori: { id: 3, nama: "Fleksibilitas" },
    tanggal: "2026-10-24",
    durasi: 30,
    kalori: 90,
    dibuat_pada: "2026-10-24T08:00:00Z",
  },
];

beforeEach(() => {
  // fetch ditiru supaya test tidak bergantung pada server yang sedang jalan
  global.fetch = vi.fn(async (url) => {
    const alamat = String(url);
    const data = alamat.includes("/kategori")
      ? [
          { id: 1, nama: "Kardio" },
          { id: 2, nama: "Kekuatan" },
          { id: 3, nama: "Fleksibilitas" },
        ]
      : CONTOH;
    return { ok: true, status: 200, json: async () => data };
  });
});

test("rute tidak dikenal menampilkan 404", () => {
  render(
    <MemoryRouter initialEntries={["/tidak-ada"]}>
      <App />
    </MemoryRouter>,
  );
  expect(screen.getByRole("heading", { name: "404" })).toBeInTheDocument();
});

test("Beranda menampilkan jumlah latihan dan jumlah kategori unik", async () => {
  render(
    <MemoryRouter initialEntries={["/"]}>
      <App />
    </MemoryRouter>,
  );
  expect(
    await screen.findByText("Ada 1 latihan olahraga dengan 1 kategori."),
  ).toBeInTheDocument();
});

test("Koleksi menampilkan semua item dari data", async () => {
  render(
    <MemoryRouter initialEntries={["/koleksi"]}>
      <App />
    </MemoryRouter>,
  );
  expect(await screen.findByRole("link", { name: "Yoga" })).toBeInTheDocument();
});

test("pencarian di Koleksi menyaring item tanpa membedakan huruf besar dan kecil", async () => {
  render(
    <MemoryRouter initialEntries={["/koleksi"]}>
      <App />
    </MemoryRouter>,
  );
  // tunggu data selesai dimuat dulu
  await screen.findByRole("link", { name: "Yoga" });
  fireEvent.change(screen.getByLabelText("Cari judul"), {
    target: { value: "YOGA" },
  });
  expect(screen.getByRole("link", { name: "Yoga" })).toBeInTheDocument();
  expect(
    screen.queryByRole("link", { name: "Jogging" }),
  ).not.toBeInTheDocument();
});

test("form Tambah menolak judul kurang dari 3 karakter", () => {
  render(
    <MemoryRouter initialEntries={["/tambah"]}>
      <App />
    </MemoryRouter>,
  );
  fireEvent.change(screen.getByLabelText("Judul"), { target: { value: "ab" } });
  fireEvent.click(screen.getByRole("button", { name: "Simpan" }));
  expect(screen.getByRole("alert")).toHaveTextContent("minimal 3 karakter");
});
