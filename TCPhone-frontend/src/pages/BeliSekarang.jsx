import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { api } from '../services/api';

const COURIERS = [
  { label: 'JNE Regular (Gratis)', cost: 0 },
  { label: 'J&T Express (Rp 20.000)', cost: 20000 },
  { label: 'SiCepat BEST (Rp 25.000)', cost: 25000 },
];

export default function BeliSekarang() {
  const navigate = useNavigate();
  const location = useLocation();
  const product = location.state?.product || null;

  const user = (() => {
    try {
      return JSON.parse(localStorage.getItem('tcphone_user') || 'null');
    } catch {
      return null;
    }
  })();

  const [nama, setNama] = useState(user?.nama || user?.username || '');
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

  if (!product) {
    return (
      <main className="flex-1 max-w-3xl w-full mx-auto px-4 py-12 text-center">
        <div className="bg-white rounded-2xl border border-light-border p-10">
          <h1 className="text-xl font-extrabold text-slate-900">Belum ada produk dipilih</h1>
          <p className="text-sm text-slate-500 mt-1">
            Klik tombol Beli dari katalog atau halaman detail produk terlebih dahulu.
          </p>
          <Link
            to="/"
            className="inline-block mt-5 px-5 py-2.5 rounded-xl bg-light-primary text-white text-sm font-bold"
          >
            Kembali ke Katalog
          </Link>
        </div>
      </main>
    );
  }

  const subtotal = Number(product.harga || 0) * Number(product.qty || 1);
  const ongkir = COURIERS.find((c) => c.label === kurir)?.cost ?? 0;
  const totalHarga = subtotal + ongkir;

  const handleOrder = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const res = await api.createTransaction({
        nama_penerima: nama.trim(),
        alamat_pengiriman: alamat.trim(),
        kurir,
        metode_pembayaran: metode,
        items: [
          {
            product_id: product.id,
            qty: Number(product.qty || 1),
            storage: product.storage,
            warna: product.warna,
          },
        ],
      });
      navigate('/riwayat', {
        state: { newInvoice: res?.data?.invoice_code || '' },
      });
    } catch (err) {
      setError(err.message || 'Gagal membuat pesanan. Pastikan server backend aktif.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="flex-1 max-w-5xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6">
      <h1 className="text-2xl font-extrabold text-slate-900 mb-6">Beli Sekarang (Direct Checkout)</h1>

      {error && (
        <div className="mb-5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-semibold text-rose-700">
          {error}
        </div>
      )}

      <form onSubmit={handleOrder} className="bg-white rounded-2xl border border-light-border p-6 space-y-4">
        <div className="p-4 rounded-xl bg-slate-50 border border-light-border flex items-center justify-between gap-3 text-sm">
          <div>
            <p className="font-bold text-slate-900">
              {product.merk} {product.tipe}
            </p>
            <p className="text-xs text-slate-500">
              {product.warna} &bull; {product.storage} &bull; x{product.qty}
            </p>
          </div>
          <p className="font-mono font-bold text-light-primary">
            Rp {subtotal.toLocaleString('id-ID')}
          </p>
        </div>

        <div>
          <label className="block text-sm font-bold text-slate-900 mb-1.5">Nama Penerima</label>
          <input
            type="text"
            required
            value={nama}
            onChange={(e) => setNama(e.target.value)}
            placeholder="Masukkan nama lengkap"
            className="w-full px-3.5 py-2.5 text-sm border border-light-border rounded-xl outline-none focus:border-light-primary"
          />
        </div>

        <div>
          <label className="block text-sm font-bold text-slate-900 mb-1.5">Alamat Pengiriman</label>
          <textarea
            rows={3}
            required
            value={alamat}
            onChange={(e) => setAlamat(e.target.value)}
            placeholder="Masukkan alamat lengkap pengiriman"
            className="w-full px-3.5 py-2.5 text-sm border border-light-border rounded-xl outline-none focus:border-light-primary"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-bold text-slate-900 mb-1.5">Kurir</label>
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
            <label className="block text-sm font-bold text-slate-900 mb-1.5">Metode Pembayaran</label>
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

        <div className="pt-3 border-t border-light-border flex items-center justify-between">
          <span className="text-sm font-bold text-slate-700">Total Pembayaran</span>
          <span className="font-mono text-lg font-extrabold text-light-primary">
            Rp {totalHarga.toLocaleString('id-ID')}
          </span>
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="px-6 py-3 rounded-xl bg-light-primary text-white font-bold text-sm hover:bg-light-primary-hover transition disabled:opacity-60"
        >
          {submitting ? 'Membuat Pesanan...' : 'Buat Pesanan (Pending)'}
        </button>
      </form>
    </main>
  );
}
