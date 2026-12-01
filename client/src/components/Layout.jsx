import { useEffect, useState } from 'react';
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { LOKAL, api } from '../lib/api.js';
import { db, namaDariSesi } from '../lib/supabase.js';
import AkunForm from './AkunForm.jsx';
import Ikon from './Ikon.jsx';
import { useToast } from './Toast.jsx';

const MENU = [
  { ke: '/', label: 'Ringkasan', ikon: 'beranda' },
  { ke: '/transaksi', label: 'Transaksi', ikon: 'transaksi' },
  { ke: '/kategori', label: 'Kategori', ikon: 'kategori' },
];

function kelasMenu(aktif) {
  return [
    'flex h-9 items-center gap-2.5 rounded-lg px-2.5 text-sm font-medium transition-colors',
    aktif ? 'bg-lavenders text-ink' : 'text-inkl hover:bg-krem hover:text-ink',
  ].join(' ');
}

function Logo() {
  return (
    <div className="flex items-center gap-2">
      <svg viewBox="0 0 32 32" className="h-7 w-7" aria-hidden="true">
        <rect width="32" height="32" rx="8" fill="#1A1A19" />
        <path d="M10 9h6.5a7 7 0 0 1 0 14H10z" fill="none" stroke="#fff" strokeWidth="3" />
      </svg>
      <span className="text-[15px] font-semibold tracking-tight text-ink">Duitku</span>
    </div>
  );
}

/** Versi online: pulihkan data dari file hasil "Download Excel" (mengganti data di browser). */
function TombolPulihkan({ className, children, ...props }) {
  const toast = useToast();
  const pilih = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    if (!window.confirm('Semua data di browser ini akan diganti dengan isi file. Lanjut?')) return;
    try {
      await api.imporExcel(file);
      window.location.reload();
    } catch (err) {
      toast.error(err.message);
    }
  };
  return (
    <label className={`cursor-pointer focus-within:ring-2 focus-within:ring-ink/20 ${className}`} {...props}>
      {children}
      <input type="file" accept=".xlsx" className="sr-only" onChange={pilih} />
    </label>
  );
}

