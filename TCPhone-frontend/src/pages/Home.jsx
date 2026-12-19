import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { api } from '../services/api';

const BRANDS = ['ALL', 'Samsung', 'Apple', 'Xiaomi', 'Oppo', 'Vivo', 'Infinix'];
const COLORS = ['ALL', 'Biru', 'Hitam', 'Abu-abu', 'Silver', 'Ungu', 'Hijau'];

const FALLBACK_PRODUCTS = [
  {
    id: 1,
    merk: 'Samsung',
    tipe: 'Galaxy S24 Ultra',
    warna: 'Abu-abu',
    stok: 12,
    harga: 19999000,
    gambar: '/images/galaxy-s24-ultra.jpg',
  },
  {
    id: 2,
    merk: 'Apple',
    tipe: 'iPhone 15 Pro',
    warna: 'Biru',
    stok: 8,
    harga: 20999000,
    gambar: '/images/iphone-15-pro.jpg',
  },
  {
    id: 3,
    merk: 'Xiaomi',
    tipe: 'Xiaomi 14',
    warna: 'Hitam',
    stok: 15,
    harga: 11999000,
    gambar: '/images/xiaomi-14.jpg',
  },
  {
    id: 4,
    merk: 'Oppo',
    tipe: 'Reno 11 Pro',
    warna: 'Silver',
    stok: 10,
    harga: 8999000,
    gambar: '/images/oppo-reno-11-pro.jpg',
  },
];

function ProductImage({ src, alt, iconClassName, imgClassName, loading = 'lazy' }) {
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
      loading={loading}
      onError={() => setFailedSrc(src)}
      className={imgClassName}
    />
  );
}

