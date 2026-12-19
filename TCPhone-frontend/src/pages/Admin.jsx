import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../services/api';

const INITIAL_CATEGORIES = [
  { id: 1, nama: 'Flagship', slug: 'flagship', deskripsi: 'Smartphone kelas atas', total_produk: 3 },
  { id: 2, nama: 'Mid-Range', slug: 'mid-range', deskripsi: 'Smartphone kelas menengah', total_produk: 1 },
];

const INITIAL_PRODUCTS = [
  {
    id: 1,
    category_id: 1,
    category_name: 'Flagship',
    merk: 'Samsung',
    tipe: 'Galaxy S24 Ultra',
    warna: 'Abu-abu',
    harga: 19999000,
    stok: 12,
    gambar: '/images/galaxy-s24-ultra.jpg',
    desc: 'Smartphone flagship dengan S-Pen terintegrasi, kamera 200MP, dan layar Dynamic AMOLED 2X.',
    storage: ['256GB', '512GB', '1TB'],
    colors: ['Abu-abu', 'Hitam', 'Ungu'],
    spesifikasi: {
      layar: '6.8 inci Dynamic AMOLED 2X 120Hz',
      chipset: 'Snapdragon 8 Gen 3 for Galaxy',
      kamera: '200MP + 50MP + 12MP + 10MP',
      baterai: '5000 mAh',
    },
  },
  {
    id: 2,
    category_id: 1,
    category_name: 'Flagship',
    merk: 'Apple',
    tipe: 'iPhone 15 Pro',
    warna: 'Biru',
    harga: 20999000,
    stok: 4,
    gambar: '/images/iphone-15-pro.jpg',
    desc: 'Desain titanium kelas dirgantara dengan chip A17 Pro dan kamera Pro 48MP.',
    storage: ['128GB', '256GB', '512GB'],
    colors: ['Biru', 'Hitam', 'Silver'],
    spesifikasi: {
      layar: '6.1 inci Super Retina XDR OLED 120Hz',
      chipset: 'Apple A17 Pro',
      kamera: '48MP + 12MP + 12MP',
      baterai: '3274 mAh',
    },
  },
  {
    id: 3,
    category_id: 1,
    category_name: 'Flagship',
    merk: 'Xiaomi',
    tipe: 'Xiaomi 14',
    warna: 'Hitam',
    harga: 11999000,
    stok: 15,
    gambar: '/images/xiaomi-14.jpg',
    desc: 'Kolaborasi optik Leica Summilux dengan performa Snapdragon 8 Gen 3.',
    storage: ['256GB', '512GB'],
    colors: ['Hitam', 'Hijau', 'Silver'],
    spesifikasi: {
      layar: '6.36 inci LTPO OLED 120Hz',
      chipset: 'Snapdragon 8 Gen 3',
      kamera: '50MP + 50MP + 50MP Leica',
      baterai: '4610 mAh',
    },
  },
  {
    id: 4,
    category_id: 2,
    category_name: 'Mid-Range',
    merk: 'Oppo',
    tipe: 'Reno 11 Pro',
    warna: 'Silver',
    harga: 8999000,
    stok: 3,
    gambar: '/images/oppo-reno-11-pro.jpg',
    desc: 'Kamera portrait telefoto profesional dengan pengisian daya super cepat SUPERVOOC.',
    storage: ['256GB', '512GB'],
    colors: ['Silver', 'Abu-abu'],
    spesifikasi: {
      layar: '6.7 inci AMOLED 120Hz',
      chipset: 'MediaTek Dimensity 8200',
      kamera: '50MP + 32MP + 8MP',
      baterai: '4600 mAh',
    },
  },
];

const ORDER_STATUSES = ['pending', 'paid', 'Diproses', 'Dikirim', 'Selesai', 'Dibatalkan'];

const EMPTY_PRODUCT_FORM = {
  category_id: '',
  merk: '',
  tipe: '',
  warna: '',
  harga: '',
  stok: 10,
  gambar: '',
  desc: '',
  storageText: '',
  colorsText: '',
  layar: '',
  chipset: '',
  kamera: '',
  baterai: '',
};

const EMPTY_CATEGORY_FORM = {
  nama: '',
  slug: '',
  deskripsi: '',
};

