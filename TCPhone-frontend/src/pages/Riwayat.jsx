import { useCallback, useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { api } from '../services/api';

const STATUS_TABS = [
  { key: 'ALL', label: 'Semua' },
  { key: 'pending', label: 'Pending' },
  { key: 'paid', label: 'Paid' },
  { key: 'Diproses', label: 'Diproses' },
  { key: 'Dikirim', label: 'Dikirim' },
  { key: 'Selesai', label: 'Selesai' },
  { key: 'Dibatalkan', label: 'Dibatalkan' },
];

function getStatusBadge(status) {
  if (status === 'paid' || status === 'Selesai') {
    return 'bg-emerald-50 text-emerald-700 border-emerald-200';
  }
  if (status === 'Dikirim') {
    return 'bg-sky-50 text-sky-700 border-sky-200';
  }
  if (status === 'Dibatalkan') {
    return 'bg-rose-50 text-rose-700 border-rose-200';
  }
  if (status === 'pending') {
    return 'bg-orange-50 text-orange-700 border-orange-200';
  }
  return 'bg-amber-50 text-amber-700 border-amber-200';
}

export default function Riwayat() {
  const navigate = useNavigate();
  const location = useLocation();
  const [activeStatus, setActiveStatus] = useState('ALL');
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState(
    location.state?.newInvoice
      ? `Pesanan ${location.state.newInvoice} berhasil dibuat dengan status pending. Silakan klik "Bayar Sekarang".`
      : ''
  );
  const [payingId, setPayingId] = useState(null);

  const loadOrders = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await api.getTransactions();
      const list = Array.isArray(res) ? res : res.data || [];
      setOrders(list);
    } catch (err) {
      setError(err.message || 'Gagal memuat riwayat pesanan.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!localStorage.getItem('tcphone_user') || !localStorage.getItem('tcphone_token')) {
      navigate('/profil?auth_required=1');
      return;
    }
    loadOrders();
  }, [navigate, loadOrders]);

  const handlePay = async (order) => {
    setError('');
    setNotice('');
    setPayingId(order.id);
    try {
      await api.payTransaction(order.id);
      setOrders((prev) =>
        prev.map((o) => (o.id === order.id ? { ...o, status: 'paid' } : o))
      );
      setNotice(`Pembayaran untuk ${order.invoice_code} berhasil! Status berubah menjadi paid dan stok berkurang otomatis.`);
    } catch (err) {
      setError(err.message || 'Gagal memproses pembayaran.');
    } finally {
      setPayingId(null);
    }
  };

  const filtered =
    activeStatus === 'ALL'
      ? orders
      : orders.filter((o) => o.status === activeStatus);

  return (
    <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">Riwayat Pemesanan</h1>
          <p className="text-sm text-slate-500 mt-0.5">
            Pantau status pembayaran, pengiriman, dan detail transaksi Anda
          </p>
        </div>

        <div className="inline-flex flex-wrap gap-1.5 bg-white p-1.5 rounded-xl border border-light-border">
          {STATUS_TABS.map((tab) => (
            <button
              key={tab.key}
              type="button"
              onClick={() => setActiveStatus(tab.key)}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition ${
                activeStatus === tab.key
                  ? 'bg-light-primary text-white'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {notice && (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs sm:text-sm font-semibold text-emerald-800">
          {notice}
        </div>
      )}

      {error && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs sm:text-sm font-semibold text-rose-700">
          {error}
        </div>
      )}

      {loading ? (
        <p className="text-sm text-slate-500">Memuat riwayat pesanan...</p>
      ) : filtered.length === 0 ? (
        <div className="bg-white rounded-2xl border border-light-border p-12 text-center">
          <span className="material-symbols-outlined text-5xl text-slate-300">receipt_long</span>
          <h3 className="text-lg font-bold text-slate-800 mt-3">Belum ada transaksi</h3>
          <p className="text-sm text-slate-500 mt-1">
            Tidak ada pesanan dengan status &ldquo;{activeStatus}&rdquo;.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {filtered.map((order) => (
            <div
              key={order.id}
              className="bg-white rounded-2xl border border-light-border p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
            >
              <div className="space-y-1.5">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-mono text-xs font-bold text-slate-500">
                    {order.invoice_code}
                  </span>
                  <span
                    className={`px-2.5 py-0.5 rounded-full text-xs font-semibold border ${getStatusBadge(
                      order.status
                    )}`}
                  >
                    {order.status}
                  </span>
                </div>

                {(order.items || []).map((item, idx) => (
                  <p key={idx} className="text-sm font-bold text-slate-900">
                    {item.product_name} ({item.storage || '-'}, {item.warna || '-'}) &times;{item.qty}
                  </p>
                ))}

                <p className="text-xs text-slate-500">
                  {order.created_at} &bull; {order.kurir} &bull; {order.metode_pembayaran}
                </p>
              </div>

              <div className="flex sm:flex-col items-center sm:items-end gap-2.5 shrink-0">
                <p className="font-mono text-base font-bold text-slate-900">
                  Rp {Number(order.total_harga || 0).toLocaleString('id-ID')}
                </p>
                {order.status === 'pending' && (
                  <button
                    type="button"
                    onClick={() => handlePay(order)}
                    disabled={payingId === order.id}
                    className="px-4 py-2 rounded-xl bg-light-primary text-white text-xs font-bold hover:bg-light-primary-hover transition disabled:opacity-60"
                  >
                    {payingId === order.id ? 'Memproses...' : 'Bayar Sekarang'}
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </main>
  );
}
