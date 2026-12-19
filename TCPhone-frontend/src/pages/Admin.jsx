import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../services/api';

const INITIAL_PRODUCTS = [
  {
    id: 1,
    merk: 'Samsung',
    tipe: 'Galaxy S24 Ultra',
    warna: 'Abu-abu',
    harga: 19999000,
    stok: 12,
    gambar: '/images/galaxy-s24-ultra.jpg',
  },
  {
    id: 2,
    merk: 'Apple',
    tipe: 'iPhone 15 Pro',
    warna: 'Biru',
    harga: 20999000,
    stok: 4,
    gambar: '/images/iphone-15-pro.jpg',
  },
  {
    id: 3,
    merk: 'Xiaomi',
    tipe: 'Xiaomi 14',
    warna: 'Hitam',
    harga: 11999000,
    stok: 15,
    gambar: '/images/xiaomi-14.jpg',
  },
  {
    id: 4,
    merk: 'Oppo',
    tipe: 'Reno 11 Pro',
    warna: 'Silver',
    harga: 8999000,
    stok: 3,
    gambar: '/images/oppo-reno-11-pro.jpg',
  },
];

const ORDER_STATUSES = ['pending', 'paid', 'Diproses', 'Dikirim', 'Selesai', 'Dibatalkan'];

const EMPTY_FORM = {
  merk: '',
  tipe: '',
  warna: '',
  harga: '',
  stok: 10,
  gambar: '',
};