function parseCsvList(text) {
  return Array.from(
    new Set(
      String(text || '')
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean)
    )
  );
}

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
  const [categories, setCategories] = useState([]);
  const [orders, setOrders] = useState([]);
  const [updatingOrderId, setUpdatingOrderId] = useState(null);

  const [productSearch, setProductSearch] = useState('');
  const [categorySearch, setCategorySearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [isOffline, setIsOffline] = useState(false);
  const [fetchError, setFetchError] = useState('');
  const [actionNotice, setActionNotice] = useState(null);

  // Modal Produk
  const [showProductModal, setShowProductModal] = useState(false);
  const [editingProductId, setEditingProductId] = useState(null);
  const [productForm, setProductForm] = useState(EMPTY_PRODUCT_FORM);
  const [productFormError, setProductFormError] = useState('');
  const [savingProduct, setSavingProduct] = useState(false);
  const [deletingProductId, setDeletingProductId] = useState(null);

  // Modal Kategori
  const [showCategoryModal, setShowCategoryModal] = useState(false);
  const [editingCategoryId, setEditingCategoryId] = useState(null);
  const [categoryForm, setCategoryForm] = useState(EMPTY_CATEGORY_FORM);
  const [categoryFormError, setCategoryFormError] = useState('');
  const [savingCategory, setSavingCategory] = useState(false);
  const [deletingCategoryId, setDeletingCategoryId] = useState(null);

  const loadProducts = useCallback(async () => {
    setLoading(true);
    setFetchError('');
    try {
      const res = await api.getProducts();
      const list = Array.isArray(res) ? res : res?.data || [];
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

  const loadCategories = useCallback(async () => {
    try {
      const res = await api.getCategories();
      const list = Array.isArray(res) ? res : res?.data || [];
      setCategories(list);
    } catch {
      setCategories((prev) => (prev.length ? prev : INITIAL_CATEGORIES));
    }
  }, []);

  const loadOrders = useCallback(async () => {
    try {
      const res = await api.getAdminTransactions();
      const list = Array.isArray(res) ? res : res?.data || [];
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
    loadCategories();
    loadOrders();
  }, [isAdmin, loadProducts, loadCategories, loadOrders]);

  const lowStockCount = products.filter((p) => Number(p.stok) <= 5).length;
  const totalRevenue = orders
    .filter((o) => !['pending', 'Dibatalkan'].includes(o.status))
    .reduce((s, o) => s + Number(o.total_harga || 0), 0);

  const pKeyword = productSearch.toLowerCase();
  const filteredProducts = products.filter(
    (p) =>
      (p.tipe || '').toLowerCase().includes(pKeyword) ||
      (p.merk || '').toLowerCase().includes(pKeyword) ||
      (p.warna || '').toLowerCase().includes(pKeyword) ||
      (p.category_name || '').toLowerCase().includes(pKeyword)
  );

  const cKeyword = categorySearch.toLowerCase();
  const filteredCategories = categories.filter(
    (c) =>
      (c.nama || '').toLowerCase().includes(cKeyword) ||
      (c.slug || '').toLowerCase().includes(cKeyword) ||
      (c.deskripsi || '').toLowerCase().includes(cKeyword)
  );

  // ===== HANDLER PRODUK =====
  const openAddProduct = () => {
    setEditingProductId(null);
    setProductForm(EMPTY_PRODUCT_FORM);
    setProductFormError('');
    setShowProductModal(true);
  };

  const openEditProduct = (p) => {
    const spec = p.spesifikasi && typeof p.spesifikasi === 'object' ? p.spesifikasi : {};
    const storageArr = Array.isArray(p.storage)
      ? p.storage
      : Array.isArray(spec.storage)
        ? spec.storage
        : [];
    const colorsArr = Array.isArray(p.colors)
      ? p.colors
      : Array.isArray(spec.colors)
        ? spec.colors
        : [];

    setEditingProductId(p.id);
    setProductForm({
      category_id: p.category_id ? String(p.category_id) : '',
      merk: p.merk || '',
      tipe: p.tipe || '',
      warna: p.warna || '',
      harga: p.harga ?? '',
      stok: p.stok ?? 0,
      gambar: p.gambar || '',
      desc: p.desc || spec.desc || '',
      storageText: storageArr.join(', '),
      colorsText: colorsArr.join(', '),
      layar: spec.layar || '',
      chipset: spec.chipset || '',
      kamera: spec.kamera || '',
      baterai: spec.baterai || '',
    });
    setProductFormError('');
    setShowProductModal(true);
  };

  const closeProductModal = () => {
    if (savingProduct) return;
    setShowProductModal(false);
    setProductFormError('');
  };

  const handleSaveProduct = async (e) => {
    e.preventDefault();
    setProductFormError('');
    setActionNotice(null);

    const storageList = parseCsvList(productForm.storageText);
    const colorsList = parseCsvList(productForm.colorsText);
    const desc = productForm.desc.trim();
    const layar = productForm.layar.trim();
    const chipset = productForm.chipset.trim();
    const kamera = productForm.kamera.trim();
    const baterai = productForm.baterai.trim();

    const payload = {
      category_id: productForm.category_id ? Number(productForm.category_id) : null,
      merk: productForm.merk.trim(),
      tipe: productForm.tipe.trim(),
      warna: productForm.warna.trim(),
      harga: Number(productForm.harga || 0),
      stok: Number(productForm.stok || 0),
      gambar: productForm.gambar.trim(),
      desc,
      storage: storageList,
      colors: colorsList,
      layar,
      chipset,
      kamera,
      baterai,
      spesifikasi: {
        desc,
        storage: storageList,
        colors: colorsList,
        layar,
        chipset,
        kamera,
        baterai,
      },
    };

    if (!payload.merk || !payload.tipe || !payload.warna) {
      setProductFormError('Merk, tipe, dan warna wajib diisi.');
      return;
    }

    setSavingProduct(true);
    try {
      if (editingProductId !== null) {
        const res = await api.updateProduct(editingProductId, payload);
        const updated = res?.data && typeof res.data === 'object' ? res.data : null;
        setProducts((prev) =>
          prev.map((p) => (p.id === editingProductId ? updated || { ...p, ...payload, id: editingProductId } : p))
        );
        setActionNotice({ type: 'success', text: `Produk "${payload.tipe}" berhasil diperbarui.` });
      } else {
        const res = await api.createProduct(payload);
        const created = res?.data && typeof res.data === 'object' ? res.data : null;
        if (created?.id) {
          setProducts((prev) => [...prev, created]);
        } else {
          await loadProducts();
        }
        setActionNotice({ type: 'success', text: `Produk "${payload.tipe}" berhasil ditambahkan.` });
      }
      loadCategories();
      setShowProductModal(false);
    } catch (err) {
      const detail =
        err.errors && typeof err.errors === 'object'
          ? ` (${Object.values(err.errors).join(' ')})`
          : '';
      setProductFormError(
        `Gagal menyimpan produk ke backend (${err.message || 'server tidak merespons'}${detail}).`
      );
    } finally {
      setSavingProduct(false);
    }
  };

  const handleDeleteProduct = async (id, label) => {
    if (!confirm(`Yakin ingin menghapus produk "${label}"?`)) return;
    setActionNotice(null);
    setDeletingProductId(id);
    try {
      await api.deleteProduct(id);
      setProducts((prev) => prev.filter((p) => p.id !== id));
      loadCategories();
      setActionNotice({ type: 'success', text: `Produk "${label}" berhasil dihapus.` });
    } catch (err) {
      setActionNotice({
        type: 'error',
        text: `Gagal menghapus produk "${label}" (${err.message || 'server tidak merespons'}).`,
      });
    } finally {
      setDeletingProductId(null);
    }
  };

  // ===== HANDLER KATEGORI =====
  const openAddCategory = () => {
    setEditingCategoryId(null);
    setCategoryForm(EMPTY_CATEGORY_FORM);
    setCategoryFormError('');
    setShowCategoryModal(true);
  };

  const openEditCategory = (c) => {
    setEditingCategoryId(c.id);
    setCategoryForm({
      nama: c.nama || '',
      slug: c.slug || '',
      deskripsi: c.deskripsi || '',
    });
    setCategoryFormError('');
    setShowCategoryModal(true);
  };

  const closeCategoryModal = () => {
    if (savingCategory) return;
    setShowCategoryModal(false);
    setCategoryFormError('');
  };

  const handleSaveCategory = async (e) => {
    e.preventDefault();
    setCategoryFormError('');
    setActionNotice(null);

    const payload = {
      nama: categoryForm.nama.trim(),
      slug: categoryForm.slug.trim(),
      deskripsi: categoryForm.deskripsi.trim(),
    };

    if (!payload.nama) {
      setCategoryFormError('Nama kategori wajib diisi.');
      return;
    }

    setSavingCategory(true);
    try {
      if (editingCategoryId !== null) {
        const res = await api.updateCategory(editingCategoryId, payload);
        const updated = res?.data && typeof res.data === 'object' ? res.data : null;
        if (updated?.id) {
          setCategories((prev) =>
            prev.map((c) => (c.id === editingCategoryId ? updated : c))
          );
        } else {
          await loadCategories();
        }
        setActionNotice({ type: 'success', text: `Kategori "${payload.nama}" berhasil diperbarui.` });
      } else {
        const res = await api.createCategory(payload);
        const created = res?.data && typeof res.data === 'object' ? res.data : null;
        if (created?.id) {
          setCategories((prev) => [...prev, created].sort((a, b) => a.nama.localeCompare(b.nama, 'id')));
        } else {
          await loadCategories();
        }
        setActionNotice({ type: 'success', text: `Kategori "${payload.nama}" berhasil ditambahkan.` });
      }
      loadProducts();
      setShowCategoryModal(false);
    } catch (err) {
      const detail =
        err.errors && typeof err.errors === 'object'
          ? ` (${Object.values(err.errors).join(' ')})`
          : '';
      setCategoryFormError(
        `Gagal menyimpan kategori (${err.message || 'server tidak merespons'}${detail}).`
      );
    } finally {
      setSavingCategory(false);
    }
  };

  const handleDeleteCategory = async (cat) => {
    const infoProduk =
      Number(cat.total_produk || 0) > 0
        ? ` ${cat.total_produk} produk di dalamnya tidak terhapus, tetapi akan menjadi Tanpa Kategori.`
        : '';
    if (!confirm(`Yakin ingin menghapus kategori "${cat.nama}"?${infoProduk}`)) return;

    setActionNotice(null);
    setDeletingCategoryId(cat.id);
    try {
      await api.deleteCategory(cat.id);
      setCategories((prev) => prev.filter((c) => c.id !== cat.id));
      loadProducts();
      setActionNotice({ type: 'success', text: `Kategori "${cat.nama}" berhasil dihapus.` });
    } catch (err) {
      setActionNotice({
        type: 'error',
        text: `Gagal menghapus kategori "${cat.nama}" (${err.message || 'server tidak merespons'}).`,
      });
    } finally {
      setDeletingCategoryId(null);
    }
  };

  // ===== HANDLER PESANAN =====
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
            onClick={() => {
              loadProducts();
              loadCategories();
            }}
            disabled={loading}
            className="inline-flex items-center justify-center gap-1.5 px-3.5 py-1.5 rounded-xl border border-amber-300 bg-white text-xs font-bold text-amber-800 hover:bg-amber-100 transition shrink-0 disabled:opacity-50"
          >
            <span className="material-symbols-outlined text-[16px]">refresh</span>
            Coba Lagi
          </button>
        </div>
      )}

      {/* NOTIFIKASI AKSI */}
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
      <section className="grid grid-cols-2 lg:grid-cols-5 gap-4">
        <div className="bg-white rounded-2xl border border-light-border p-5">
          <p className="text-xs font-semibold text-slate-500">Total Produk HP</p>
          <p className="text-2xl font-extrabold text-slate-900 mt-1">{products.length}</p>
        </div>
        <div className="bg-white rounded-2xl border border-light-border p-5">
          <p className="text-xs font-semibold text-slate-500">Total Kategori</p>
          <p className="text-2xl font-extrabold text-slate-900 mt-1">{categories.length}</p>
        </div>
        <div className="bg-white rounded-2xl border border-light-border p-5">
          <p className="text-xs font-semibold text-slate-500">Stok Menipis (&le; 5)</p>
          <p className="text-2xl font-extrabold text-rose-600 mt-1">{lowStockCount}</p>
        </div>
        <div className="bg-white rounded-2xl border border-light-border p-5">
          <p className="text-xs font-semibold text-slate-500">Total Pesanan Masuk</p>
          <p className="text-2xl font-extrabold text-slate-900 mt-1">{orders.length}</p>
        </div>
        <div className="col-span-2 lg:col-span-1 bg-white rounded-2xl border border-light-border p-5">
          <p className="text-xs font-semibold text-slate-500">Total Pendapatan</p>
          <p className="font-mono text-xl font-extrabold text-light-primary mt-1">
            Rp {totalRevenue.toLocaleString('id-ID')}
          </p>
        </div>
      </section>

      {/* TAB SWITCHER & CTA */}
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div className="inline-flex flex-wrap p-1 rounded-xl bg-white border border-light-border">
          <button
            type="button"
            onClick={() => setTab('products')}
            className={`px-4 sm:px-5 py-2 rounded-lg text-sm font-bold transition ${
              tab === 'products' ? 'bg-light-primary text-white' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Kelola Produk &amp; Stok
          </button>
          <button
            type="button"
            onClick={() => setTab('categories')}
            className={`px-4 sm:px-5 py-2 rounded-lg text-sm font-bold transition ${
              tab === 'categories' ? 'bg-light-primary text-white' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Kelola Kategori
          </button>
          <button
            type="button"
            onClick={() => setTab('orders')}
            className={`px-4 sm:px-5 py-2 rounded-lg text-sm font-bold transition ${
              tab === 'orders' ? 'bg-light-primary text-white' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Kelola Pesanan Pelanggan
          </button>
        </div>

        {tab === 'categories' ? (
          <button
            type="button"
            onClick={openAddCategory}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-light-primary text-white text-sm font-bold hover:bg-light-primary-hover shadow-sm transition"
          >
            <span className="material-symbols-outlined text-[20px]">add</span>
            Tambah Kategori Baru
          </button>
        ) : (
          <button
            type="button"
            onClick={openAddProduct}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-light-primary text-white text-sm font-bold hover:bg-light-primary-hover shadow-sm transition"
          >
            <span className="material-symbols-outlined text-[20px]">add</span>
            Tambah Produk Baru
          </button>
        )}
      </div>

      {/* PANEL 1: PRODUK */}
      {tab === 'products' && (
        <section className="bg-white rounded-2xl border border-light-border overflow-hidden">
          <div className="p-5 border-b border-light-border flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <h2 className="text-lg font-extrabold text-slate-900">Daftar Katalog Handphone</h2>
            <input
              type="text"
              value={productSearch}
              onChange={(e) => setProductSearch(e.target.value)}
              placeholder="Cari nama / merk / warna / kategori..."
              className="px-3.5 py-2 text-sm border border-light-border rounded-xl outline-none focus:border-light-primary"
            />
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-light-border text-xs font-bold uppercase text-slate-500">
                  <th className="py-3.5 px-5">Produk</th>
                  <th className="py-3.5 px-4">Kategori</th>
                  <th className="py-3.5 px-4">Merk &amp; Warna</th>
                  <th className="py-3.5 px-4">Harga</th>
                  <th className="py-3.5 px-4">Stok</th>
                  <th className="py-3.5 px-5 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {loading ? (
                  <tr>
                    <td colSpan={6} className="py-8 px-5 text-center text-slate-500">
                      Memuat daftar produk...
                    </td>
                  </tr>
                ) : filteredProducts.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="py-8 px-5 text-center text-slate-500">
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
                          <div>
                            <p className="font-bold text-slate-900">{p.tipe}</p>
                            {Array.isArray(p.storage) && p.storage.length > 0 && (
                              <p className="text-[11px] text-slate-500">
                                {p.storage.join(' / ')}
                              </p>
                            )}
                          </div>
                        </div>
                      </td>
                      <td className="py-3.5 px-4">
                        {p.category_name ? (
                          <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-indigo-50 text-light-primary">
                            {p.category_name}
                          </span>
                        ) : (
                          <span className="text-xs text-slate-400 italic">Tanpa Kategori</span>
                        )}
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
                          onClick={() => openEditProduct(p)}
                          disabled={deletingProductId === p.id}
                          className="px-3 py-1.5 rounded-lg border border-light-border text-xs font-semibold hover:bg-slate-100 disabled:opacity-50"
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteProduct(p.id, p.tipe)}
                          disabled={deletingProductId === p.id}
                          className="px-3 py-1.5 rounded-lg bg-rose-50 text-rose-600 text-xs font-semibold hover:bg-rose-100 disabled:opacity-50"
                        >
                          {deletingProductId === p.id ? 'Menghapus...' : 'Hapus'}
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* PANEL 2: KATEGORI */}
      {tab === 'categories' && (
        <section className="bg-white rounded-2xl border border-light-border overflow-hidden">
          <div className="p-5 border-b border-light-border flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <h2 className="text-lg font-extrabold text-slate-900">Daftar Kategori Produk</h2>
            <input
              type="text"
              value={categorySearch}
              onChange={(e) => setCategorySearch(e.target.value)}
              placeholder="Cari nama / slug / deskripsi..."
              className="px-3.5 py-2 text-sm border border-light-border rounded-xl outline-none focus:border-light-primary"
            />
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-light-border text-xs font-bold uppercase text-slate-500">
                  <th className="py-3.5 px-5">Nama Kategori</th>
                  <th className="py-3.5 px-4">Slug</th>
                  <th className="py-3.5 px-4">Deskripsi</th>
                  <th className="py-3.5 px-4">Jumlah Produk</th>
                  <th className="py-3.5 px-5 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {filteredCategories.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="py-8 px-5 text-center text-slate-500">
                      {categories.length === 0
                        ? 'Belum ada kategori. Klik "Tambah Kategori Baru" untuk memulai.'
                        : 'Tidak ada kategori yang cocok dengan pencarian.'}
                    </td>
                  </tr>
                ) : (
                  filteredCategories.map((c) => (
                    <tr key={c.id} className="hover:bg-slate-50">
                      <td className="py-3.5 px-5 font-bold text-slate-900">{c.nama}</td>
                      <td className="py-3.5 px-4 font-mono text-xs text-slate-600">{c.slug}</td>
                      <td className="py-3.5 px-4 text-slate-600 max-w-md truncate">
                        {c.deskripsi || '-'}
                      </td>
                      <td className="py-3.5 px-4">
                        <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-slate-100 text-slate-700">
                          {c.total_produk ?? 0}
                        </span>
                      </td>
                      <td className="py-3.5 px-5 text-right space-x-2 whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => openEditCategory(c)}
                          disabled={deletingCategoryId === c.id}
                          className="px-3 py-1.5 rounded-lg border border-light-border text-xs font-semibold hover:bg-slate-100 disabled:opacity-50"
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteCategory(c)}
                          disabled={deletingCategoryId === c.id}
                          className="px-3 py-1.5 rounded-lg bg-rose-50 text-rose-600 text-xs font-semibold hover:bg-rose-100 disabled:opacity-50"
                        >
                          {deletingCategoryId === c.id ? 'Menghapus...' : 'Hapus'}
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* PANEL 3: PESANAN PELANGGAN */}
      {tab === 'orders' && (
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
                    {o.pelanggan} &mdash;{' '}
                    {(o.items || []).map((i) => `${i.product_name} x${i.qty}`).join(', ')}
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
      {showProductModal && (
        <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4">
          <form
            onSubmit={handleSaveProduct}
            className="bg-white rounded-2xl border border-light-border p-6 w-full max-w-lg max-h-[90vh] overflow-y-auto space-y-4 shadow-xl"
          >
            <h3 className="text-lg font-extrabold text-slate-900">
              {editingProductId !== null ? 'Edit Produk' : 'Tambah Produk Baru'}
            </h3>

            {productFormError && (
              <div className="flex items-start gap-2 rounded-xl bg-rose-50 border border-rose-200 px-3.5 py-2.5 text-rose-700 text-xs font-semibold">
                <span className="material-symbols-outlined text-[16px] shrink-0 mt-0.5">
                  error
                </span>
                <span>{productFormError}</span>
              </div>
            )}

            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1">Kategori</label>
              <select
                value={productForm.category_id}
                onChange={(e) =>
                  setProductForm({ ...productForm, category_id: e.target.value })
                }
                className="w-full px-3.5 py-2.5 text-sm border border-light-border rounded-xl bg-white outline-none focus:border-light-primary"
              >
                <option value="">&mdash; Tanpa Kategori &mdash;</option>
                {categories.map((c) => (
                  <option key={c.id} value={String(c.id)}>
                    {c.nama}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <input
                type="text"
                placeholder="Merk (mis: Samsung)"
                value={productForm.merk}
                onChange={(e) => setProductForm({ ...productForm, merk: e.target.value })}
                required
                className="w-full px-3.5 py-2.5 text-sm border border-light-border rounded-xl outline-none focus:border-light-primary"
              />
              <input
                type="text"
                placeholder="Warna utama (mis: Hitam)"
                value={productForm.warna}
                onChange={(e) => setProductForm({ ...productForm, warna: e.target.value })}
                required
                className="w-full px-3.5 py-2.5 text-sm border border-light-border rounded-xl outline-none focus:border-light-primary"
              />
            </div>

            <input
              type="text"
              placeholder="Tipe (mis: Galaxy S25)"
              value={productForm.tipe}
              onChange={(e) => setProductForm({ ...productForm, tipe: e.target.value })}
              required
              className="w-full px-3.5 py-2.5 text-sm border border-light-border rounded-xl outline-none focus:border-light-primary"
            />

            <div className="grid grid-cols-2 gap-3">
              <input
                type="number"
                min="0"
                placeholder="Harga dasar (Rp)"
                value={productForm.harga}
                onChange={(e) => setProductForm({ ...productForm, harga: e.target.value })}
                required
                className="w-full px-3.5 py-2.5 text-sm border border-light-border rounded-xl outline-none focus:border-light-primary"
              />
              <input
                type="number"
                min="0"
                placeholder="Stok"
                value={productForm.stok}
                onChange={(e) => setProductForm({ ...productForm, stok: e.target.value })}
                required
                className="w-full px-3.5 py-2.5 text-sm border border-light-border rounded-xl outline-none focus:border-light-primary"
              />
            </div>

            {/* BAGIAN SPESIFIKASI */}
            <div className="pt-3 border-t border-slate-100 space-y-3">
              <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
                Spesifikasi &amp; Varian (opsional)
              </p>

              <textarea
                rows={2}
                placeholder="Deskripsi singkat produk..."
                value={productForm.desc}
                onChange={(e) => setProductForm({ ...productForm, desc: e.target.value })}
                className="w-full px-3.5 py-2.5 text-sm border border-light-border rounded-xl outline-none focus:border-light-primary"
              />

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-semibold text-slate-500 mb-1">
                    Opsi Storage (pisah koma)
                  </label>
                  <input
                    type="text"
                    placeholder="256GB, 512GB, 1TB"
                    value={productForm.storageText}
                    onChange={(e) =>
                      setProductForm({ ...productForm, storageText: e.target.value })
                    }
                    className="w-full px-3.5 py-2 text-sm border border-light-border rounded-xl outline-none focus:border-light-primary"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-slate-500 mb-1">
                    Opsi Warna (pisah koma)
                  </label>
                  <input
                    type="text"
                    placeholder="Hitam, Silver, Biru"
                    value={productForm.colorsText}
                    onChange={(e) =>
                      setProductForm({ ...productForm, colorsText: e.target.value })
                    }
                    className="w-full px-3.5 py-2 text-sm border border-light-border rounded-xl outline-none focus:border-light-primary"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input
                  type="text"
                  placeholder="Layar (mis: 6.7 inci AMOLED)"
                  value={productForm.layar}
                  onChange={(e) => setProductForm({ ...productForm, layar: e.target.value })}
                  className="w-full px-3.5 py-2 text-sm border border-light-border rounded-xl outline-none focus:border-light-primary"
                />
                <input
                  type="text"
                  placeholder="Chipset (mis: Snapdragon 8 Gen 3)"
                  value={productForm.chipset}
                  onChange={(e) => setProductForm({ ...productForm, chipset: e.target.value })}
                  className="w-full px-3.5 py-2 text-sm border border-light-border rounded-xl outline-none focus:border-light-primary"
                />
                <input
                  type="text"
                  placeholder="Kamera (mis: 50MP + 12MP)"
                  value={productForm.kamera}
                  onChange={(e) => setProductForm({ ...productForm, kamera: e.target.value })}
                  className="w-full px-3.5 py-2 text-sm border border-light-border rounded-xl outline-none focus:border-light-primary"
                />
                <input
                  type="text"
                  placeholder="Baterai (mis: 5000 mAh)"
                  value={productForm.baterai}
                  onChange={(e) => setProductForm({ ...productForm, baterai: e.target.value })}
                  className="w-full px-3.5 py-2 text-sm border border-light-border rounded-xl outline-none focus:border-light-primary"
                />
              </div>
              <p className="text-[11px] text-slate-500">
                Harga naik otomatis +Rp 1.500.000 per tingkat opsi storage (indeks 0 = harga dasar).
              </p>
            </div>

            <div className="pt-3 border-t border-slate-100 space-y-2">
              <label className="block text-xs font-bold text-slate-600">
                URL / Path Gambar Produk (opsional)
              </label>
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-xl bg-slate-100 border border-light-border flex items-center justify-center shrink-0 overflow-hidden p-1">
                  <ProductImage
                    src={productForm.gambar.trim()}
                    alt="Pratinjau gambar produk"
                    iconClassName="text-2xl text-slate-400"
                    imgClassName="w-full h-full object-contain"
                  />
                </div>
                <input
                  type="text"
                  placeholder="/images/nama-hp.jpg atau https://..."
                  value={productForm.gambar}
                  onChange={(e) => setProductForm({ ...productForm, gambar: e.target.value })}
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
                onClick={closeProductModal}
                disabled={savingProduct}
                className="px-4 py-2 rounded-xl border border-light-border text-sm font-semibold disabled:opacity-50"
              >
                Batal
              </button>
              <button
                type="submit"
                disabled={savingProduct}
                className="px-4 py-2 rounded-xl bg-light-primary text-white text-sm font-bold hover:bg-light-primary-hover disabled:opacity-60"
              >
                {savingProduct ? 'Menyimpan...' : 'Simpan'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* MODAL TAMBAH / EDIT KATEGORI */}
      {showCategoryModal && (
        <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4">
          <form
            onSubmit={handleSaveCategory}
            className="bg-white rounded-2xl border border-light-border p-6 w-full max-w-md space-y-4 shadow-xl"
          >
            <h3 className="text-lg font-extrabold text-slate-900">
              {editingCategoryId !== null ? 'Edit Kategori' : 'Tambah Kategori Baru'}
            </h3>

            {categoryFormError && (
              <div className="flex items-start gap-2 rounded-xl bg-rose-50 border border-rose-200 px-3.5 py-2.5 text-rose-700 text-xs font-semibold">
                <span className="material-symbols-outlined text-[16px] shrink-0 mt-0.5">
                  error
                </span>
                <span>{categoryFormError}</span>
              </div>
            )}

            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1">Nama Kategori</label>
              <input
                type="text"
                placeholder="mis: Flagship"
                value={categoryForm.nama}
                onChange={(e) => setCategoryForm({ ...categoryForm, nama: e.target.value })}
                required
                className="w-full px-3.5 py-2.5 text-sm border border-light-border rounded-xl outline-none focus:border-light-primary"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1">
                Slug (opsional, otomatis dari nama jika kosong)
              </label>
              <input
                type="text"
                placeholder="mis: flagship"
                value={categoryForm.slug}
                onChange={(e) => setCategoryForm({ ...categoryForm, slug: e.target.value })}
                className="w-full px-3.5 py-2.5 text-sm font-mono border border-light-border rounded-xl outline-none focus:border-light-primary"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1">
                Deskripsi (opsional)
              </label>
              <textarea
                rows={3}
                placeholder="Penjelasan singkat kategori..."
                value={categoryForm.deskripsi}
                onChange={(e) =>
                  setCategoryForm({ ...categoryForm, deskripsi: e.target.value })
                }
                className="w-full px-3.5 py-2.5 text-sm border border-light-border rounded-xl outline-none focus:border-light-primary"
              />
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={closeCategoryModal}
                disabled={savingCategory}
                className="px-4 py-2 rounded-xl border border-light-border text-sm font-semibold disabled:opacity-50"
              >
                Batal
              </button>
              <button
                type="submit"
                disabled={savingCategory}
                className="px-4 py-2 rounded-xl bg-light-primary text-white text-sm font-bold hover:bg-light-primary-hover disabled:opacity-60"
              >
                {savingCategory ? 'Menyimpan...' : 'Simpan'}
              </button>
            </div>
          </form>
        </div>
      )}
    </main>
  );
}
