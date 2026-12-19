import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api } from '../services/api';

const COURIERS = [
  { label: 'JNE Regular (Gratis)', cost: 0 },
  { label: 'J&T Express (Rp 20.000)', cost: 20000 },
  { label: 'SiCepat BEST (Rp 25.000)', cost: 25000 },
];

export default function Checkout() {
  const navigate = useNavigate();
  const user = (() => {
    try {
      return JSON.parse(localStorage.getItem('tcphone_user') || 'null');
    } catch {
      return null;
    }
  })();

  const [cartItems] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem('tcphone_cart') || '[]');
      return Array.isArray(saved) ? saved : [];
    } catch {
      return [];
    }
  });

  const selectedItems = cartItems.filter((i) => i.selected);
  const [namaPenerima, setNamaPenerima] = useState(user?.nama || user?.username || '');
  const [alamat, setAlamat] = useState(user?.alamat || '');
  const [kurir, setKurir] = useState(COURIERS[0].label);
  const [metode, setMetode] = useState('Transfer Bank (Virtual Account)');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!localStorage.getItem('tcphone_token') || !user) {
      navigate('/profil?auth_required=1');
    }
  }, [navigate, user]);

  const subtotal = selectedItems.reduce((sum, i) => sum + Number(i.harga || 0) * Number(i.qty || 1), 0);
  const ongkir = COURIERS.find((c) => c.label === kurir)?.cost ?? 0;
  const totalHarga = subtotal + ongkir;

  const handleBayar = async (e) => {
    e.preventDefault();
    if (selectedItems.length === 0) {
      setError('Tidak ada item terpilih di keranjang.');
      return;
    }

    setError('');
    setSubmitting(true);
    try {
      const res = await api.createTransaction({
        nama_penerima: namaPenerima.trim(),
        alamat_pengiriman: alamat.trim(),
        kurir,
        metode_pembayaran: metode,
        items: selectedItems.map((i) => ({
          product_id: i.id,
          qty: Number(i.qty || 1),
          storage: i.storage,
          warna: i.warna,
        })),
      });

      const remaining = cartItems.filter((i) => !i.selected);
      localStorage.setItem('tcphone_cart', JSON.stringify(remaining));

      navigate('/riwayat', {
        state: { newInvoice: res?.data?.invoice_code || '' },
      });
    } catch (err) {
      setError(err.message || 'Gagal membuat pesanan. Pastikan server backend aktif.');
    } finally {
      setSubmitting(false);
    }
  };

  if (selectedItems.length === 0) {
    return (
      <main className="flex-1 max-w-3xl w-full mx-auto px-4 py-12 text-center">
        <div className="bg-white rounded-2xl border border-light-border p-10">
          <span className="material-symbols-outlined text-5xl text-slate-300">shopping_bag</span>
          <h1 className="text-xl font-extrabold text-slate-900 mt-3">Belum ada item untuk di-checkout</h1>
          <p className="text-sm text-slate-500 mt-1">Pilih produk terlebih dahulu di halaman keranjang.</p>
          <Link
            to="/keranjang"
            className="inline-block mt-5 px-5 py-2.5 rounded-xl bg-light-primary text-white text-sm font-bold"
          >
            Kembali ke Keranjang
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6">
      <h1 className="text-2xl font-extrabold text-slate-900 mb-6">Checkout</h1>

      {error && (
        <div className="mb-5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-semibold text-rose-700">
          {error}
        </div>
      )}

      <form onSubmit={handleBayar} className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-8 space-y-5">
          <div className="bg-white rounded-2xl border border-light-border p-6 space-y-4">
            <h2 className="text-base font-bold text-slate-900">Data Penerima &amp; Alamat</h2>
            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1.5">Nama Penerima</label>
              <input
                type="text"
                value={namaPenerima}
                onChange={(e) => setNamaPenerima(e.target.value)}
                required
                className="w-full px-3.5 py-2.5 text-sm border border-light-border rounded-xl outline-none focus:border-light-primary"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1.5">Alamat Pengiriman</label>
              <textarea
                rows={3}
                value={alamat}
                onChange={(e) => setAlamat(e.target.value)}
                required
                className="w-full px-3.5 py-2.5 text-sm border border-light-border rounded-xl outline-none focus:border-light-primary"
              />
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-light-border p-6 space-y-3">
            <h2 className="text-base font-bold text-slate-900">Produk Dipesan</h2>
            {selectedItems.map((item) => (
              <div
                key={`${item.id}-${item.storage || ''}-${item.warna || ''}`}
                className="flex items-center justify-between gap-3 py-2 border-b border-slate-100 last:border-0 text-sm"
              >
                <div>
                  <p className="font-bold text-slate-900">
                    {item.merk} {item.tipe}
                  </p>
                  <p className="text-xs text-slate-500">
                    {item.warna} &bull; {item.storage} &bull; x{item.qty}
                  </p>
                </div>
                <p className="font-mono font-bold text-slate-900">
                  Rp {(Number(item.harga) * Number(item.qty)).toLocaleString('id-ID')}
                </p>
              </div>
            ))}
          </div>

          <div className="bg-white rounded-2xl border border-light-border p-6 grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-bold text-slate-900 mb-2">Kurir Pengiriman</label>
              <select
                value={kurir}
                onChange={(e) => setKurir(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm border border-light-border rounded-xl outline-none focus:border-light-primary"
              >
                {COURIERS.map((c) => (
                  <option key={c.label} value={c.label}>
                    {c.label}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-bold text-slate-900 mb-2">Metode Pembayaran</label>
              <select
                value={metode}
                onChange={(e) => setMetode(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm border border-light-border rounded-xl outline-none focus:border-light-primary"
              >
                <option>Transfer Bank (Virtual Account)</option>
                <option>QRIS</option>
                <option>Kartu Kredit / Debit</option>
              </select>
            </div>
          </div>
        </div>

        <div className="lg:col-span-4 bg-white rounded-2xl border border-light-border p-6 sticky top-28">
          <h2 className="text-lg font-bold text-slate-900 pb-4 border-b border-light-border">
            Ringkasan Pembayaran
          </h2>
          <div className="space-y-2.5 py-4 text-sm text-slate-600">
            <div className="flex justify-between">
              <span>Subtotal Produk</span>
              <span className="font-mono font-semibold text-slate-900">
                Rp {subtotal.toLocaleString('id-ID')}
              </span>
            </div>
            <div className="flex justify-between">
              <span>Ongkir</span>
              <span className="font-mono font-semibold text-slate-900">
                {ongkir === 0 ? 'Gratis' : `Rp ${ongkir.toLocaleString('id-ID')}`}
              </span>
            </div>
            <div className="flex justify-between pt-3 border-t border-light-border text-base font-extrabold text-slate-900">
              <span>Total</span>
              <span className="font-mono text-light-primary">
                Rp {totalHarga.toLocaleString('id-ID')}
              </span>
            </div>
          </div>
          <button
            type="submit"
            disabled={submitting}
            className="w-full py-3.5 px-5 rounded-xl bg-light-primary text-white font-bold text-sm hover:bg-light-primary-hover transition disabled:opacity-60"
          >
            {submitting ? 'Membuat Pesanan...' : 'Buat Pesanan (Pending)'}
          </button>
          <p className="text-[11px] text-slate-500 mt-2.5 text-center">
            Setelah pesanan dibuat, klik <strong>Bayar Sekarang</strong> di halaman Riwayat untuk menyelesaikan simulasi pembayaran.
          </p>
        </div>
      </form>
    </main>
  );
}