function ProductImage({ src, alt, iconClassName, imgClassName }) {
  const [failedSrc, setFailedSrc] = useState(null);

  if (!src || failedSrc === src) {
    return (
      <span className={`material-symbols-outlined ${iconClassName}`}>
        smartphone
      </span>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      loading="lazy"
      onError={() => setFailedSrc(src)}
      className={imgClassName}
    />
  );
}

export default function Admin() {
  let user = null;
  try {
    user = JSON.parse(localStorage.getItem('tcphone_user') || 'null');
  } catch {
    user = null;
  }
  const isAdmin = user && user.role === 'admin';

  const [tab, setTab] = useState('products');
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [updatingOrderId, setUpdatingOrderId] = useState(null);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [isOffline, setIsOffline] = useState(false);
  const [fetchError, setFetchError] = useState('');
  const [actionNotice, setActionNotice] = useState(null);

  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [formError, setFormError] = useState('');
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState(null);

  const loadProducts = useCallback(async () => {
    setLoading(true);
    setFetchError('');
    try {
      const res = await api.getProducts();
      const list = Array.isArray(res) ? res : res.data || [];
      setProducts(list);
      setIsOffline(false);
    } catch (err) {
      setIsOffline(true);
      setProducts((prev) => (prev.length ? prev : INITIAL_PRODUCTS));
      setFetchError(
        `Tidak dapat terhubung ke backend (${err.message || 'server tidak merespons'}). Data yang tampil adalah data sementara.`
      );
    } finally {
      setLoading(false);
    }
  }, []);

  const loadOrders = useCallback(async () => {
    try {
      const res = await api.getAdminTransactions();
      const list = Array.isArray(res) ? res : res.data || [];
      setOrders(list);
    } catch (err) {
      setActionNotice({
        type: 'error',
        text: `Gagal memuat pesanan (${err.message || 'server tidak merespons'}).`,
      });
    }
  }, []);

  useEffect(() => {
    if (!isAdmin) return;
    loadProducts();
    loadOrders();
  }, [isAdmin, loadProducts, loadOrders]);

  const lowStockCount = products.filter((p) => Number(p.stok) <= 5).length;
  const totalRevenue = orders
    .filter((o) => !['pending', 'Dibatalkan'].includes(o.status))
    .reduce((s, o) => s + Number(o.total_harga || 0), 0);

  const keyword = search.toLowerCase();
  const filteredProducts = products.filter(
    (p) =>
      (p.tipe || '').toLowerCase().includes(keyword) ||
      (p.merk || '').toLowerCase().includes(keyword) ||
      (p.warna || '').toLowerCase().includes(keyword)
  );

  const openAdd = () => {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setFormError('');
    setShowModal(true);
  };

  const openEdit = (p) => {
    setEditingId(p.id);
    setForm({
      merk: p.merk || '',
      tipe: p.tipe || '',
      warna: p.warna || '',
      harga: p.harga ?? '',
      stok: p.stok ?? 0,
      gambar: p.gambar || '',
    });
    setFormError('');
    setShowModal(true);
  };

  const closeModal = () => {
    if (saving) return;
    setShowModal(false);
    setFormError('');
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setFormError('');
    setActionNotice(null);

    const payload = {
      merk: form.merk.trim(),
      tipe: form.tipe.trim(),
      warna: form.warna.trim(),
      harga: Number(form.harga || 0),
      stok: Number(form.stok || 0),
      gambar: form.gambar.trim(),
    };

    if (!payload.merk || !payload.tipe || !payload.warna) {
      setFormError('Merk, tipe, dan warna wajib diisi.');
      return;
    }

    setSaving(true);
    try {
      if (editingId !== null) {
        const res = await api.updateProduct(editingId, payload);
        const updated = res?.data && typeof res.data === 'object' ? res.data : null;
        setProducts((prev) =>
          prev.map((p) =>
            p.id === editingId ? { ...p, ...payload, ...(updated || {}), id: editingId } : p
          )
        );
        setActionNotice({ type: 'success', text: `Produk "${payload.tipe}" berhasil diperbarui.` });
      } else {
        const res = await api.createProduct(payload);
        const created = res?.data && typeof res.data === 'object' ? res.data : res;
        const newId = created?.id ?? res?.id;

        if (newId !== undefined && newId !== null) {
          const merged = {
            ...payload,
            ...(created && typeof created === 'object' && created.tipe ? created : {}),
            id: newId,
          };
          setProducts((prev) => [...prev, merged]);
        } else {
          await loadProducts();
        }
        setActionNotice({ type: 'success', text: `Produk "${payload.tipe}" berhasil ditambahkan.` });
      }
      setShowModal(false);
    } catch (err) {
      setFormError(
        `Gagal menyimpan produk ke backend (${err.message || 'server tidak merespons'}). Pastikan server backend aktif lalu coba lagi.`
      );
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id, label) => {
    if (!confirm(`Yakin ingin menghapus produk "${label}"?`)) return;
    setActionNotice(null);
    setDeletingId(id);
    try {
      await api.deleteProduct(id);
      setProducts((prev) => prev.filter((p) => p.id !== id));
      setActionNotice({ type: 'success', text: `Produk "${label}" berhasil dihapus.` });
    } catch (err) {
      setActionNotice({
        type: 'error',
        text: `Gagal menghapus produk "${label}" (${err.message || 'server tidak merespons'}).`,
      });
    } finally {
      setDeletingId(null);
    }
  };

  const handleStatusChange = async (orderId, newStatus) => {
    setActionNotice(null);
    setUpdatingOrderId(orderId);
    try {
      await api.updateTransactionStatus(orderId, newStatus);
      setOrders((prev) =>
        prev.map((o) => (o.id === orderId ? { ...o, status: newStatus } : o))
      );
      loadProducts();
      setActionNotice({ type: 'success', text: `Status pesanan berhasil diubah ke "${newStatus}".` });
    } catch (err) {
      setActionNotice({
        type: 'error',
        text: `Gagal mengubah status pesanan (${err.message || 'server tidak merespons'}).`,
      });
    } finally {
      setUpdatingOrderId(null);
    }
  };

  if (!isAdmin) {
    return (
      <main className="flex-1 max-w-md w-full mx-auto px-4 py-16 text-center">
        <div className="bg-white rounded-2xl border border-light-border p-8 shadow-xs">
          <span className="material-symbols-outlined text-5xl text-rose-500">lock</span>
          <h1 className="text-xl font-extrabold text-slate-900 mt-3">Akses Khusus Admin</h1>
          <p className="text-sm text-slate-500 mt-2">
            Silakan login menggunakan akun <strong>Admin</strong> terlebih dahulu untuk mengakses halaman ini.
          </p>
          <Link
            to="/profil"
            className="inline-block mt-5 px-5 py-2.5 rounded-xl bg-light-primary text-white text-sm font-bold hover:bg-light-primary-hover transition"
          >
            Login Sekarang
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* BANNER STATUS BACKEND */}
      {isOffline && fetchError && (
        <div className="rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-amber-800">
          <div className="flex items-start gap-2.5 text-xs sm:text-sm">
            <span className="material-symbols-outlined text-[20px] shrink-0 text-amber-600">
              warning
            </span>
            <p>{fetchError}</p>
          </div>
          <button
            type="button"
            onClick={loadProducts}
            disabled={loading}
            className="inline-flex items-center justify-center gap-1.5 px-3.5 py-1.5 rounded-xl border border-amber-300 bg-white text-xs font-bold text-amber-800 hover:bg-amber-100 transition shrink-0 disabled:opacity-50"
          >
            <span className="material-symbols-outlined text-[16px]">refresh</span>
            Coba Lagi
          </button>
        </div>
      )}

      {/* NOTIFIKASI AKSI (TAMBAH / EDIT / HAPUS / STATUS) */}
      {actionNotice && (
        <div
          className={`rounded-2xl border px-4 py-3 flex items-center justify-between gap-3 text-xs sm:text-sm font-semibold ${
            actionNotice.type === 'success'
              ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
              : 'border-rose-200 bg-rose-50 text-rose-700'
          }`}
        >
          <div className="flex items-center gap-2">
            <span className="material-symbols-outlined text-[18px] shrink-0">
              {actionNotice.type === 'success' ? 'check_circle' : 'error'}
            </span>
            <span>{actionNotice.text}</span>
          </div>
          <button
            type="button"
            onClick={() => setActionNotice(null)}
            aria-label="Tutup notifikasi"
            className="p-0.5 rounded-lg hover:bg-black/5 transition"
          >
            <span className="material-symbols-outlined text-[18px]">close</span>
          </button>
        </div>
      )}

      {/* STATISTIK RINGKAS */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-2xl border border-light-border p-5">
          <p className="text-xs font-semibold text-slate-500">Total Produk HP</p>
          <p className="text-2xl font-extrabold text-slate-900 mt-1">{products.length}</p>
        </div>
        <div className="bg-white rounded-2xl border border-light-border p-5">
          <p className="text-xs font-semibold text-slate-500">Stok Menipis (&le; 5)</p>
          <p className="text-2xl font-extrabold text-rose-600 mt-1">{lowStockCount}</p>
        </div>
        <div className="bg-white rounded-2xl border border-light-border p-5">
          <p className="text-xs font-semibold text-slate-500">Total Pesanan Masuk</p>
          <p className="text-2xl font-extrabold text-slate-900 mt-1">{orders.length}</p>
        </div>
        <div className="bg-white rounded-2xl border border-light-border p-5">
          <p className="text-xs font-semibold text-slate-500">Total Pendapatan</p>
          <p className="font-mono text-xl font-extrabold text-light-primary mt-1">
            Rp {totalRevenue.toLocaleString('id-ID')}
          </p>
        </div>
      </section>

      {/* TAB SWITCHER */}
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div className="inline-flex p-1 rounded-xl bg-white border border-light-border">
          <button
            type="button"
            onClick={() => setTab('products')}
            className={`px-5 py-2 rounded-lg text-sm font-bold transition ${
              tab === 'products' ? 'bg-light-primary text-white' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Kelola Produk &amp; Stok
          </button>
          <button
            type="button"
            onClick={() => setTab('orders')}
            className={`px-5 py-2 rounded-lg text-sm font-bold transition ${
              tab === 'orders' ? 'bg-light-primary text-white' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Kelola Pesanan Pelanggan
          </button>
        </div>

        <button
          type="button"
          onClick={openAdd}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-light-primary text-white text-sm font-bold hover:bg-light-primary-hover shadow-sm transition"
        >
          <span className="material-symbols-outlined text-[20px]">add</span>
          Tambah Produk Baru
        </button>
      </div>

      {/* PANEL 1: TABEL KELOLA PRODUK | PANEL 2: PESANAN PELANGGAN */}
      {tab === 'products' ? (
        <section className="bg-white rounded-2xl border border-light-border overflow-hidden">
          <div className="p-5 border-b border-light-border flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <h2 className="text-lg font-extrabold text-slate-900">Daftar Katalog Handphone</h2>
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari nama / merk / warna..."
              className="px-3.5 py-2 text-sm border border-light-border rounded-xl outline-none focus:border-light-primary"
            />
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-light-border text-xs font-bold uppercase text-slate-500">
                  <th className="py-3.5 px-5">Produk</th>
                  <th className="py-3.5 px-4">Merk &amp; Warna</th>
                  <th className="py-3.5 px-4">Harga</th>
                  <th className="py-3.5 px-4">Stok</th>
                  <th className="py-3.5 px-5 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {loading ? (
                  <tr>
                    <td colSpan={5} className="py-8 px-5 text-center text-slate-500">
                      Memuat daftar produk...
                    </td>
                  </tr>
                ) : filteredProducts.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="py-8 px-5 text-center text-slate-500">
                      {products.length === 0
                        ? 'Belum ada produk di katalog.'
                        : 'Tidak ada produk yang cocok dengan pencarian.'}
                    </td>
                  </tr>
                ) : (
                  filteredProducts.map((p) => (
                    <tr key={p.id} className="hover:bg-slate-50">
                      <td className="py-3.5 px-5">
                        <div className="flex items-center gap-3">
                          <div className="w-11 h-11 rounded-xl bg-slate-100 flex items-center justify-center shrink-0 overflow-hidden p-1">
                            <ProductImage
                              src={p.gambar}
                              alt={`${p.merk} ${p.tipe}`}
                              iconClassName="text-xl text-slate-400"
                              imgClassName="w-full h-full object-contain"
                            />
                          </div>
                          <span className="font-bold text-slate-900">{p.tipe}</span>
                        </div>
                      </td>
                      <td className="py-3.5 px-4 text-slate-600">
                        {p.merk} &bull; {p.warna}
                      </td>
                      <td className="py-3.5 px-4 font-mono font-semibold text-slate-900">
                        Rp {Number(p.harga || 0).toLocaleString('id-ID')}
                      </td>
                      <td className="py-3.5 px-4">
                        <span
                          className={`px-2.5 py-0.5 rounded-full text-xs font-bold ${
                            Number(p.stok) <= 5
                              ? 'bg-rose-50 text-rose-700'
                              : 'bg-emerald-50 text-emerald-700'
                          }`}
                        >
                          {p.stok}
                        </span>
                      </td>
                      <td className="py-3.5 px-5 text-right space-x-2 whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => openEdit(p)}
                          disabled={deletingId === p.id}
                          className="px-3 py-1.5 rounded-lg border border-light-border text-xs font-semibold hover:bg-slate-100 disabled:opacity-50"
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(p.id, p.tipe)}
                          disabled={deletingId === p.id}
                          className="px-3 py-1.5 rounded-lg bg-rose-50 text-rose-600 text-xs font-semibold hover:bg-rose-100 disabled:opacity-50"
                        >
                          {deletingId === p.id ? 'Menghapus...' : 'Hapus'}
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </section>
      ) : (
        <section className="bg-white rounded-2xl border border-light-border p-6 space-y-3">
          <h2 className="text-lg font-extrabold text-slate-900 mb-3">Pesanan Pelanggan</h2>
          {orders.length === 0 ? (
            <p className="text-sm text-slate-500">Belum ada pesanan masuk.</p>
          ) : (
            orders.map((o) => (
              <div
                key={o.id}
                className="p-4 rounded-xl border border-light-border flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div>
                  <span className="font-mono text-xs font-bold text-slate-500">
                    {o.invoice_code}
                  </span>
                  <p className="font-bold text-slate-900">
                    {o.pelanggan} &mdash; {(o.items || []).map((i) => `${i.product_name} x${i.qty}`).join(', ')}
                  </p>
                  <p className="text-xs text-slate-500 mt-0.5">
                    {o.created_at} &bull; {o.metode_pembayaran}
                  </p>
                </div>
                <div className="flex items-center gap-3 shrink-0">
                  <span className="font-mono text-sm font-bold text-slate-900">
                    Rp {Number(o.total_harga || 0).toLocaleString('id-ID')}
                  </span>
                  <select
                    value={o.status}
                    disabled={updatingOrderId === o.id}
                    onChange={(e) => handleStatusChange(o.id, e.target.value)}
                    className="px-3 py-1.5 rounded-lg border border-light-border bg-white text-xs font-semibold text-slate-800 outline-none focus:border-light-primary disabled:opacity-50"
                  >
                    {ORDER_STATUSES.map((st) => (
                      <option key={st} value={st}>
                        {st}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            ))
          )}
        </section>
      )}

      {/* MODAL TAMBAH / EDIT PRODUK */}
      {showModal && (
        <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4">
          <form
            onSubmit={handleSave}
            className="bg-white rounded-2xl border border-light-border p-6 w-full max-w-md max-h-[90vh] overflow-y-auto space-y-4 shadow-xl"
          >
            <h3 className="text-lg font-extrabold text-slate-900">
              {editingId !== null ? 'Edit Produk' : 'Tambah Produk Baru'}
            </h3>

            {formError && (
              <div className="flex items-start gap-2 rounded-xl bg-rose-50 border border-rose-200 px-3.5 py-2.5 text-rose-700 text-xs font-semibold">
                <span className="material-symbols-outlined text-[16px] shrink-0 mt-0.5">
                  error
                </span>
                <span>{formError}</span>
              </div>
            )}

            <input
              type="text"
              placeholder="Merk (mis: Samsung)"
              value={form.merk}
              onChange={(e) => setForm({ ...form, merk: e.target.value })}
              required
              className="w-full px-3.5 py-2.5 text-sm border border-light-border rounded-xl outline-none focus:border-light-primary"
            />
            <input
              type="text"
              placeholder="Tipe (mis: Galaxy S25)"
              value={form.tipe}
              onChange={(e) => setForm({ ...form, tipe: e.target.value })}
              required
              className="w-full px-3.5 py-2.5 text-sm border border-light-border rounded-xl outline-none focus:border-light-primary"
            />
            <input
              type="text"
              placeholder="Warna"
              value={form.warna}
              onChange={(e) => setForm({ ...form, warna: e.target.value })}
              required
              className="w-full px-3.5 py-2.5 text-sm border border-light-border rounded-xl outline-none focus:border-light-primary"
            />

            <div className="grid grid-cols-2 gap-3">
              <input
                type="number"
                min="0"
                placeholder="Harga (Rp)"
                value={form.harga}
                onChange={(e) => setForm({ ...form, harga: e.target.value })}
                required
                className="w-full px-3.5 py-2.5 text-sm border border-light-border rounded-xl outline-none focus:border-light-primary"
              />
              <input
                type="number"
                min="0"
                placeholder="Stok"
                value={form.stok}
                onChange={(e) => setForm({ ...form, stok: e.target.value })}
                required
                className="w-full px-3.5 py-2.5 text-sm border border-light-border rounded-xl outline-none focus:border-light-primary"
              />
            </div>

            <div className="space-y-2">
              <label className="block text-xs font-bold text-slate-600">
                URL / Path Gambar Produk (opsional)
              </label>
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-xl bg-slate-100 border border-light-border flex items-center justify-center shrink-0 overflow-hidden p-1">
                  <ProductImage
                    src={form.gambar.trim()}
                    alt="Pratinjau gambar produk"
                    iconClassName="text-2xl text-slate-400"
                    imgClassName="w-full h-full object-contain"
                  />
                </div>
                <input
                  type="text"
                  placeholder="/images/nama-hp.jpg atau https://..."
                  value={form.gambar}
                  onChange={(e) => setForm({ ...form, gambar: e.target.value })}
                  className="flex-1 min-w-0 px-3.5 py-2.5 text-sm border border-light-border rounded-xl outline-none focus:border-light-primary"
                />
              </div>
              <p className="text-[11px] text-slate-500">
                Kosongkan jika belum ada foto (otomatis memakai ikon smartphone).
              </p>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={closeModal}
                disabled={saving}
                className="px-4 py-2 rounded-xl border border-light-border text-sm font-semibold disabled:opacity-50"
              >
                Batal
              </button>
              <button
                type="submit"
                disabled={saving}
                className="px-4 py-2 rounded-xl bg-light-primary text-white text-sm font-bold hover:bg-light-primary-hover disabled:opacity-60"
              >
                {saving ? 'Menyimpan...' : 'Simpan'}
              </button>
            </div>
          </form>
        </div>
      )}
    </main>
  );
}
