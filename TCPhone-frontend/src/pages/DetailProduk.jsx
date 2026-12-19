import { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { api } from '../services/api';

const STORAGE_SURCHARGE = 1500000;

const FALLBACK_LIST = [
  {
    id: 1,
    category_id: 1,
    category_name: 'Flagship',
    merk: 'Samsung',
    tipe: 'Galaxy S24 Ultra',
    warna: 'Abu-abu',
    stok: 12,
    harga: 19999000,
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
    stok: 4,
    harga: 20999000,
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
    stok: 15,
    harga: 11999000,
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
    stok: 3,
    harga: 8999000,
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

function normalizeProduct(raw) {
  const spec = raw?.spesifikasi && typeof raw.spesifikasi === 'object' ? raw.spesifikasi : {};
  const storage = Array.isArray(raw?.storage)
    ? raw.storage.filter(Boolean)
    : Array.isArray(spec.storage)
      ? spec.storage.filter(Boolean)
      : [];
  const rawColors = Array.isArray(raw?.colors)
    ? raw.colors.filter(Boolean)
    : Array.isArray(spec.colors)
      ? spec.colors.filter(Boolean)
      : [];
  const colors = rawColors.length > 0 ? rawColors : raw?.warna ? [raw.warna] : [];

  return {
    id: Number(raw.id),
    category_id: raw.category_id ?? null,
    category_name: raw.category_name || '',
    merk: raw.merk || '',
    tipe: raw.tipe || '',
    warna: raw.warna || '',
    harga: Number(raw.harga ?? 0),
    stok: Number(raw.stok ?? 0),
    gambar: raw.gambar || '',
    desc: raw.desc || spec.desc || '',
    storage,
    colors,
    spesifikasi: spec,
  };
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
      onError={() => setFailedSrc(src)}
      className={imgClassName}
    />
  );
}

export default function DetailProduk() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [selectedStorage, setSelectedStorage] = useState('');
  const [selectedColor, setSelectedColor] = useState('');
  const [qty, setQty] = useState(1);
  const [cartNotice, setCartNotice] = useState('');

  useEffect(() => {
    let active = true;
    setLoading(true);
    setNotFound(false);
    setCartNotice('');
    setQty(1);

    api
      .getProductById(id)
      .then((res) => {
        if (!active) return;
        const data = res?.data || res;
        if (!data || !data.id) {
          setProduct(null);
          setNotFound(true);
          return;
        }
        const normalized = normalizeProduct(data);
        setProduct(normalized);
        setSelectedStorage(normalized.storage[0] || '');
        setSelectedColor(normalized.colors[0] || normalized.warna || '');
      })
      .catch((err) => {
        if (!active) return;
        if (err.status === 404) {
          setProduct(null);
          setNotFound(true);
          return;
        }
        const exactFallback = FALLBACK_LIST.find((p) => p.id === Number(id));
        if (exactFallback) {
          const normalized = normalizeProduct(exactFallback);
          setProduct(normalized);
          setSelectedStorage(normalized.storage[0] || '');
          setSelectedColor(normalized.colors[0] || normalized.warna || '');
        } else {
          setProduct(null);
          setNotFound(true);
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [id]);

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-8 text-sm text-slate-500">
        Memuat detail produk...
      </div>
    );
  }

  if (notFound || !product) {
    return (
      <main className="flex-1 max-w-3xl w-full mx-auto px-4 py-12 text-center">
        <div className="bg-white rounded-2xl border border-light-border p-10">
          <span className="material-symbols-outlined text-5xl text-slate-300">inventory_2</span>
          <h1 className="text-xl font-extrabold text-slate-900 mt-3">Produk tidak ditemukan</h1>
          <p className="text-sm text-slate-500 mt-1">
            Produk yang Anda cari mungkin telah dihapus atau ID tidak valid.
          </p>
          <Link
            to="/"
            className="inline-block mt-5 px-5 py-2.5 rounded-xl bg-light-primary text-white text-sm font-bold hover:bg-light-primary-hover transition"
          >
            Kembali ke Katalog
          </Link>
        </div>
      </main>
    );
  }

  const maxStock = Math.max(0, Number(product.stok ?? 0));
  const outOfStock = maxStock <= 0;
  const storageIdx = selectedStorage ? product.storage.indexOf(selectedStorage) : -1;
  const extra = storageIdx > 0 ? storageIdx * STORAGE_SURCHARGE : 0;
  const displayPrice = Number(product.harga ?? 0) + extra;

  const techSpecs = [
    { label: 'Layar', value: product.spesifikasi?.layar },
    { label: 'Chipset', value: product.spesifikasi?.chipset },
    { label: 'Kamera', value: product.spesifikasi?.kamera },
    { label: 'Baterai', value: product.spesifikasi?.baterai },
  ].filter((row) => row.value && String(row.value).trim() !== '');

  const handleAddToCart = () => {
    if (outOfStock) return;
    setCartNotice('');

    let cart = [];
    try {
      const parsed = JSON.parse(localStorage.getItem('tcphone_cart') || '[]');
      cart = Array.isArray(parsed) ? parsed : [];
    } catch {
      cart = [];
    }

    const existing = cart.find(
      (c) =>
        Number(c.id) === Number(product.id) &&
        (c.storage || '') === selectedStorage &&
        (c.warna || '') === selectedColor
    );

    if (existing) {
      const nextQty = existing.qty + qty;
      if (nextQty > maxStock) {
        existing.qty = maxStock;
        existing.stok = maxStock;
        existing.harga = displayPrice;
        existing.gambar = product.gambar || existing.gambar || '';
        localStorage.setItem('tcphone_cart', JSON.stringify(cart));
        setCartNotice(`Jumlah di keranjang disesuaikan ke batas stok tersedia (${maxStock} unit).`);
        return;
      }
      existing.qty = nextQty;
      existing.stok = maxStock;
      existing.harga = displayPrice;
      existing.gambar = product.gambar || existing.gambar || '';
      existing.selected = true;
    } else {
      cart.push({
        id: product.id,
        merk: product.merk,
        tipe: product.tipe,
        category_name: product.category_name,
        warna: selectedColor,
        storage: selectedStorage,
        harga: displayPrice,
        stok: maxStock,
        gambar: product.gambar || '',
        qty: Math.min(qty, maxStock),
        selected: true,
      });
    }

    localStorage.setItem('tcphone_cart', JSON.stringify(cart));
    navigate('/keranjang');
  };

  return (
    <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6">
      <Link
        to="/"
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-600 hover:text-light-primary mb-6 transition"
      >
        <span className="material-symbols-outlined text-[18px]">arrow_back</span>
        Kembali ke Katalog
      </Link>

      <div className="bg-white rounded-2xl border border-light-border p-6 lg:p-8 grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-5 bg-slate-100 rounded-2xl p-6 flex items-center justify-center min-h-[320px] max-h-[460px] overflow-hidden">
          <ProductImage
            src={product.gambar}
            alt={`${product.merk} ${product.tipe}`}
            iconClassName="text-[120px] text-slate-400"
            imgClassName="w-full h-full max-h-[412px] object-contain rounded-xl"
          />
        </div>

        <div className="lg:col-span-7 flex flex-col">
          <div className="flex flex-wrap items-center gap-2">
            <span className="px-2.5 py-1 rounded-lg bg-indigo-50 text-light-primary text-xs font-bold uppercase">
              {product.merk}
            </span>
            {product.category_name && (
              <span className="px-2.5 py-1 rounded-lg bg-slate-100 text-slate-700 text-xs font-semibold">
                {product.category_name}
              </span>
            )}
            <span
              className={`text-xs font-semibold px-2.5 py-1 rounded-lg ${
                outOfStock
                  ? 'text-rose-700 bg-rose-50'
                  : 'text-emerald-700 bg-emerald-50'
              }`}
            >
              {outOfStock ? 'Stok Habis' : `Stok Tersedia: ${maxStock}`}
            </span>
          </div>

          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-3">{product.tipe}</h1>
          <p className="font-mono text-2xl sm:text-3xl font-bold text-light-primary mt-3">
            Rp {displayPrice.toLocaleString('id-ID')}
          </p>
          <p className="text-sm text-slate-600 leading-relaxed mt-4 pb-6 border-b border-light-border">
            {product.desc || 'Belum ada deskripsi untuk produk ini.'}
          </p>

          {techSpecs.length > 0 && (
            <div className="mt-5 pb-5 border-b border-light-border">
              <h2 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-3">
                Spesifikasi Utama
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
                {techSpecs.map((spec) => (
                  <div
                    key={spec.label}
                    className="rounded-xl bg-slate-50 border border-slate-100 px-3.5 py-2.5"
                  >
                    <p className="text-[11px] font-semibold uppercase text-slate-400">
                      {spec.label}
                    </p>
                    <p className="text-slate-800 font-semibold mt-0.5">{spec.value}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {product.storage.length > 0 && (
            <div className="mt-5">
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
                Pilih Kapasitas Penyimpanan
              </label>
              <div className="flex flex-wrap gap-2.5">
                {product.storage.map((st) => (
                  <button
                    key={st}
                    type="button"
                    onClick={() => setSelectedStorage(st)}
                    className={`px-4 py-2 rounded-xl text-sm font-semibold border transition ${
                      st === selectedStorage
                        ? 'border-light-primary bg-indigo-50 text-light-primary'
                        : 'border-light-border text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    {st}
                  </button>
                ))}
              </div>
            </div>
          )}

          {product.colors.length > 0 && (
            <div className="mt-5">
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
                Pilih Warna
              </label>
              <div className="flex flex-wrap gap-2.5">
                {product.colors.map((cl) => (
                  <button
                    key={cl}
                    type="button"
                    onClick={() => setSelectedColor(cl)}
                    className={`px-4 py-2 rounded-xl text-sm font-semibold border transition ${
                      cl === selectedColor
                        ? 'border-light-primary bg-indigo-50 text-light-primary'
                        : 'border-light-border text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    {cl}
                  </button>
                ))}
              </div>
            </div>
          )}

          <div className="mt-5">
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
              Jumlah
            </label>
            <div className="flex items-center gap-3">
              <div className="inline-flex items-center border border-light-border rounded-xl overflow-hidden">
                <button
                  type="button"
                  disabled={outOfStock || qty <= 1}
                  onClick={() => setQty((q) => Math.max(1, q - 1))}
                  className="w-10 h-10 flex items-center justify-center text-slate-600 hover:bg-slate-100 font-bold disabled:opacity-40 disabled:cursor-not-allowed"
                >
                  -
                </button>
                <input
                  type="number"
                  value={outOfStock ? 0 : qty}
                  readOnly
                  className="w-12 text-center text-sm font-bold text-slate-900 outline-none bg-white"
                />
                <button
                  type="button"
                  disabled={outOfStock || qty >= maxStock}
                  onClick={() => setQty((q) => Math.min(maxStock, q + 1))}
                  className="w-10 h-10 flex items-center justify-center text-slate-600 hover:bg-slate-100 font-bold disabled:opacity-40 disabled:cursor-not-allowed"
                >
                  +
                </button>
              </div>
              {!outOfStock && (
                <span className="text-xs text-slate-500">Maks. {maxStock} unit</span>
              )}
            </div>
          </div>

          {cartNotice && (
            <div className="mt-4 rounded-xl border border-amber-200 bg-amber-50 px-4 py-2.5 text-xs font-semibold text-amber-800 flex items-center justify-between gap-2">
              <span>{cartNotice}</span>
              <Link to="/keranjang" className="underline shrink-0">
                Lihat Keranjang
              </Link>
            </div>
          )}

          <div className="mt-8 pt-6 border-t border-light-border flex flex-col sm:flex-row gap-3">
            <button
              type="button"
              disabled={outOfStock}
              onClick={handleAddToCart}
              className="flex-1 inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl border-2 border-light-primary text-light-primary font-bold text-sm hover:bg-indigo-50 transition disabled:opacity-40 disabled:cursor-not-allowed"
            >
              <span className="material-symbols-outlined text-[20px]">add_shopping_cart</span>
              Tambah ke Keranjang
            </button>
            <button
              type="button"
              disabled={outOfStock}
              onClick={() =>
                navigate('/beli-sekarang', {
                  state: {
                    product: {
                      id: product.id,
                      merk: product.merk,
                      tipe: product.tipe,
                      warna: selectedColor,
                      storage: selectedStorage,
                      harga: displayPrice,
                      gambar: product.gambar || '',
                      qty: Math.min(qty, maxStock),
                    },
                  },
                })
              }
              className="flex-1 inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-light-primary text-white font-bold text-sm hover:bg-light-primary-hover shadow-sm transition disabled:opacity-40 disabled:cursor-not-allowed"
            >
              <span className="material-symbols-outlined text-[20px]">bolt</span>
              Beli Sekarang
            </button>
          </div>
        </div>
      </div>
    </main>
  );
}
