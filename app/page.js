"use client";
import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";

const kosong = { nama: "", kategori: "", harga: "", stok: "" };

export default function Home() {
  const [produk, setProduk] = useState([]);
  const [form, setForm] = useState(kosong);
  const [editId, setEditId] = useState(null);
  const [error, setError] = useState("");

  async function ambil() {
    const { data, error } = await supabase
      .from("products")
      .select("*")
      .order("id");
    if (error) setError(error.message);
    else setError("");
    setProduk(data || []);
  }

  useEffect(() => {
    ambil();
  }, []);

  async function simpan(e) {
    e.preventDefault();
    const data = {
      ...form,
      harga: Number(form.harga),
      stok: Number(form.stok),
    };
    const hasil = editId
      ? await supabase.from("products").update(data).eq("id", editId)
      : await supabase.from("products").insert(data);
    if (hasil.error) {
      setError(hasil.error.message);
      return;
    }
    setForm(kosong);
    setEditId(null);
    ambil();
  }

  async function hapus(id) {
    if (!confirm("Hapus bunga ini?")) return;
    await supabase.from("products").delete().eq("id", id);
    ambil();
  }

  function edit(p) {
    setEditId(p.id);
    setForm({
      nama: p.nama,
      kategori: p.kategori || "",
      harga: p.harga,
      stok: p.stok,
    });
  }

  return (
    <main className="max-w-3xl mx-auto p-6">
      <h1 className="text-2xl font-bold mb-4">🌸 Toko Bunga</h1>

      {error && (
        <p className="bg-red-100 text-red-700 p-2 mb-4 rounded">{error}</p>
      )}

      <form onSubmit={simpan} className="grid grid-cols-2 gap-2 mb-6">
        <input
          className="border p-2"
          placeholder="Nama bunga"
          required
          value={form.nama}
          onChange={(e) => setForm({ ...form, nama: e.target.value })}
        />
        <input
          className="border p-2"
          placeholder="Kategori"
          value={form.kategori}
          onChange={(e) => setForm({ ...form, kategori: e.target.value })}
        />
        <input
          className="border p-2"
          type="number"
          placeholder="Harga"
          required
          value={form.harga}
          onChange={(e) => setForm({ ...form, harga: e.target.value })}
        />
        <input
          className="border p-2"
          type="number"
          placeholder="Stok"
          value={form.stok}
          onChange={(e) => setForm({ ...form, stok: e.target.value })}
        />
        <button className="col-span-2 bg-pink-600 text-white p-2 rounded">
          {editId ? "Update" : "Tambah"}
        </button>
      </form>

      <table className="w-full border">
        <thead>
          <tr className="bg-gray-100 text-left">
            <th className="p-2">Nama</th>
            <th>Kategori</th>
            <th>Harga</th>
            <th>Stok</th>
            <th>Aksi</th>
          </tr>
        </thead>
        <tbody>
          {produk.map((p) => (
            <tr key={p.id} className="border-t">
              <td className="p-2">{p.nama}</td>
              <td>{p.kategori}</td>
              <td>Rp {p.harga.toLocaleString("id-ID")}</td>
              <td>{p.stok}</td>
              <td>
                <button onClick={() => edit(p)} className="text-blue-600 mr-2">
                  Edit
                </button>
                <button onClick={() => hapus(p.id)} className="text-red-600">
                  Hapus
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </main>
  );
}
