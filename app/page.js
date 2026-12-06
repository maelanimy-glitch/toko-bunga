"use client";
import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";

const NOMOR_WA = "628385547873";
const judul = "font-[family-name:var(--font-playfair)]";

const daftarJenis = ["Asli", "Artifisial", "Campuran"];
const daftarStatus = ["Baru", "Diproses", "Selesai", "Dibatalkan"];

const kosong = {
  nama: "",
  kategori: "",
  harga: "",
  stok: "",
  gambar: "",
  deskripsi: "",
  jenis: "Asli",
};

const kosongPesan = {
  nama: "",
  wa: "",
  tanggal: "",
  jumlah: 1,
  alamat: "",
  catatan: "",
};

const warnaJenis = {
  Asli: "bg-emerald-50/95 text-emerald-700 border-emerald-200",
  Artifisial: "bg-violet-50/95 text-violet-700 border-violet-200",
  Campuran: "bg-amber-50/95 text-amber-700 border-amber-200",
};

const warnaStatus = {
  Baru: "bg-pink-100 text-pink-700",
  Diproses: "bg-amber-100 text-amber-700",
  Selesai: "bg-emerald-100 text-emerald-700",
  Dibatalkan: "bg-stone-200 text-stone-600",
};

const inputKelas =
  "w-full rounded-xl border border-rose-200 bg-white px-4 py-2.5 text-sm outline-none focus:border-pink-400 focus:ring-2 focus:ring-pink-200/70";
const labelKelas =
  "mb-1.5 block text-xs font-semibold uppercase tracking-wide text-stone-600";

const ikonProps = {
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.7,
  strokeLinecap: "round",
  strokeLinejoin: "round",
  className: "h-6 w-6",
};

const IkonDaun = () => (
  <svg {...ikonProps}>
    <path d="M5 19c0-8 5-14 15-14 0 10-6 15-14 15" />
    <path d="M5 19c3-5 6-8 10-10" />
  </svg>
);
const IkonTruk = () => (
  <svg {...ikonProps}>
    <path d="M3 6h11v10H3z" />
    <path d="M14 9h4l3 3v4h-7z" />
    <circle cx="7" cy="18" r="1.8" />
    <circle cx="17" cy="18" r="1.8" />
  </svg>
);
const IkonHadiah = () => (
  <svg {...ikonProps}>
    <rect x="3" y="8" width="18" height="4" />
    <path d="M12 8v13M5 12v9h14v-9" />
    <path d="M12 8c-2-4-6-3-5 0 .5 1.5 3 1 5 0zm0 0c2-4 6-3 5 0-.5 1.5-3 1-5 0z" />
  </svg>
);

const keunggulan = [
  {
    Ikon: IkonDaun,
    judul: "Asli & Artifisial",
    teks: "Pilih bunga segar atau artifisial yang awet dan tahan lama.",
  },
  {
    Ikon: IkonTruk,
    judul: "Pengiriman Cepat",
    teks: "Diantar rapi dan tepat waktu ke alamat tujuan.",
  },
  {
    Ikon: IkonHadiah,
    judul: "Rangkaian Custom",
    teks: "Sesuaikan buket dengan tema dan pesan spesialmu.",
  },
];

function hariIni() {
  const d = new Date();
  d.setMinutes(d.getMinutes() - d.getTimezoneOffset());
  return d.toISOString().slice(0, 10);
}

