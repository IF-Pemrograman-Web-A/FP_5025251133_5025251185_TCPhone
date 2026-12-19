import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api } from '../services/api';

const STORAGE_SURCHARGE = 1500000;
const getItemKey = (item) => `${item.id}-${item.storage || ''}-${item.warna || ''}`;

function loadCart() {
  try {
    const saved = JSON.parse(localStorage.getItem('tcphone_cart') || '[]');
    return Array.isArray(saved) ? saved : [];
  } catch {
    return [];
  }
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

export default function Keranjang() {
  const [items, setItems] = useState(loadCart);
  const navigate = useNavigate();

  useEffect(() => {
    if (!localStorage.getItem('tcphone_user') || !localStorage.getItem('tcphone_token')) {
      navigate('/profil?auth_required=1');
    }
  }, [navigate]);

  // Sinkronkan localStorage setiap kali state items berubah
  useEffect(() => {
    localStorage.setItem('tcphone_cart', JSON.stringify(items));
  }, [items]);

  // Sinkronkan stok, gambar, dan harga terbaru dari backend
  useEffect(() => {
    let active = true;

    api
      .getProducts()
      .then((res) => {
        if (!active) return;
        const list = Array.isArray(res) ? res : res?.data || [];
        const byId = new Map(list.map((p) => [Number(p.id), p]));

        setItems((prev) =>
          prev.map((item) => {
            const latest = byId.get(Number(item.id));
            if (!latest) {
              return { ...item, unavailable: true, stok: 0 };
            }

            const storageList = Array.isArray(latest.storage) ? latest.storage : [];
            const idx = item.storage ? storageList.indexOf(item.storage) : -1;
            const extra = idx > 0 ? idx * STORAGE_SURCHARGE : 0;
            const latestPrice = Number(latest.harga ?? 0) + extra;

            return {
              ...item,
              merk: latest.merk || item.merk,
              tipe: latest.tipe || item.tipe,
              category_name: latest.category_name || '',
              gambar: latest.gambar || item.gambar || '',
              stok: Number(latest.stok ?? 0),
              harga: latestPrice,
              unavailable: false,
            };
          })
        );
      })
      .catch(() => {
        // Biarkan data keranjang lokal tetap tampil jika backend sedang offline
      });

    return () => {
      active = false;
    };
  }, []);

  const allSelected = items.length > 0 && items.every((i) => i.selected);
  const selectedItems = items.filter((i) => i.selected);
  const totalCount = selectedItems.reduce((sum, i) => sum + Number(i.qty || 0), 0);
  const totalPrice = selectedItems.reduce(
    (sum, i) => sum + Number(i.harga || 0) * Number(i.qty || 0),
    0
  );

  const hasInvalidSelected = selectedItems.some((item) => {
    if (item.unavailable) return true;
    const hasStock = typeof item.stok === 'number';
    if (hasStock && (item.stok <= 0 || item.qty > item.stok)) return true;
    return false;
  });

  const toggleAll = () => {
    const next = !allSelected;
    setItems((prev) => prev.map((i) => ({ ...i, selected: next })));
  };

  const toggleItem = (key) => {
    setItems((prev) =>
      prev.map((i) => (getItemKey(i) === key ? { ...i, selected: !i.selected } : i))
    );
  };

  const updateQty = (key, delta) => {
    setItems((prev) =>
      prev.map((i) => {
        if (getItemKey(i) !== key) return i;
        const maxStock = typeof i.stok === 'number' ? i.stok : Infinity;
        const nextQty = Math.max(1, i.qty + delta);
        if (delta > 0 && nextQty > maxStock) return i;
        return { ...i, qty: nextQty };
      })
    );
  };

  const removeItem = (key) => {
    setItems((prev) => prev.filter((i) => getItemKey(i) !== key));
  };

  const deleteSelected = () => {
    setItems((prev) => prev.filter((i) => !i.selected));
  };

  return (
    <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6">
      <h1 className="text-2xl font-extrabold text-slate-900 mb-6">Keranjang Belanja</h1>
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-8 space-y-4">
          {items.length > 0 && (
            <div className="bg-white rounded-2xl border border-light-border p-4 flex items-center justify-between">
              <label className="inline-flex items-center gap-3 cursor-pointer">
                <input
                  type="checkbox"
                  checked={allSelected}
                  onChange={toggleAll}
                  className="w-4 h-4 accent-light-primary rounded"
                />
                <span className="text-sm font-bold text-slate-800">Pilih Semua Produk</span>
              </label>
              <button
                type="button"
                disabled={selectedItems.length === 0}
                onClick={deleteSelected}
                className="text-xs font-semibold text-rose-600 hover:underline disabled:opacity-40 disabled:no-underline disabled:cursor-not-allowed"
              >
                Hapus Terpilih ({selectedItems.length})
              </button>
            </div>
          )}

          {items.length === 0 ? (
            <div className="bg-white rounded-2xl border border-light-border p-12 text-center">
              <span className="material-symbols-outlined text-5xl text-slate-300">shopping_cart</span>
              <h3 className="text-lg font-bold text-slate-800 mt-3">Keranjang masih kosong</h3>
              <p className="text-sm text-slate-500 mt-1">Yuk cari smartphone impianmu di katalog!</p>
              <Link
                to="/"
                className="inline-block mt-4 px-5 py-2.5 rounded-xl bg-light-primary text-white text-sm font-bold hover:bg-light-primary-hover transition"
              >
                Lihat Katalog
              </Link>
            </div>
          ) : (
            <div className="space-y-3">
              {items.map((item) => {
                const itemKey = getItemKey(item);
                const hasStock = typeof item.stok === 'number';
                const stockLimit = hasStock ? item.stok : Infinity;
                const exceedsStock = hasStock && item.qty > item.stok;
                const outOfStock = item.unavailable || (hasStock && item.stok <= 0);
                const variantLabel = [item.merk, item.category_name, item.warna, item.storage]
                  .filter(Boolean)
                  .join(' • ');
                const lineSubtotal = Number(item.harga || 0) * Number(item.qty || 0);

                return (
                  <div
                    key={itemKey}
                    className={`bg-white rounded-2xl border p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center gap-4 ${
                      outOfStock || exceedsStock ? 'border-rose-200 bg-rose-50/20' : 'border-light-border'
                    }`}
                  >
                    <div className="flex items-center gap-3 flex-1 min-w-0">
                      <input
                        type="checkbox"
                        checked={Boolean(item.selected)}
                        onChange={() => toggleItem(itemKey)}
                        className="w-4 h-4 accent-light-primary shrink-0"
                      />
                      <div className="w-20 h-20 bg-slate-100 rounded-xl flex items-center justify-center shrink-0 overflow-hidden p-1.5">
                        <ProductImage
                          src={item.gambar}
                          alt={`${item.merk} ${item.tipe}`}
                          iconClassName="text-3xl text-slate-400"
                          imgClassName="w-full h-full object-contain"
                        />
                      </div>
                      <div className="flex-1 min-w-0">
                        <span className="text-xs font-medium text-slate-500 block truncate">
                          {variantLabel}
                        </span>
                        <h3 className="text-base font-bold text-slate-900 truncate">
                          <Link to={`/produk/${item.id}`} className="hover:text-light-primary transition">
                            {item.tipe}
                          </Link>
                        </h3>
                        <p className="font-mono text-xs sm:text-sm font-bold text-light-primary mt-0.5">
                          Rp {Number(item.harga || 0).toLocaleString('id-ID')}
                        </p>
                        {item.unavailable ? (
                          <p className="text-xs font-semibold text-rose-600 mt-1">
                            Produk sudah tidak tersedia. Silakan hapus dari keranjang.
                          </p>
                        ) : outOfStock ? (
                          <p className="text-xs font-semibold text-rose-600 mt-1">
                            Stok habis. Silakan hapus atau batalkan pilihan.
                          </p>
                        ) : exceedsStock ? (
                          <p className="text-xs font-semibold text-rose-600 mt-1">
                            Jumlah melebihi stok tersisa ({item.stok} unit).
                          </p>
                        ) : hasStock ? (
                          <p className="text-[11px] text-slate-500 mt-1">
                            Stok tersedia: {item.stok}
                          </p>
                        ) : null}
                      </div>
                    </div>

                    <div className="flex sm:flex-col items-center sm:items-end justify-between gap-2 shrink-0 pl-7 sm:pl-0">
                      <p className="font-mono text-sm font-extrabold text-slate-900">
                        Rp {lineSubtotal.toLocaleString('id-ID')}
                      </p>
                      <div className="flex items-center gap-2">
                        <div className="inline-flex items-center border border-light-border rounded-xl overflow-hidden bg-white">
                          <button
                            type="button"
                            aria-label="Kurangi jumlah"
                            disabled={item.qty <= 1 || outOfStock}
                            onClick={() => updateQty(itemKey, -1)}
                            className="w-8 h-8 flex items-center justify-center text-slate-700 hover:bg-slate-100 font-bold disabled:opacity-40 disabled:cursor-not-allowed"
                          >
                            -
                          </button>
                          <span className="w-9 text-center text-xs font-bold text-slate-900">
                            {item.qty}
                          </span>
                          <button
                            type="button"
                            aria-label="Tambah jumlah"
                            disabled={outOfStock || item.qty >= stockLimit}
                            onClick={() => updateQty(itemKey, 1)}
                            className="w-8 h-8 flex items-center justify-center text-slate-700 hover:bg-slate-100 font-bold disabled:opacity-40 disabled:cursor-not-allowed"
                          >
                            +
                          </button>
                        </div>

                        <button
                          type="button"
                          aria-label={`Hapus ${item.tipe} dari keranjang`}
                          onClick={() => removeItem(itemKey)}
                          className="p-2 rounded-xl border border-rose-200 bg-rose-50 text-rose-600 hover:bg-rose-100 transition"
                          title="Hapus item"
                        >
                          <span className="material-symbols-outlined text-[18px] block">
                            delete
                          </span>
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <div className="lg:col-span-4 bg-white rounded-2xl border border-light-border p-6 sticky top-28">
          <h2 className="text-lg font-bold text-slate-900 pb-4 border-b border-light-border">
            Ringkasan Belanja
          </h2>
          <div className="space-y-3 py-4 text-sm">
            <div className="flex justify-between text-slate-600">
              <span>Total Item Terpilih</span>
              <span className="font-semibold text-slate-900">{totalCount} barang</span>
            </div>
            <div className="flex justify-between text-slate-600">
              <span>Total Harga</span>
              <span className="font-mono font-bold text-slate-900">
                Rp {totalPrice.toLocaleString('id-ID')}
              </span>
            </div>
          </div>

          {hasInvalidSelected && (
            <div className="mb-4 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-semibold text-rose-700">
              Sesuaikan jumlah atau hapus item terpilih yang stoknya tidak mencukupi sebelum checkout.
            </div>
          )}

          <div className="pt-4 border-t border-light-border">
            <button
              type="button"
              disabled={totalCount === 0 || hasInvalidSelected}
              onClick={() => navigate('/checkout')}
              className="w-full py-3.5 px-5 rounded-xl bg-light-primary text-white font-bold text-sm hover:bg-light-primary-hover transition disabled:opacity-40 disabled:cursor-not-allowed"
            >
              Checkout Sekarang
            </button>
          </div>
        </div>
      </div>
    </main>
  );
}
