import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { api } from '../lib/api.js';
import { NAMA_BULAN, formatRupiah, formatTanggal, warnaKategori } from '../lib/format.js';
import EmptyState from '../components/EmptyState.jsx';
import Ikon from '../components/Ikon.jsx';
import AvatarKategori from '../components/AvatarKategori.jsx';

const WARNA_MASUK = '#0F9F6E';
const WARNA_KELUAR = '#E5484D';

/** Tooltip grafik dengan format Rupiah. */
function TooltipRupiah({ active, payload, label }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-lg border border-garis bg-white px-3 py-2 text-xs shadow-naik">
      {label && <p className="mb-1 font-medium text-ink">{label}</p>}
      {payload.map((p) => (
        <p key={p.dataKey ?? p.name} className="tabular flex items-center gap-1.5 text-inkl">
          <span
            className="h-2 w-2 rounded-full"
            style={{ backgroundColor: p.payload?.fill || p.color }}
          />
          {p.name}: <span className="font-medium text-ink">{formatRupiah(p.value)}</span>
        </p>
      ))}
    </div>
  );
}

function Statistik({ label, nilai, titik, kelas = '', children }) {
  return (
    <div className={`p-5 md:p-6 ${kelas}`}>
      <p className="flex items-center gap-1.5 text-[13px] text-inkl">
        {titik && <span className="h-2 w-2 rounded-full" style={{ backgroundColor: titik }} />}
        {label}
      </p>
      <p className="tabular mt-2 text-xl font-semibold tracking-tight text-ink sm:text-2xl">
        {nilai}
      </p>
      {children}
    </div>
  );
}