function formatTanggal(t) {
  if (!t) return "-";
  return new Date(t + "T00:00:00").toLocaleDateString("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

function rupiah(n) {
  return "Rp " + Number(n || 0).toLocaleString("id-ID");
}

export default function Home() {
  // Data
  const [produk, setProduk] = useState([]);
  const [pesanan, setPesanan] = useState([]);
  const [error, setError] = useState("");

  // Auth
  const [session, setSession] = useState(null);
  const [modalLogin, setModalLogin] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errLogin, setErrLogin] = useState("");
  const [loadingLogin, setLoadingLogin] = useState(false);
  const isAdmin = !!session;

  // Admin
  const [tab, setTab] = useState("katalog");
  const [form, setForm] = useState(kosong);
  const [editId, setEditId] = useState(null);
  const [tampilModal, setTampilModal] = useState(false);
  const [fileFoto, setFileFoto] = useState(null);
  const [preview, setPreview] = useState("");
  const [menyimpan, setMenyimpan] = useState(false);

  // Pelanggan
  const [detail, setDetail] = useState(null);
  const [formPesan, setFormPesan] = useState(kosongPesan);
  const [errPesan, setErrPesan] = useState("");
  const [mengirim, setMengirim] = useState(false);
  const [sukses, setSukses] = useState(null);

  // Filter
  const [cari, setCari] = useState("");
  const [kategoriAktif, setKategoriAktif] = useState("Semua");
  const [jenisAktif, setJenisAktif] = useState("Semua");

  async function ambil() {
    const { data, error } = await supabase
      .from("products")
      .select("*")
      .order("id");
    if (error) setError(error.message);
    else setError("");
    setProduk(data || []);
  }

  async function ambilPesanan() {
    const { data, error } = await supabase
      .from("orders")
      .select("*")
      .order("created_at", { ascending: false });
    if (error) setError(error.message);
    setPesanan(data || []);
  }

  useEffect(() => {
    ambil();
    supabase.auth.getSession().then(({ data }) => setSession(data.session));
    const { data: sub } = supabase.auth.onAuthStateChange((_e, s) =>
      setSession(s),
    );
    return () => sub.subscription.unsubscribe();
  }, []);

  useEffect(() => {
    if (session) ambilPesanan();
    else {
      setPesanan([]);
      setTab("katalog");
    }
  }, [session]);

  // ---------- Auth ----------
  async function login(e) {
    e.preventDefault();
    setLoadingLogin(true);
    setErrLogin("");
    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });
    setLoadingLogin(false);
    if (error) {
      setErrLogin("Email atau password salah.");
      return;
    }
    setModalLogin(false);
    setEmail("");
    setPassword("");
  }

  async function logout() {
    await supabase.auth.signOut();
  }

  // ---------- Admin: produk ----------
  function pilihFoto(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) {
      setError("Ukuran foto maksimal 2 MB.");
      e.target.value = "";
      return;
    }
    setError("");
    setFileFoto(file);
    setPreview(URL.createObjectURL(file));
  }

  async function simpan(e) {
    e.preventDefault();
    setMenyimpan(true);
    setError("");

    let urlGambar = form.gambar || null;

    if (fileFoto) {
      const namaFile = `${Date.now()}-${fileFoto.name.replace(
        /[^a-zA-Z0-9._-]/g,
        "-",
      )}`;
      const { error: errUpload } = await supabase.storage
        .from("bunga")
        .upload(namaFile, fileFoto);
      if (errUpload) {
        setError("Upload foto gagal: " + errUpload.message);
        setMenyimpan(false);
        return;
      }
      const { data: urlData } = supabase.storage
        .from("bunga")
        .getPublicUrl(namaFile);
      urlGambar = urlData.publicUrl;
    }

    const data = {
      nama: form.nama,
      kategori: form.kategori,
      harga: Number(form.harga),
      stok: Number(form.stok),
      gambar: urlGambar,
      deskripsi: form.deskripsi,
      jenis: form.jenis,
    };

    const hasil = editId
      ? await supabase.from("products").update(data).eq("id", editId)
      : await supabase.from("products").insert(data);

    setMenyimpan(false);
    if (hasil.error) {
      setError(hasil.error.message);
      return;
    }
    tutupModal();
    ambil();
  }

  async function hapus(id) {
    if (!confirm("Hapus bunga ini?")) return;
    const { error } = await supabase.from("products").delete().eq("id", id);
    if (error) setError(error.message);
    ambil();
  }

  function edit(p) {
    setEditId(p.id);
    setForm({
      nama: p.nama,
      kategori: p.kategori || "",
      harga: p.harga,
      stok: p.stok,
      gambar: p.gambar || "",
      deskripsi: p.deskripsi || "",
      jenis: p.jenis || "Asli",
    });
    setFileFoto(null);
    setPreview(p.gambar || "");
    setTampilModal(true);
  }

  function bukaTambah() {
    setEditId(null);
    setForm(kosong);
    setFileFoto(null);
    setPreview("");
    setTampilModal(true);
  }

  function tutupModal() {
    setTampilModal(false);
    setEditId(null);
    setForm(kosong);
    setFileFoto(null);
    setPreview("");
  }

  // ---------- Admin: pesanan ----------
  async function ubahStatus(id, status) {
    const { error } = await supabase
      .from("orders")
      .update({ status })
      .eq("id", id);
    if (error) setError(error.message);
    ambilPesanan();
  }

  async function hapusPesanan(id) {
    if (!confirm("Hapus pesanan ini?")) return;
    const { error } = await supabase.from("orders").delete().eq("id", id);
    if (error) setError(error.message);
    ambilPesanan();
  }

  // ---------- Pelanggan ----------
  function bukaDetail(p) {
    setDetail(p);
    setFormPesan({ ...kosongPesan, tanggal: hariIni() });
    setErrPesan("");
    setSukses(null);
  }

  function tutupDetail() {
    setDetail(null);
    setSukses(null);
    setErrPesan("");
  }

  async function kirimPesanan(e) {
    e.preventDefault();
    setErrPesan("");
    const jumlah = Number(formPesan.jumlah);
    if (jumlah < 1) {
      setErrPesan("Jumlah minimal 1.");
      return;
    }
    if (jumlah > Number(detail.stok)) {
      setErrPesan(`Stok hanya tersisa ${detail.stok}.`);
      return;
    }
    setMengirim(true);
    const data = {
      product_id: detail.id,
      nama_produk: detail.nama,
      nama_pelanggan: formPesan.nama,
      no_wa: formPesan.wa,
      tanggal_ambil: formPesan.tanggal,
      jumlah,
      total: jumlah * Number(detail.harga),
      alamat: formPesan.alamat,
      catatan: formPesan.catatan,
    };
    const { error } = await supabase.from("orders").insert(data);
    setMengirim(false);
    if (error) {
      setErrPesan("Pesanan gagal dikirim: " + error.message);
      return;
    }
    setSukses(data);
  }

  function linkWA(s) {
    const teks =
      `Halo, saya sudah membuat pesanan di website:\n` +
      `Bunga: ${s.nama_produk}\n` +
      `Jumlah: ${s.jumlah}\n` +
      `Total: ${rupiah(s.total)}\n` +
      `Tanggal ambil/kirim: ${formatTanggal(s.tanggal_ambil)}\n` +
      `Nama: ${s.nama_pelanggan}\n` +
      `Alamat: ${s.alamat || "-"}\n` +
      `Catatan: ${s.catatan || "-"}`;
    return `https://wa.me/${NOMOR_WA}?text=${encodeURIComponent(teks)}`;
  }

  // ---------- Turunan data ----------
  const daftarKategori = [
    "Semua",
    ...new Set(produk.map((p) => p.kategori).filter(Boolean)),
  ];
  const totalStok = produk.reduce((a, p) => a + (Number(p.stok) || 0), 0);
  const pesananBaru = pesanan.filter((o) => o.status === "Baru").length;

  const tampil = produk.filter((p) => {
    const cocokKategori =
      kategoriAktif === "Semua" || p.kategori === kategoriAktif;
    const cocokJenis =
      jenisAktif === "Semua" || (p.jenis || "Asli") === jenisAktif;
    const cocokCari = (
      p.nama +
      " " +
      (p.kategori || "") +
      " " +
      (p.deskripsi || "")
    )
      .toLowerCase()
      .includes(cari.toLowerCase());
    return cocokKategori && cocokJenis && cocokCari;
  });

  const kelasChip = (aktif) =>
    `rounded-full px-4 py-1.5 text-sm font-medium transition ${
      aktif
        ? "bg-pink-500 text-white shadow-md shadow-pink-200"
        : "border border-rose-200 bg-white text-stone-600 hover:bg-rose-50"
    }`;

  return (
    <div
      style={{ fontFamily: "var(--font-poppins), sans-serif" }}
      className="min-h-screen bg-gradient-to-b from-rose-50/70 via-[#FDF8F5] to-amber-50/50 text-stone-800"
    >
      {/* Navigasi Atas */}
      <header className="sticky top-0 z-30 border-b border-rose-100/80 bg-[#FDF8F5]/85 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-6 py-4">
          <div className="flex items-center gap-3">
            <div className="h-12 w-12 shrink-0 overflow-hidden rounded-full border-2 border-white shadow-sm shadow-rose-200">
              <img
                src="/logo.jpg"
                alt="Logo Mel’s Blooms"
                className="h-full w-full scale-[1.35] object-cover"
              />
            </div>
            <div>
              <h1
                className={`${judul} text-xl font-bold tracking-tight text-stone-800`}
              >
                Mel’s Blooms
              </h1>
              <p className="text-xs text-rose-500">
                {isAdmin ? "Panel Admin" : "Bunga Segar & Artifisial"}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {isAdmin ? (
              <>
                <button
                  onClick={bukaTambah}
                  className="rounded-full bg-gradient-to-r from-pink-500 to-rose-400 px-5 py-2.5 text-sm font-semibold text-white shadow-md shadow-rose-200/80 transition hover:from-pink-600 hover:to-rose-500 active:scale-95"
                >
                  + Tambah Bunga
                </button>
                <button
                  onClick={logout}
                  className="rounded-full border border-rose-200 bg-white px-4 py-2.5 text-sm font-semibold text-stone-600 transition hover:bg-rose-50"
                >
                  Logout
                </button>
              </>
            ) : (
              <button
                onClick={() => setModalLogin(true)}
                className="rounded-full border border-rose-200 bg-white px-4 py-2.5 text-sm font-semibold text-rose-600 transition hover:bg-rose-50"
              >
                Login Admin
              </button>
            )}
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-6 py-8">
        {/* Tab Admin */}
        {isAdmin && (
          <div className="mb-6 flex gap-2">
            <button
              onClick={() => setTab("katalog")}
              className={kelasChip(tab === "katalog")}
            >
              Katalog
            </button>
            <button
              onClick={() => {
                setTab("pesanan");
                ambilPesanan();
              }}
              className={kelasChip(tab === "pesanan")}
            >
              Pesanan{pesananBaru > 0 ? ` (${pesananBaru} baru)` : ""}
            </button>
          </div>
        )}

        {/* Pesan Error */}
        {error && !tampilModal && (
          <div className="mb-6 rounded-2xl border border-red-200 bg-red-50/90 px-4 py-3 text-sm text-red-700">
            {error}
          </div>
        )}

        {/* ================= TAB PESANAN (ADMIN) ================= */}
        {isAdmin && tab === "pesanan" && (
          <section>
            <h3 className={`${judul} mb-1 text-3xl font-bold text-stone-800`}>
              Pesanan Masuk
            </h3>
            <p className="mb-6 text-sm text-stone-500">
              Ubah status pesanan setelah diproses atau selesai.
            </p>

            {pesanan.length === 0 ? (
              <div className="rounded-3xl border border-dashed border-rose-200 bg-white/70 px-6 py-16 text-center text-sm text-stone-500">
                Belum ada pesanan masuk.
              </div>
            ) : (
              <div className="space-y-4">
                {pesanan.map((o) => (
                  <div
                    key={o.id}
                    className="rounded-2xl border border-rose-100 bg-white p-5 shadow-sm"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <h4 className={`${judul} text-lg font-bold`}>
                          {o.nama_produk || "Produk dihapus"}{" "}
                          <span className="text-sm font-normal text-stone-500">
                            x{o.jumlah}
                          </span>
                        </h4>
                        <p className="text-sm font-bold text-pink-600">
                          {rupiah(o.total)}
                        </p>
                      </div>
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-semibold ${
                          warnaStatus[o.status] || warnaStatus.Baru
                        }`}
                      >
                        {o.status}
                      </span>
                    </div>

                    <div className="mt-3 grid gap-1 text-sm text-stone-600 sm:grid-cols-2">
                      <p>
                        <span className="font-semibold">Pelanggan:</span>{" "}
                        {o.nama_pelanggan}
                      </p>
                      <p>
                        <span className="font-semibold">WhatsApp:</span>{" "}
                        <a
                          className="text-emerald-600 underline"
                          href={`https://wa.me/${String(o.no_wa).replace(
                            /^0/,
                            "62",
                          )}`}
                          target="_blank"
                          rel="noreferrer"
                        >
                          {o.no_wa}
                        </a>
                      </p>
                      <p>
                        <span className="font-semibold">Tanggal:</span>{" "}
                        {formatTanggal(o.tanggal_ambil)}
                      </p>
                      <p>
                        <span className="font-semibold">Alamat:</span>{" "}
                        {o.alamat || "-"}
                      </p>
                      <p className="sm:col-span-2">
                        <span className="font-semibold">Catatan:</span>{" "}
                        {o.catatan || "-"}
                      </p>
                    </div>

                    <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-rose-50 pt-4">
                      <select
                        value={o.status}
                        onChange={(e) => ubahStatus(o.id, e.target.value)}
                        className="rounded-xl border border-rose-200 bg-white px-3 py-2 text-sm"
                      >
                        {daftarStatus.map((s) => (
                          <option key={s}>{s}</option>
                        ))}
                      </select>
                      <button
                        onClick={() => hapusPesanan(o.id)}
                        className="rounded-xl border border-rose-200 px-4 py-2 text-sm font-semibold text-red-500 hover:bg-red-50"
                      >
                        Hapus
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        )}

        {/* ================= TAB KATALOG ================= */}
        {(!isAdmin || tab === "katalog") && (
          <>
            {/* Banner Utama (Hero) */}
            <section className="relative mb-8 overflow-hidden rounded-3xl border border-rose-100 bg-gradient-to-br from-rose-100/90 via-[#FFF6F2] to-amber-50 p-8 shadow-sm sm:p-12">
              <div className="pointer-events-none absolute -right-12 -top-12 h-56 w-56 rounded-full bg-pink-200/40 blur-3xl" />
              <div className="pointer-events-none absolute -bottom-16 left-1/3 h-48 w-48 rounded-full bg-amber-200/30 blur-3xl" />

              <div className="relative grid items-center gap-10 md:grid-cols-2">
                <div className="max-w-xl">
                  <span className="mb-4 inline-flex items-center rounded-full border border-rose-200 bg-white/80 px-3.5 py-1 text-xs font-medium text-rose-600">
                    Tersedia Bunga Asli &amp; Artifisial
                  </span>
                  <h2
                    className={`${judul} mb-3 text-4xl font-bold leading-tight tracking-tight text-stone-800 sm:text-5xl`}
                  >
                    Keindahan Bunga Segar untuk{" "}
                    <span className="italic text-pink-600">
                      Setiap Momen Istimewa
                    </span>
                  </h2>
                  <p className="mb-6 text-sm leading-relaxed text-stone-600 sm:text-base">
                    Pilih rangkaian bunga favoritmu, tentukan tanggal
                    pengambilan atau pengiriman, dan pesan dengan mudah.
                  </p>
                  {isAdmin ? (
                    <button
                      onClick={bukaTambah}
                      className="rounded-full bg-pink-500 px-6 py-3 text-sm font-semibold text-white shadow-md shadow-pink-200 transition hover:bg-pink-600 active:scale-95"
                    >
                      Tambah Koleksi Baru
                    </button>
                  ) : (
                    <a
                      href="#katalog"
                      className="inline-block rounded-full bg-pink-500 px-6 py-3 text-sm font-semibold text-white shadow-md shadow-pink-200 transition hover:bg-pink-600 active:scale-95"
                    >
                      Lihat Katalog
                    </a>
                  )}

                  <div className="mt-8 flex flex-wrap gap-8">
                    <div>
                      <p
                        className={`${judul} text-3xl font-bold text-pink-600`}
                      >
                        {produk.length}
                      </p>
                      <p className="text-xs text-stone-500">Jenis Bunga</p>
                    </div>
                    <div>
                      <p
                        className={`${judul} text-3xl font-bold text-pink-600`}
                      >
                        {daftarKategori.length - 1}
                      </p>
                      <p className="text-xs text-stone-500">Kategori</p>
                    </div>
                    <div>
                      <p
                        className={`${judul} text-3xl font-bold text-pink-600`}
                      >
                        {totalStok}
                      </p>
                      <p className="text-xs text-stone-500">Total Stok</p>
                    </div>
                  </div>
                </div>

                <div className="relative mx-auto w-full max-w-sm md:max-w-none">
                  <div className="absolute -inset-3 rotate-3 rounded-[2.5rem] bg-pink-200/50" />
                  <img
                    src="/hero.jpg"
                    alt="Buket bunga segar"
                    className="relative h-96 w-full rounded-[2.2rem] border-4 border-white object-cover shadow-xl shadow-rose-200/60 md:h-[26rem]"
                  />
                </div>
              </div>
            </section>

            {/* Keunggulan */}
            <section className="mb-12 grid grid-cols-1 gap-4 sm:grid-cols-3">
              {keunggulan.map(({ Ikon, judul: j, teks }) => (
                <div
                  key={j}
                  className="flex items-start gap-4 rounded-2xl border border-rose-100 bg-white/80 p-5 shadow-sm"
                >
                  <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-rose-50 text-pink-600">
                    <Ikon />
                  </span>
                  <div>
                    <h3
                      className={`${judul} text-base font-bold text-stone-800`}
                    >
                      {j}
                    </h3>
                    <p className="mt-0.5 text-xs leading-relaxed text-stone-500">
                      {teks}
                    </p>
                  </div>
                </div>
              ))}
            </section>

            {/* Judul + Pencarian */}
            <div
              id="katalog"
              className="mb-5 flex scroll-mt-24 flex-col gap-4 sm:flex-row sm:items-end sm:justify-between"
            >
              <div>
                <h3 className={`${judul} text-3xl font-bold text-stone-800`}>
                  Katalog Bunga
                </h3>
                <p className="text-sm text-stone-500">
                  {isAdmin
                    ? "Edit atau hapus data bunga langsung dari kartu."
                    : "Pilih bunga favoritmu lalu klik Lihat Detail & Pesan."}
                </p>
              </div>
              <input
                className="w-full rounded-full border border-rose-200 bg-white px-5 py-2.5 text-sm outline-none focus:border-pink-400 focus:ring-2 focus:ring-pink-200/70 sm:w-72"
                placeholder="Cari bunga..."
                value={cari}
                onChange={(e) => setCari(e.target.value)}
              />
            </div>

            {/* Filter */}
            <div className="mb-8 space-y-3">
              <div className="flex flex-wrap items-center gap-2">
                <span className="mr-1 text-xs font-semibold uppercase tracking-wide text-stone-500">
                  Jenis
                </span>
                {["Semua", ...daftarJenis].map((j) => (
                  <button
                    key={j}
                    onClick={() => setJenisAktif(j)}
                    className={kelasChip(jenisAktif === j)}
                  >
                    {j}
                  </button>
                ))}
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="mr-1 text-xs font-semibold uppercase tracking-wide text-stone-500">
                  Kategori
                </span>
                {daftarKategori.map((k) => (
                  <button
                    key={k}
                    onClick={() => setKategoriAktif(k)}
                    className={kelasChip(kategoriAktif === k)}
                  >
                    {k}
                  </button>
                ))}
              </div>
            </div>

            {/* Grid Kartu Produk */}
            {tampil.length === 0 ? (
              <div className="rounded-3xl border border-dashed border-rose-200 bg-white/70 px-6 py-16 text-center">
                <h4
                  className={`${judul} mb-1 text-xl font-semibold text-stone-700`}
                >
                  {produk.length === 0
                    ? "Belum ada bunga di katalog"
                    : "Bunga tidak ditemukan"}
                </h4>
                <p className="text-sm text-stone-500">
                  {produk.length === 0
                    ? isAdmin
                      ? "Klik Tambah Bunga untuk memulai."
                      : "Silakan kembali lagi nanti."
                    : "Coba kata kunci, jenis, atau kategori lain."}
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {tampil.map((p) => {
                  const jenis = p.jenis || "Asli";
                  const habis = Number(p.stok) <= 0;
                  return (
                    <article
                      key={p.id}
                      className="group flex flex-col overflow-hidden rounded-3xl border border-rose-100/90 bg-white/95 shadow-sm shadow-rose-100/50 transition-all duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-rose-200/40"
                    >
                      <div
                        className={`relative h-56 w-full overflow-hidden bg-gradient-to-br from-rose-50 via-[#FFF5F2] to-amber-50 ${
                          !isAdmin ? "cursor-pointer" : ""
                        }`}
                        onClick={() => !isAdmin && bukaDetail(p)}
                      >
                        {p.gambar ? (
                          <img
                            src={p.gambar}
                            alt={p.nama}
                            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                          />
                        ) : (
                          <div className="flex h-full w-full items-center justify-center text-sm text-stone-400">
                            Foto belum tersedia
                          </div>
                        )}

                        <span className="absolute left-3.5 top-3.5 rounded-full border border-white/70 bg-white/90 px-3 py-1 text-xs font-medium text-rose-600 backdrop-blur-xs">
                          {p.kategori || "Umum"}
                        </span>

                        <span
                          className={`absolute right-3.5 top-3.5 rounded-full px-3 py-1 text-xs font-semibold ${
                            !habis
                              ? "bg-emerald-50/95 text-emerald-700"
                              : "bg-red-50/95 text-red-600"
                          }`}
                        >
                          {!habis ? `Stok: ${p.stok}` : "Stok habis"}
                        </span>

                        <span
                          className={`absolute bottom-3.5 left-3.5 rounded-full border px-3 py-1 text-xs font-semibold backdrop-blur-xs ${warnaJenis[jenis]}`}
                        >
                          Bunga {jenis}
                        </span>
                      </div>

                      <div className="flex flex-1 flex-col justify-between p-5">
                        <div>
                          <h4
                            className={`${judul} mb-1 text-xl font-bold text-stone-800 line-clamp-1`}
                          >
                            {p.nama}
                          </h4>
                          <p className="text-lg font-bold text-pink-600">
                            {rupiah(p.harga)}
                          </p>
                          <div className="mt-3">
                            <p className="text-[11px] font-semibold uppercase tracking-wide text-stone-400">
                              Isi Buket
                            </p>
                            <p className="mt-0.5 text-sm leading-relaxed text-stone-600 line-clamp-3">
                              {p.deskripsi || "Belum ada deskripsi isi buket."}
                            </p>
                          </div>
                        </div>

                        <div className="mt-4 border-t border-rose-50 pt-4">
                          {isAdmin ? (
                            <div className="flex items-center gap-2.5">
                              <button
                                onClick={() => edit(p)}
                                className="flex-1 rounded-xl bg-rose-50 px-3.5 py-2 text-sm font-semibold text-rose-700 transition hover:bg-rose-100 active:scale-95"
                              >
                                Edit
                              </button>
                              <button
                                onClick={() => hapus(p.id)}
                                className="flex-1 rounded-xl border border-rose-200/80 bg-white px-3.5 py-2 text-sm font-semibold text-red-500 transition hover:border-red-200 hover:bg-red-50 active:scale-95"
                              >
                                Hapus
                              </button>
                            </div>
                          ) : (
                            <button
                              onClick={() => bukaDetail(p)}
                              disabled={habis}
                              className="w-full rounded-xl bg-gradient-to-r from-pink-500 to-rose-400 py-2.5 text-sm font-semibold text-white shadow-md shadow-rose-200 transition hover:from-pink-600 hover:to-rose-500 active:scale-95 disabled:cursor-not-allowed disabled:opacity-50"
                            >
                              {habis ? "Stok Habis" : "Lihat Detail & Pesan"}
                            </button>
                          )}
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </>
        )}
      </main>

      {/* Footer */}
      <footer className="relative mt-16 overflow-hidden bg-gradient-to-br from-pink-500 via-rose-400 to-orange-300 text-white">
        <div className="pointer-events-none absolute -left-16 -top-16 h-56 w-56 rounded-full bg-white/15 blur-2xl" />
        <div className="pointer-events-none absolute -bottom-24 right-10 h-64 w-64 rounded-full bg-yellow-200/25 blur-3xl" />

        <div className="relative mx-auto max-w-6xl px-6 py-12">
          <div className="grid gap-8 sm:grid-cols-3">
            {/* Tentang */}
            <div>
              <div className="mb-3 flex items-center gap-3">
                <div className="h-11 w-11 shrink-0 overflow-hidden rounded-full border-2 border-white/80 shadow-md">
                  <img
                    src="/logo.jpg"
                    alt="Logo Mel’s Blooms"
                    className="h-full w-full scale-[1.35] object-cover"
                  />
                </div>
                <h5 className={`${judul} text-2xl font-bold`}>Mel’s Blooms</h5>
              </div>
              <p className="text-sm leading-relaxed text-white/90">
                Menghadirkan keindahan bunga segar maupun artifisial untuk
                setiap momen istimewa dalam hidupmu.
              </p>
              <div className="mt-4 flex flex-wrap gap-2">
                {["Bunga Asli", "Artifisial", "Custom Buket"].map((t) => (
                  <span
                    key={t}
                    className="rounded-full bg-white/20 px-3 py-1 text-xs font-semibold backdrop-blur-sm"
                  >
                    {t}
                  </span>
                ))}
              </div>
            </div>

            {/* Jam buka */}
            <div className="rounded-2xl bg-white/15 p-5 backdrop-blur-sm">
              <h5 className={`${judul} mb-3 text-lg font-bold`}>Jam Buka</h5>
              <div className="space-y-1.5 text-sm">
                <p className="flex justify-between gap-4">
                  <span className="text-white/80">Senin - Sabtu</span>
                  <span className="font-semibold">08.00 - 20.00</span>
                </p>
                <p className="flex justify-between gap-4">
                  <span className="text-white/80">Minggu</span>
                  <span className="font-semibold">09.00 - 17.00</span>
                </p>
              </div>
            </div>

            {/* Kontak */}
            <div className="rounded-2xl bg-white/15 p-5 backdrop-blur-sm">
              <h5 className={`${judul} mb-3 text-lg font-bold`}>
                Hubungi Kami
              </h5>
              <p className="text-sm text-white/90">Jakarta, Indonesia</p>
              <p className="mb-4 text-sm text-white/90">
                WhatsApp: +{NOMOR_WA}
              </p>
              <a
                href={`https://wa.me/${NOMOR_WA}`}
                target="_blank"
                rel="noreferrer"
                className="inline-block rounded-full bg-white px-5 py-2 text-sm font-bold text-pink-600 shadow-md transition hover:bg-pink-50 active:scale-95"
              >
                Chat WhatsApp
              </a>
            </div>
          </div>
        </div>

        <p className="relative border-t border-white/25 bg-white/10 py-4 text-center text-xs text-white/90">
          © 2026 Mel’s Blooms. Dibuat dengan cinta untuk setiap momen istimewa.
        </p>
      </footer>

      {/* ================= MODAL LOGIN ADMIN ================= */}
      {modalLogin && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-stone-900/40 p-4 backdrop-blur-xs"
          onClick={() => setModalLogin(false)}
        >
          <form
            onSubmit={login}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-sm space-y-4 rounded-3xl border border-rose-100 bg-[#FFFDFB] p-6 shadow-2xl"
          >
            <h3 className={`${judul} text-2xl font-bold text-stone-800`}>
              Login Admin
            </h3>
            <div>
              <label className={labelKelas}>Email</label>
              <input
                type="email"
                required
                className={inputKelas}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
            <div>
              <label className={labelKelas}>Password</label>
              <input
                type="password"
                required
                className={inputKelas}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>
            {errLogin && (
              <p className="rounded-xl bg-red-50 px-3 py-2 text-xs text-red-700">
                {errLogin}
              </p>
            )}
            <div className="flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setModalLogin(false)}
                className="rounded-xl border border-stone-200 bg-stone-50 px-5 py-2.5 text-sm font-semibold text-stone-600"
              >
                Batal
              </button>
              <button
                type="submit"
                disabled={loadingLogin}
                className="rounded-xl bg-gradient-to-r from-pink-500 to-rose-400 px-6 py-2.5 text-sm font-semibold text-white disabled:opacity-60"
              >
                {loadingLogin ? "Masuk..." : "Masuk"}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* ================= MODAL DETAIL & PESAN (PELANGGAN) ================= */}
      {detail && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-stone-900/40 p-4 backdrop-blur-xs"
          onClick={tutupDetail}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="max-h-[94vh] w-full max-w-3xl overflow-y-auto rounded-3xl border border-rose-100 bg-[#FFFDFB] shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-rose-100 bg-gradient-to-r from-rose-50 to-amber-50/70 px-6 py-4">
              <h3 className={`${judul} text-xl font-bold text-stone-800`}>
                {sukses ? "Pesanan Terkirim" : "Detail & Pemesanan"}
              </h3>
              <button
                type="button"
                onClick={tutupDetail}
                className="flex h-8 w-8 items-center justify-center rounded-full text-stone-500 hover:bg-rose-100 hover:text-rose-700"
                aria-label="Tutup"
              >
                ✕
              </button>
            </div>

            {sukses ? (
              <div className="space-y-4 p-6 text-center sm:p-10">
                <h4 className={`${judul} text-2xl font-bold text-stone-800`}>
                  Terima kasih, {sukses.nama_pelanggan}!
                </h4>
                <p className="text-sm text-stone-600">
                  Pesananmu sudah kami terima. Tekan tombol di bawah untuk
                  konfirmasi lewat WhatsApp supaya lebih cepat diproses.
                </p>
                <div className="mx-auto max-w-sm rounded-2xl border border-rose-100 bg-white p-4 text-left text-sm text-stone-600">
                  <p>
                    <span className="font-semibold">Bunga:</span>{" "}
                    {sukses.nama_produk} x{sukses.jumlah}
                  </p>
                  <p>
                    <span className="font-semibold">Total:</span>{" "}
                    {rupiah(sukses.total)}
                  </p>
                  <p>
                    <span className="font-semibold">Tanggal:</span>{" "}
                    {formatTanggal(sukses.tanggal_ambil)}
                  </p>
                </div>
                <div className="flex flex-col justify-center gap-3 sm:flex-row">
                  <a
                    href={linkWA(sukses)}
                    target="_blank"
                    rel="noreferrer"
                    className="rounded-xl bg-emerald-500 px-6 py-3 text-sm font-semibold text-white hover:bg-emerald-600"
                  >
                    Konfirmasi via WhatsApp
                  </a>
                  <button
                    onClick={tutupDetail}
                    className="rounded-xl border border-stone-200 bg-stone-50 px-6 py-3 text-sm font-semibold text-stone-600"
                  >
                    Tutup
                  </button>
                </div>
              </div>
            ) : (
              <div className="grid gap-6 p-6 md:grid-cols-2">
                {/* Detail produk */}
                <div>
                  <div className="relative h-64 overflow-hidden rounded-2xl bg-rose-50 md:h-72">
                    {detail.gambar ? (
                      <img
                        src={detail.gambar}
                        alt={detail.nama}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <div className="flex h-full items-center justify-center text-sm text-stone-400">
                        Foto belum tersedia
                      </div>
                    )}
                    <span
                      className={`absolute bottom-3 left-3 rounded-full border px-3 py-1 text-xs font-semibold ${
                        warnaJenis[detail.jenis || "Asli"]
                      }`}
                    >
                      Bunga {detail.jenis || "Asli"}
                    </span>
                  </div>
                  <h4 className={`${judul} mt-4 text-2xl font-bold`}>
                    {detail.nama}
                  </h4>
                  <p className="text-xl font-bold text-pink-600">
                    {rupiah(detail.harga)}
                  </p>
                  <p className="mt-1 text-xs text-stone-500">
                    Kategori: {detail.kategori || "Umum"} · Stok: {detail.stok}
                  </p>
                  <p className="mt-3 text-[11px] font-semibold uppercase tracking-wide text-stone-400">
                    Isi Buket
                  </p>
                  <p className="text-sm leading-relaxed text-stone-600">
                    {detail.deskripsi || "Belum ada deskripsi isi buket."}
                  </p>
                </div>

                {/* Form pesan */}
                <form onSubmit={kirimPesanan} className="space-y-3">
                  <div>
                    <label className={labelKelas}>Nama Lengkap</label>
                    <input
                      required
                      className={inputKelas}
                      value={formPesan.nama}
                      onChange={(e) =>
                        setFormPesan({ ...formPesan, nama: e.target.value })
                      }
                    />
                  </div>
                  <div>
                    <label className={labelKelas}>No. WhatsApp</label>
                    <input
                      required
                      type="tel"
                      placeholder="08123456789"
                      className={inputKelas}
                      value={formPesan.wa}
                      onChange={(e) =>
                        setFormPesan({ ...formPesan, wa: e.target.value })
                      }
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className={labelKelas}>Tanggal</label>
                      <input
                        required
                        type="date"
                        min={hariIni()}
                        className={inputKelas}
                        value={formPesan.tanggal}
                        onChange={(e) =>
                          setFormPesan({
                            ...formPesan,
                            tanggal: e.target.value,
                          })
                        }
                      />
                    </div>
                    <div>
                      <label className={labelKelas}>Jumlah</label>
                      <input
                        required
                        type="number"
                        min={1}
                        max={detail.stok}
                        className={inputKelas}
                        value={formPesan.jumlah}
                        onChange={(e) =>
                          setFormPesan({
                            ...formPesan,
                            jumlah: e.target.value,
                          })
                        }
                      />
                    </div>
                  </div>
                  <div>
                    <label className={labelKelas}>Alamat Pengiriman</label>
                    <textarea
                      rows={2}
                      placeholder="Kosongkan jika diambil di toko"
                      className={`${inputKelas} resize-none`}
                      value={formPesan.alamat}
                      onChange={(e) =>
                        setFormPesan({ ...formPesan, alamat: e.target.value })
                      }
                    />
                  </div>
                  <div>
                    <label className={labelKelas}>Catatan / Kartu Ucapan</label>
                    <textarea
                      rows={2}
                      className={`${inputKelas} resize-none`}
                      value={formPesan.catatan}
                      onChange={(e) =>
                        setFormPesan({ ...formPesan, catatan: e.target.value })
                      }
                    />
                  </div>

                  <p className="text-sm font-semibold text-stone-700">
                    Total:{" "}
                    <span className="text-pink-600">
                      {rupiah(
                        Number(formPesan.jumlah || 0) * Number(detail.harga),
                      )}
                    </span>
                  </p>

                  {errPesan && (
                    <p className="rounded-xl bg-red-50 px-3 py-2 text-xs text-red-700">
                      {errPesan}
                    </p>
                  )}

                  <button
                    type="submit"
                    disabled={mengirim}
                    className="w-full rounded-xl bg-gradient-to-r from-pink-500 to-rose-400 py-3 text-sm font-semibold text-white shadow-md shadow-rose-200 transition hover:from-pink-600 hover:to-rose-500 active:scale-95 disabled:opacity-60"
                  >
                    {mengirim ? "Mengirim..." : "Kirim Pesanan"}
                  </button>
                </form>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ================= MODAL FORM BUNGA (ADMIN) ================= */}
      {isAdmin && tampilModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-stone-900/40 p-4 backdrop-blur-xs"
          onClick={tutupModal}
        >
          <div
            className="max-h-[92vh] w-full max-w-md overflow-y-auto rounded-3xl border border-rose-100 bg-[#FFFDFB] shadow-2xl shadow-rose-950/15"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-rose-100 bg-gradient-to-r from-rose-50 to-amber-50/70 px-6 py-4">
              <h3 className={`${judul} text-xl font-bold text-stone-800`}>
                {editId ? "Edit Data Bunga" : "Tambah Bunga Baru"}
              </h3>
              <button
                type="button"
                onClick={tutupModal}
                className="flex h-8 w-8 items-center justify-center rounded-full text-stone-500 transition hover:bg-rose-100 hover:text-rose-700"
                aria-label="Tutup"
              >
                ✕
              </button>
            </div>

            <form onSubmit={simpan} className="space-y-4 p-6">
              <div>
                <label className={labelKelas}>Foto Bunga</label>
                <label className="flex h-40 cursor-pointer items-center justify-center overflow-hidden rounded-xl border-2 border-dashed border-rose-200 bg-rose-50/50 transition hover:bg-rose-50">
                  {preview ? (
                    <img
                      src={preview}
                      alt="Pratinjau"
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <span className="text-center text-sm text-stone-500">
                      Klik untuk pilih foto
                      <br />
                      <span className="text-xs">JPG/PNG, maks. 2 MB</span>
                    </span>
                  )}
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={pilihFoto}
                  />
                </label>
                {preview && (
                  <p className="mt-1 text-xs text-stone-500">
                    Klik foto untuk menggantinya.
                  </p>
                )}
              </div>

              <div>
                <label className={labelKelas}>Nama Bunga</label>
                <input
                  className={inputKelas}
                  placeholder="Contoh: Mawar Pink Pastel"
                  required
                  value={form.nama}
                  onChange={(e) => setForm({ ...form, nama: e.target.value })}
                />
              </div>

              <div>
                <label className={labelKelas}>Jenis Bunga</label>
                <div className="grid grid-cols-3 gap-2">
                  {daftarJenis.map((j) => (
                    <button
                      type="button"
                      key={j}
                      onClick={() => setForm({ ...form, jenis: j })}
                      className={`rounded-xl border px-3 py-2.5 text-sm font-semibold transition ${
                        form.jenis === j
                          ? "border-pink-500 bg-pink-500 text-white shadow-md shadow-pink-200"
                          : "border-rose-200 bg-white text-stone-600 hover:bg-rose-50"
                      }`}
                    >
                      {j}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className={labelKelas}>Kategori</label>
                <input
                  className={inputKelas}
                  placeholder="Contoh: Buket, Bunga Potong, Meja"
                  value={form.kategori}
                  onChange={(e) =>
                    setForm({ ...form, kategori: e.target.value })
                  }
                />
              </div>

              <div>
                <label className={labelKelas}>Isi Buket / Deskripsi</label>
                <textarea
                  rows={3}
                  className={`${inputKelas} resize-none`}
                  placeholder="Contoh: 5 lily pink, 6 mawar pink, baby breath, daun eucalyptus"
                  value={form.deskripsi}
                  onChange={(e) =>
                    setForm({ ...form, deskripsi: e.target.value })
                  }
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className={labelKelas}>Harga (Rp)</label>
                  <input
                    className={inputKelas}
                    type="number"
                    placeholder="150000"
                    required
                    value={form.harga}
                    onChange={(e) =>
                      setForm({ ...form, harga: e.target.value })
                    }
                  />
                </div>
                <div>
                  <label className={labelKelas}>Stok</label>
                  <input
                    className={inputKelas}
                    type="number"
                    placeholder="10"
                    value={form.stok}
                    onChange={(e) => setForm({ ...form, stok: e.target.value })}
                  />
                </div>
              </div>

              {error && (
                <p className="rounded-xl bg-red-50 px-3 py-2 text-xs text-red-700">
                  {error}
                </p>
              )}

              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={tutupModal}
                  className="rounded-xl border border-stone-200 bg-stone-50 px-5 py-2.5 text-sm font-semibold text-stone-600 transition hover:bg-stone-100"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={menyimpan}
                  className="rounded-xl bg-gradient-to-r from-pink-500 to-rose-400 px-6 py-2.5 text-sm font-semibold text-white shadow-md shadow-rose-200 transition hover:from-pink-600 hover:to-rose-500 active:scale-95 disabled:opacity-60"
                >
                  {menyimpan
                    ? "Menyimpan..."
                    : editId
                      ? "Simpan Perubahan"
                      : "Tambah Bunga"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