export default function Home() {
  const [products, setProducts] = useState([]);
  const [brand, setBrand] = useState('ALL');
  const [color, setColor] = useState('ALL');
  const [minPrice, setMinPrice] = useState('');
  const [maxPrice, setMaxPrice] = useState('');
  const [loading, setLoading] = useState(true);
  const [isOffline, setIsOffline] = useState(false);
  const [searchParams, setSearchParams] = useSearchParams();
  const searchKeyword = (searchParams.get('search') || '').trim().toLowerCase();


  useEffect(() => {
    api
      .getProducts()
      .then((res) => {
        const list = Array.isArray(res) ? res : res.data || [];
        setProducts(list.length ? list : FALLBACK_PRODUCTS);
      })
      .catch(() => {
        setIsOffline(true);
        setProducts(FALLBACK_PRODUCTS);
      })
      .finally(() => setLoading(false));
  }, []);

  const filtered = products.filter((p) => {
  if (brand !== 'ALL' && p.merk !== brand) return false;
  if (color !== 'ALL' && p.warna !== color) return false;
  const price = Number(p.harga || 0);
  if (minPrice && price < Number(minPrice)) return false;
  if (maxPrice && price > Number(maxPrice)) return false;
  if (searchKeyword) {
    const haystack = `${p.merk || ''} ${p.tipe || ''} ${p.warna || ''}`.toLowerCase();
    if (!haystack.includes(searchKeyword)) return false;
  }
  return true; 
  });

  const resetFilter = () => {
    setBrand('ALL');
    setColor('ALL');
    setMinPrice('');
    setMaxPrice('');
    setSearchParams({});
  };


  return (
    <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6">
      {/* HERO BANNER */}
      <section className="rounded-3xl bg-gradient-to-r from-[#261B9C] to-[#3224B8] px-6 py-8 sm:px-10 sm:py-10 text-white shadow-sm mb-8">
        <span className="inline-block px-3 py-1 rounded-lg bg-white/15 text-white text-xs font-semibold tracking-wide mb-4">
          Garansi Resmi Indonesia
        </span>
        <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight leading-tight max-w-xl">
          Upgrade Smartphone
          <br />
          Resmi &amp; Terpercaya
        </h1>
        <p className="text-xs sm:text-sm text-indigo-100 mt-3 max-w-2xl leading-relaxed">
          Temukan pilihan handphone terbaru dari Samsung, Apple, Xiaomi, Oppo, Vivo, dan Infinix dengan stok transparan.
        </p>
      </section>

      {/* MAIN CONTENT: SIDEBAR FILTER (LEFT) + CATALOG GRID (RIGHT) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <aside className="lg:col-span-3 bg-white rounded-2xl border border-light-border p-5 space-y-6">
          <div>
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-sm font-bold text-slate-900">Merk</h2>
              <button
                type="button"
                onClick={resetFilter}
                className="text-xs font-semibold text-light-primary hover:underline"
              >
                Reset
              </button>
            </div>
            <div className="space-y-2.5 text-sm text-slate-700">
              {BRANDS.map((b) => (
                <label key={b} className="flex items-center gap-2.5 cursor-pointer">
                  <input
                    type="radio"
                    name="brandFilter"
                    value={b}
                    checked={brand === b}
                    onChange={() => setBrand(b)}
                    className="w-4 h-4 accent-[#24189A]"
                  />
                  <span>{b === 'ALL' ? 'Semua Merk' : b}</span>
                </label>
              ))}
            </div>
          </div>

          <div className="pt-4 border-t border-slate-100">
            <label htmlFor="filterColor" className="block text-sm font-bold text-slate-900 mb-2.5">
              Warna
            </label>
            <select
              id="filterColor"
              value={color}
              onChange={(e) => setColor(e.target.value)}
              className="w-full px-3.5 py-2.5 text-sm bg-white border border-light-border rounded-xl text-slate-700 outline-none focus:border-light-primary"
            >
              {COLORS.map((c) => (
                <option key={c} value={c}>
                  {c === 'ALL' ? 'Semua Warna' : c}
                </option>
              ))}
            </select>
          </div>

          <div className="pt-4 border-t border-slate-100">
            <label className="block text-sm font-bold text-slate-900 mb-2.5">Rentang Harga</label>
            <div className="space-y-2.5">
              <input
                type="number"
                value={minPrice}
                onChange={(e) => setMinPrice(e.target.value)}
                placeholder="Harga minimum (Rp)"
                className="w-full px-3.5 py-2.5 text-sm bg-white border border-light-border rounded-xl text-slate-700 outline-none focus:border-light-primary"
              />
              <input
                type="number"
                value={maxPrice}
                onChange={(e) => setMaxPrice(e.target.value)}
                placeholder="Harga maksimum (Rp)"
                className="w-full px-3.5 py-2.5 text-sm bg-white border border-light-border rounded-xl text-slate-700 outline-none focus:border-light-primary"
              />
            </div>
          </div>
        </aside>

        <section className="lg:col-span-9">
          {loading ? (
            <p className="text-sm text-slate-500">Memuat katalog...</p>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
              {filtered.map((item) => (
                <div
                  key={item.id}
                  className="bg-white border border-light-border rounded-2xl p-5 flex flex-col justify-between shadow-xs hover:shadow-md transition"
                >
                  <div>
                    <div className="h-36 rounded-xl bg-slate-100 flex items-center justify-center mb-4 overflow-hidden p-2">
                      <ProductImage
                        src={item.gambar}
                        alt={`${item.merk} ${item.tipe}`}
                        iconClassName="text-5xl text-slate-400"
                        imgClassName="w-full h-full object-contain"
                      />
                    </div>
                    <span className="text-xs font-bold uppercase tracking-wider text-light-primary">
                      {item.merk}
                    </span>
                    <h3 className="text-base font-bold text-slate-900 mt-1">{item.tipe}</h3>
                    <p className="text-xs text-slate-500 mt-1">
                      Warna: {item.warna} &bull; Stok: {item.stok}
                    </p>
                    {item.harga && (
                      <p className="text-base font-extrabold text-slate-900 mt-2">
                        Rp {Number(item.harga).toLocaleString('id-ID')}
                      </p>
                    )}
                  </div>

                  <div className="mt-4 flex gap-2">
                    <Link
                      to={`/produk/${item.id}`}
                      className="flex-1 text-center px-3 py-2 rounded-xl border border-light-border text-xs font-semibold text-slate-700 hover:bg-slate-50 transition"
                    >
                      Detail
                    </Link>
                    <Link
                      to="/beli-sekarang"
                      state={{
                        product: {
                          id: item.id,
                          merk: item.merk,
                          tipe: item.tipe,
                          warna: item.warna,
                          storage: item.storage?.[0] || '256GB',
                          harga: Number(item.harga || 0),
                          qty: 1,
                        },
                      }}
                      className="flex-1 text-center px-3 py-2 rounded-xl bg-light-primary text-white text-xs font-semibold hover:bg-light-primary-hover transition"
                    >
                      Beli
                    </Link>

                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