export default function Dashboard() {
  const sekarang = useMemo(() => new Date(), []);
  const [bulan, setBulan] = useState(sekarang.getMonth() + 1);
  const [tahun, setTahun] = useState(sekarang.getFullYear());
  const [modeBar, setModeBar] = useState('harian');
  const [data, setData] = useState(null);
  const [memuat, setMemuat] = useState(true);
  const [error, setError] = useState('');

  const muat = useCallback(async () => {
    setMemuat(true);
    setError('');
    try {
      const hasil = await api.ringkasan({ bulan, tahun });
      setData(hasil);
    } catch (err) {
      setError(err.message);
    } finally {
      setMemuat(false);
    }
  }, [bulan, tahun]);

  useEffect(() => {
    muat();
  }, [muat]);

  const geserBulan = (arah) => {
    const indeks = tahun * 12 + (bulan - 1) + arah;
    setTahun(Math.floor(indeks / 12));
    setBulan((indeks % 12) + 1);
  };
  const bulanIni = bulan === sekarang.getMonth() + 1 && tahun === sekarang.getFullYear();

  const grafikBar = modeBar === 'harian' ? data?.harian || [] : data?.mingguan || [];
  const belumAdaData = data && data.jumlahTransaksi === 0;
  const masuk = data?.totalPemasukan ?? 0;
  const keluar = data?.totalPengeluaran ?? 0;
  const saldo = data?.saldo ?? 0;
  const terpakai = masuk > 0 ? Math.round((keluar / masuk) * 100) : null;

  return (
    <div className="space-y-6">
      {/* Kepala halaman */}
      <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="judul-halaman">Ringkasan</h1>
          <p className="mt-1 text-sm text-inkl">
            {data?.jumlahTransaksi ?? 0} transaksi di {NAMA_BULAN[bulan - 1]} {tahun}
          </p>
        </div>

        <div className="flex items-center gap-2">
          {!bulanIni && (
            <button
              type="button"
              onClick={() => {
                setBulan(sekarang.getMonth() + 1);
                setTahun(sekarang.getFullYear());
              }}
              className="tombol h-10 px-3 text-inkl hover:text-ink"
            >
              Bulan ini
            </button>
          )}
          <div className="flex h-10 flex-1 items-center rounded-lg border border-garis bg-white sm:flex-none">
            <button
              type="button"
              onClick={() => geserBulan(-1)}
              className="grid h-full w-10 place-items-center rounded-l-lg text-inkl transition-colors hover:bg-krem hover:text-ink"
              aria-label="Bulan sebelumnya"
            >
              <Ikon nama="kiri" />
            </button>
            <span className="tabular min-w-[9.5rem] flex-1 text-center text-sm font-medium text-ink">
              {NAMA_BULAN[bulan - 1]} {tahun}
            </span>
            <button
              type="button"
              onClick={() => geserBulan(1)}
              className="grid h-full w-10 place-items-center rounded-r-lg text-inkl transition-colors hover:bg-krem hover:text-ink"
              aria-label="Bulan berikutnya"
            >
              <Ikon nama="kanan" />
            </button>
          </div>
        </div>
      </header>

      {error && (
        <div className="kartu flex flex-wrap items-center justify-between gap-3 p-4 text-sm text-coralink">
          <span>{error}</span>
          <button type="button" onClick={muat} className="tombol-bahaya">
            Coba lagi
          </button>
        </div>
      )}

      {/* Ringkasan angka */}
      <section className="kartu grid grid-cols-2 sm:grid-cols-3">
        <Statistik
          label="Saldo bulan ini"
          nilai={formatRupiah(saldo)}
          kelas="col-span-2 border-b border-garis sm:col-span-1 sm:border-b-0 sm:border-r"
        >
          {terpakai !== null ? (
            <div className="mt-3">
              <div className="h-1.5 overflow-hidden rounded-full bg-krem">
                <div
                  className="h-full rounded-full"
                  style={{
                    width: `${Math.min(100, terpakai)}%`,
                    backgroundColor: terpakai > 100 ? WARNA_KELUAR : '#1A1A19',
                  }}
                />
              </div>
              <p className={`mt-2 text-xs ${terpakai > 100 ? 'text-coralink' : 'text-inkl'}`}>
                {terpakai > 100
                  ? `Pengeluaran ${terpakai - 100}% di atas pemasukan`
                  : `${terpakai}% pemasukan sudah terpakai`}
              </p>
            </div>
          ) : (
            <p className="mt-2 text-xs text-inkl">Belum ada pemasukan bulan ini</p>
          )}
        </Statistik>
        <Statistik
          label="Pemasukan"
          nilai={formatRupiah(masuk)}
          titik={WARNA_MASUK}
          kelas="border-r border-garis"
        />
        <Statistik label="Pengeluaran" nilai={formatRupiah(keluar)} titik={WARNA_KELUAR} />
      </section>

      {/* Bar chart pemasukan vs pengeluaran */}
      <section className="kartu p-5 md:p-6">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="judul-kartu">Arus kas</h2>
            <div className="mt-1 flex items-center gap-4 text-xs text-inkl">
              <span className="flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full" style={{ backgroundColor: WARNA_MASUK }} />
                Pemasukan
              </span>
              <span className="flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full" style={{ backgroundColor: WARNA_KELUAR }} />
                Pengeluaran
              </span>
            </div>
          </div>
          <div className="segmen">
            {[
              { id: 'harian', label: 'Harian' },
              { id: 'mingguan', label: 'Mingguan' },
            ].map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => setModeBar(m.id)}
                aria-pressed={modeBar === m.id}
                className={`segmen-item text-xs ${modeBar === m.id ? 'segmen-aktif' : ''}`}
              >
                {m.label}
              </button>
            ))}
          </div>
        </div>

        <div className="h-56 w-full md:h-64">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={grafikBar}
              margin={{ top: 4, right: 0, left: -14, bottom: 0 }}
              barGap={2}
              maxBarSize={modeBar === 'harian' ? 10 : 28}
            >
              <CartesianGrid vertical={false} stroke="#EFEEEA" />
              <XAxis
                dataKey="label"
                tickLine={false}
                axisLine={false}
                tick={{ fontSize: 11, fill: '#8E8D88' }}
                interval={modeBar === 'harian' ? 2 : 0}
                dy={6}
              />
              <YAxis
                tickLine={false}
                axisLine={false}
                tick={{ fontSize: 11, fill: '#8E8D88' }}
                tickFormatter={(v) =>
                  v >= 1000000
                    ? `${(v / 1000000).toLocaleString('id-ID', { maximumFractionDigits: 1 })} jt`
                    : v >= 1000
                      ? `${Math.round(v / 1000)} rb`
                      : v
                }
              />
              <Tooltip content={<TooltipRupiah />} cursor={{ fill: 'rgba(26,26,25,0.04)' }} />
              <Bar
                dataKey="pemasukan"
                name="Pemasukan"
                fill={WARNA_MASUK}
                radius={[3, 3, 0, 0]}
                isAnimationActive={false}
              />
              <Bar
                dataKey="pengeluaran"
                name="Pengeluaran"
                fill={WARNA_KELUAR}
                radius={[3, 3, 0, 0]}
                isAnimationActive={false}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </section>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Donut pengeluaran */}
        <section className="kartu p-5 md:p-6">
          <h2 className="judul-kartu">Pengeluaran per kategori</h2>
          <p className="mt-1 text-xs text-inkl">Ke mana aja duit bulan ini pergi</p>

          {memuat && !data ? (
            <div className="grid h-48 place-items-center text-sm text-inkl">Memuat…</div>
          ) : data?.donut?.length ? (
            <div className="mt-5 flex flex-col items-center gap-6 sm:flex-row sm:items-center">
              <div className="relative h-40 w-40 shrink-0">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={data.donut}
                      dataKey="total"
                      nameKey="kategori"
                      innerRadius="70%"
                      outerRadius="100%"
                      paddingAngle={1.5}
                      stroke="none"
                      isAnimationActive={false}
                    >
                      {data.donut.map((d) => (
                        <Cell key={d.kategori} fill={warnaKategori(d.warna)} />
                      ))}
                    </Pie>
                    <Tooltip content={<TooltipRupiah />} />
                  </PieChart>
                </ResponsiveContainer>
                <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
                  <span className="text-[11px] text-inkl">Total</span>
                  <span className="tabular text-sm font-semibold text-ink">
                    {formatRupiah(data.totalPengeluaran)}
                  </span>
                </div>
              </div>

              <ul className="w-full min-w-0 flex-1 space-y-2.5">
                {data.donut.map((d) => (
                  <li key={d.kategori} className="flex items-center gap-2.5 text-sm">
                    <span
                      className="h-2.5 w-2.5 shrink-0 rounded-sm"
                      style={{ backgroundColor: warnaKategori(d.warna) }}
                    />
                    <span className="min-w-0 flex-1 truncate text-ink">{d.kategori}</span>
                    <span className="tabular shrink-0 text-ink">{formatRupiah(d.total)}</span>
                    <span className="tabular w-9 shrink-0 text-right text-xs text-inkl">
                      {d.persen.toFixed(0)}%
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          ) : (
            <EmptyState
              judul="Belum ada pengeluaran bulan ini"
              pesan="Grafiknya keisi setelah kamu catat pengeluaran pertama."
              aksi={
                <Link to="/transaksi?baru=1" className="tombol-utama">
                  <Ikon nama="tambah" /> Catat pengeluaran
                </Link>
              }
            />
          )}
        </section>

        {/* 5 transaksi terbaru */}
        <section className="kartu p-5 md:p-6">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h2 className="judul-kartu">Transaksi terakhir</h2>
              <p className="mt-1 text-xs text-inkl">Yang paling baru dicatat bulan ini</p>
            </div>
            <Link
              to="/transaksi"
              className="group -mr-2 inline-flex h-8 items-center gap-1 rounded-md px-2 text-xs font-medium text-inkl transition-colors hover:bg-krem hover:text-ink"
            >
              Lihat semua
              <Ikon nama="panahKanan" className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
            </Link>
          </div>

          {!data ? (
            <div className="grid h-24 place-items-center text-sm text-inkl">Memuat…</div>
          ) : belumAdaData ? (
            <EmptyState
              judul="Belum ada transaksi"
              pesan="Isi tanggal, kategori, dan nominal. Udah, gitu aja."
              aksi={
                <Link to="/transaksi?baru=1" className="tombol-utama">
                  <Ikon nama="tambah" /> Catat transaksi
                </Link>
              }
            />
          ) : (
            <ul className="mt-3 divide-y divide-garis">
              {data.terbaru.map((t) => (
                <li key={t.id} className="flex items-center gap-3 py-3 last:pb-0">
                  <AvatarKategori nama={t.kategori} warna={t.warna} />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium text-ink">
                      {t.catatan || t.kategori}
                    </p>
                    <p className="truncate text-xs text-inkl">
                      {t.catatan ? `${t.kategori} · ` : ''}
                      {formatTanggal(t.tanggal)}
                    </p>
                  </div>
                  <span
                    className={`tabular shrink-0 text-sm font-medium ${
                      t.tipe === 'Pemasukan' ? 'text-mintink' : 'text-ink'
                    }`}
                  >
                    {t.tipe === 'Pemasukan' ? '+' : '−'}
                    {formatRupiah(t.nominal)}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}
