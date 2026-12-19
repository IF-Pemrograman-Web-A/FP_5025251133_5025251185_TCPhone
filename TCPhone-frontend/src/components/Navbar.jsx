import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom';

export default function Navbar() {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [query, setQuery] = useState(searchParams.get('search') || '');
  const user = JSON.parse(localStorage.getItem('tcphone_user') || 'null');

  useEffect(() => {
    setQuery(searchParams.get('search') || '');
  }, [searchParams]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    const trimmed = query.trim();
    if (trimmed) {
      navigate(`/?search=${encodeURIComponent(trimmed)}`);
    } else {
      navigate('/');
    }
  };

  const handleSearchChange = (e) => {
    const val = e.target.value;
    setQuery(val);
    if (pathname === '/') {
      const next = new URLSearchParams(searchParams);
      if (val.trim()) {
        next.set('search', val);
      } else {
        next.delete('search');
      }
      navigate({ pathname: '/', search: next.toString() }, { replace: true });
    }
  };

  const pills = [
    { to: '/', label: 'Katalog' },
    { to: '/keranjang', label: 'Keranjang' },
    { to: '/riwayat', label: 'Riwayat Pemesanan' },
  ];

  return (
    <header className="sticky top-0 z-40 bg-white border-b border-light-border">
      <div className="max-w-7xl mx-auto px-6 sm:px-10 lg:px-12 pt-4 pb-3.5">
        {/* Top Row: Brand | Centered Search | Auth Buttons */}
        <div className="flex items-center justify-between gap-6">
          <Link to="/" className="flex items-center gap-4 shrink-0">
            <span className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900">
              TCPhone
            </span>
            <span className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full text-xs sm:text-sm font-semibold bg-white text-slate-700 border border-light-border">
              <span className="material-symbols-outlined text-[16px] text-light-primary">
                verified
              </span>
              Official Store
            </span>
          </Link>

          <form
            onSubmit={handleSearchSubmit}
            className="hidden md:flex flex-1 max-w-lg relative"
          >
            <button
              type="submit"
              aria-label="Cari produk"
              className="absolute left-3 top-1/2 -translate-y-1/2 p-1 rounded-full text-slate-400 hover:text-light-primary transition"
            >
              <span className="material-symbols-outlined text-[18px] block">
                search
              </span>
            </button>
            <input
              type="text"
              value={query}
              onChange={handleSearchChange}
              placeholder="Cari merek atau tipe handphone..."
              className="w-full pl-11 pr-9 py-2.5 text-sm bg-slate-100/90 border border-transparent focus:border-light-primary focus:bg-white rounded-full outline-none transition"
            />
            {query && (
              <button
                type="button"
                aria-label="Hapus pencarian"
                onClick={() => {
                  setQuery('');
                  if (pathname === '/') navigate('/', { replace: true });
                }}
                className="absolute right-3 top-1/2 -translate-y-1/2 p-1 rounded-full text-slate-400 hover:text-slate-700 transition"
              >
                <span className="material-symbols-outlined text-[16px] block">
                  close
                </span>
              </button>
            )}
          </form>

          <div className="shrink-0 flex items-center gap-2.5">
            {user ? (
              <Link
                to="/profil"
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-light-border bg-white text-sm font-semibold text-slate-800 hover:bg-slate-50 transition"
              >
                <span className="material-symbols-outlined text-[18px] text-light-primary">
                  account_circle
                </span>
                <span>Profil</span>
              </Link>
            ) : (
              <>
                <Link
                  to="/profil?mode=login"
                  className="px-4 py-2 rounded-xl border border-light-border bg-white text-sm font-semibold text-slate-800 hover:bg-slate-50 transition"
                >
                  Masuk
                </Link>
                <Link
                  to="/profil?mode=register"
                  className="px-4 py-2 rounded-xl bg-light-primary text-white text-sm font-semibold hover:bg-light-primary-hover shadow-sm transition"
                >
                  Daftar
                </Link>
              </>
            )}
          </div>
        </div>

        {/* Bottom Row: Centered Segmented Pill Navigation */}
        <div className="flex justify-center mt-3.5">
          <nav className="inline-flex items-center gap-1 p-1 rounded-full bg-slate-100/90 border border-slate-200/70">
            {pills.map((pill) => {
              const active = pathname === pill.to;
              return (
                <Link
                  key={pill.to}
                  to={pill.to}
                  className={`px-5 py-1.5 rounded-full text-xs sm:text-sm transition ${
                    active
                      ? 'bg-white text-slate-900 shadow-xs font-bold'
                      : 'text-slate-600 hover:text-slate-900 font-medium'
                  }`}
                >
                  {pill.label}
                </Link>
              );
            })}
          </nav>
        </div>
      </div>
    </header>
  );
}