export default function Layout() {
  const navigate = useNavigate();
  const lokasi = useLocation();
  const [akunBuka, setAkunBuka] = useState(false);
  const [namaAkun, setNamaAkun] = useState(null);

  useEffect(() => {
    db?.auth.getSession().then(({ data }) => setNamaAkun(namaDariSesi(data.session)));
  }, []);

  // Tombol "+ Catat" di mobile langsung membuka form di halaman Transaksi
  const bukaFormBaru = () => {
    if (lokasi.pathname === '/transaksi') {
      navigate('/transaksi?baru=1', { replace: true });
    } else {
      navigate('/transaksi?baru=1');
    }
  };

  return (
    <div className="min-h-screen">
      {/* ── Sidebar (desktop) ─────────────────────────────────────────── */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-60 flex-col gap-7 border-r border-garis bg-white px-4 py-5 md:flex">
        <div className="px-1.5">
          <Logo />
        </div>

        <nav className="flex flex-col gap-0.5">
          {MENU.map((m) => (
            <NavLink
              key={m.ke}
              to={m.ke}
              end={m.ke === '/'}
              className={({ isActive }) => kelasMenu(isActive)}
            >
              <Ikon nama={m.ikon} className="h-[18px] w-[18px]" />
              {m.label}
            </NavLink>
          ))}
        </nav>

        <div className="mt-auto space-y-2">
          <a href={api.urlExport} onClick={api.onExport} className="tombol-lembut w-full" download>
            <Ikon nama="unduh" /> Download Excel
          </a>
          {LOKAL ? (
            <>
              <TombolPulihkan className="tombol-lembut w-full">
                <Ikon nama="unggah" /> Pulihkan dari Excel
              </TombolPulihkan>
              {db && (
                <button type="button" onClick={() => setAkunBuka(true)} className="tombol-lembut w-full">
                  <Ikon nama={namaAkun ? 'akun' : 'awan'} /> {namaAkun || 'Masuk / Daftar'}
                </button>
              )}
              <p className="px-1 pt-2 text-xs leading-relaxed text-inkl">
                {namaAkun ? (
                  'Data tersimpan di akunmu dan sinkron di semua device.'
                ) : (
                  <>
                    Data cuma tersimpan di browser ini.{db && ' Masuk biar sinkron di HP & laptop.'}{' '}
                    Rajin <span className="font-medium">Download Excel</span> buat cadangan.
                  </>
                )}
              </p>
            </>
          ) : (
            <p className="px-1 pt-2 text-xs leading-relaxed text-inkl">
              Semua catatan tersimpan di <span className="font-medium">data/keuangan.xlsx</span>.
              Bisa dibuka & diedit manual pakai Excel.
            </p>
          )}
        </div>
      </aside>

      {/* ── Konten utama ──────────────────────────────────────────────── */}
      <div className="md:pl-60">
        {/* Topbar mobile */}
        <header className="sticky top-0 z-20 flex items-center justify-between border-b border-garis bg-[#FAFAF8]/90 px-4 py-2 backdrop-blur-md md:hidden">
          <Logo />
          <div className="flex gap-1">
            {db && (
              <button
                type="button"
                onClick={() => setAkunBuka(true)}
                className="grid h-11 w-11 place-items-center rounded-lg text-inkl transition-colors hover:bg-krem hover:text-ink"
                title={namaAkun ? `Akun: ${namaAkun}` : 'Masuk / Daftar'}
                aria-label={namaAkun ? `Akun: ${namaAkun}` : 'Masuk / Daftar'}
              >
                <Ikon nama={namaAkun ? 'akun' : 'awan'} className="h-5 w-5" />
              </button>
            )}
            {LOKAL && (
              <TombolPulihkan
                className="grid h-11 w-11 place-items-center rounded-lg text-inkl transition-colors hover:bg-krem hover:text-ink"
                title="Pulihkan dari Excel"
                aria-label="Pulihkan dari Excel"
              >
                <Ikon nama="unggah" className="h-5 w-5" />
              </TombolPulihkan>
            )}
            <a
              href={api.urlExport}
              onClick={api.onExport}
              download
              className="grid h-11 w-11 place-items-center rounded-lg text-inkl transition-colors hover:bg-krem hover:text-ink"
              title="Download Excel"
              aria-label="Download Excel"
            >
              <Ikon nama="unduh" className="h-5 w-5" />
            </a>
          </div>
        </header>

        <main className="mx-auto w-full max-w-6xl px-4 pb-28 pt-6 md:px-10 md:pb-14 md:pt-10">
          <Outlet />
        </main>
      </div>

      {/* ── Bottom navigation + FAB (mobile) ──────────────────────────── */}
      <nav className="fixed inset-x-0 bottom-0 z-30 border-t border-garis bg-white/95 px-2 pb-[env(safe-area-inset-bottom)] backdrop-blur-md md:hidden">
        <div className="flex items-center justify-around py-1.5">
          {MENU.map((m) => (
            <NavLink
              key={m.ke}
              to={m.ke}
              end={m.ke === '/'}
              className={({ isActive }) =>
                `flex w-full flex-col items-center gap-1 py-2 text-[11px] font-medium transition-colors ${
                  isActive ? 'text-ink' : 'text-inkl'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  <Ikon
                    nama={m.ikon}
                    className="h-[22px] w-[22px]"
                    strokeWidth={isActive ? 2.1 : 1.75}
                  />
                  {m.label}
                </>
              )}
            </NavLink>
          ))}
        </div>
      </nav>

      <button
        type="button"
        onClick={bukaFormBaru}
        className="fixed bottom-[calc(5rem+env(safe-area-inset-bottom))] right-4 z-30 flex h-12 items-center gap-1.5 rounded-full bg-ink pl-4 pr-5 text-sm font-medium text-white shadow-naik transition-transform active:scale-95 md:hidden"
      >
        <Ikon nama="tambah" className="h-5 w-5" /> Catat
      </button>

      {db && <AkunForm open={akunBuka} onClose={() => setAkunBuka(false)} nama={namaAkun} />}
    </div>
  );
}
