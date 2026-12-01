import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { api } from '../lib/api.js';
import { formatRupiah, formatTanggal, warnaKategori } from '../lib/format.js';
import Modal from '../components/Modal.jsx';
import EmptyState from '../components/EmptyState.jsx';
import TransaksiForm from '../components/TransaksiForm.jsx';
import { useToast } from '../components/Toast.jsx';
import Ikon from '../components/Ikon.jsx';
import AvatarKategori from '../components/AvatarKategori.jsx';

const FILTER_AWAL = {
  q: '',
  tipe: '',
  kategori: '',
  dari: '',
  ke: '',
  sort: 'tanggal',
  order: 'desc',
};

/** Nama kategori dengan titik warnanya. */
function ChipKategori({ nama, warna }) {
  return (
    <span className="inline-flex max-w-full items-center gap-2 text-sm text-ink" title={nama}>
      <span
        className="h-2 w-2 shrink-0 rounded-full"
        style={{ backgroundColor: warnaKategori(warna) }}
      />
      <span className="truncate">{nama}</span>
    </span>
  );
}

export default function Transaksi() {
  const toast = useToast();
  const [searchParams, setSearchParams] = useSearchParams();

  const [filter, setFilter] = useState(FILTER_AWAL);
  const [cari, setCari] = useState('');
  const [halaman, setHalaman] = useState(1);
  const [data, setData] = useState({ items: [], total: 0, page: 1, totalPages: 1 });
  const [kategoriList, setKategoriList] = useState([]);
  const [memuat, setMemuat] = useState(true);
  const [error, setError] = useState('');

  const [formBuka, setFormBuka] = useState(false);
  const [diedit, setDiedit] = useState(null);
  const [akanHapus, setAkanHapus] = useState(null);
  const [sedangHapus, setSedangHapus] = useState(false);

  const muatKategori = useCallback(async () => {
    try {
      const hasil = await api.daftarKategori();
      setKategoriList(hasil.items);
    } catch (err) {
      toast.error(err.message);
    }
  }, [toast]);

  const muatTransaksi = useCallback(async () => {
    setMemuat(true);
    setError('');
    try {
      const hasil = await api.daftarTransaksi({ ...filter, page: halaman, limit: 10 });
      setData(hasil);
    } catch (err) {
      setError(err.message);
    } finally {
      setMemuat(false);
    }
  }, [filter, halaman]);

  useEffect(() => {
    muatKategori();
  }, [muatKategori]);

  useEffect(() => {
    muatTransaksi();
  }, [muatTransaksi]);

  // Pencarian ditunda sedikit biar nggak nembak API tiap ketukan
  useEffect(() => {
    const t = setTimeout(() => {
      setFilter((f) => (f.q === cari ? f : { ...f, q: cari }));
      setHalaman(1);
    }, 350);
    return () => clearTimeout(t);
  }, [cari]);

  // Tombol "+ Catat" dari halaman lain datang lewat ?baru=1
  const sudahBukaDariUrl = useRef(false);
  useEffect(() => {
    if (searchParams.get('baru') === '1' && !sudahBukaDariUrl.current) {
      sudahBukaDariUrl.current = true;
      setDiedit(null);
      setFormBuka(true);
      setSearchParams({}, { replace: true });
    }
  }, [searchParams, setSearchParams]);

  const ubahFilter = (kunci, nilai) => {
    setFilter((f) => ({ ...f, [kunci]: nilai }));
    setHalaman(1);
  };

  const resetFilter = () => {
    setFilter(FILTER_AWAL);
    setCari('');
    setHalaman(1);
  };

  const toggleSort = (kunci) => {
    setFilter((f) =>
      f.sort === kunci
        ? { ...f, order: f.order === 'asc' ? 'desc' : 'asc' }
        : { ...f, sort: kunci, order: 'desc' },
    );
    setHalaman(1);
  };

  const panahSort = (kunci) => {
    if (filter.sort !== kunci) return 'urut';
    return filter.order === 'asc' ? 'naik' : 'turun';
  };

  const opsiKategoriFilter = useMemo(
    () => kategoriList.filter((k) => (filter.tipe ? k.tipe === filter.tipe : true)),
    [kategoriList, filter.tipe],
  );

  const bukaTambah = () => {
    setDiedit(null);
    setFormBuka(true);
  };

  const bukaEdit = (t) => {
    setDiedit(t);
    setFormBuka(true);
  };

  const setelahSimpan = async () => {
    await Promise.all([muatTransaksi(), muatKategori()]);
  };

  const hapus = async () => {
    if (!akanHapus) return;
    setSedangHapus(true);
    try {
      await api.hapusTransaksi(akanHapus.id);
      toast.sukses('Transaksi dihapus.');
      setAkanHapus(null);
      // Kalau halaman terakhir jadi kosong, mundur satu halaman
      if (data.items.length === 1 && halaman > 1) setHalaman(halaman - 1);
      else await muatTransaksi();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSedangHapus(false);
    }
  };

  const adaFilter =
    filter.q || filter.tipe || filter.kategori || filter.dari || filter.ke;

  const mulai = data.total === 0 ? 0 : (data.page - 1) * data.limit + 1;
  const selesai = Math.min(data.page * data.limit, data.total);

  return (
    <div className="space-y-5">
      <header className="flex items-end justify-between gap-3">
        <div>
          <h1 className="judul-halaman">Transaksi</h1>
          <p className="mt-1 text-sm text-inkl">
            Semua pemasukan dan pengeluaran yang pernah dicatat.
          </p>
        </div>
        <button type="button" onClick={bukaTambah} className="tombol-utama hidden md:inline-flex">
          <Ikon nama="tambah" /> Catat transaksi
        </button>
      </header>

      {/* Filter */}
      <section className="space-y-2">
        <div className="flex gap-2">
          <div className="relative min-w-0 flex-1">
            <Ikon
              nama="cari"
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-inkl"
            />
            <input
              type="search"
              aria-label="Cari transaksi"
              className="input pl-9"
              placeholder="Cari catatan atau kategori…"
              value={cari}
              onChange={(e) => setCari(e.target.value)}
            />
          </div>
          <select
            aria-label="Urutkan"
            className="input w-auto shrink-0"
            value={`${filter.sort}-${filter.order}`}
            onChange={(e) => {
              const [sort, order] = e.target.value.split('-');
              setFilter((f) => ({ ...f, sort, order }));
              setHalaman(1);
            }}
          >
            <option value="tanggal-desc">Tanggal terbaru</option>
            <option value="tanggal-asc">Tanggal terlama</option>
            <option value="nominal-desc">Nominal terbesar</option>
            <option value="nominal-asc">Nominal terkecil</option>
          </select>
        </div>

        <div className="grid grid-cols-2 gap-2 md:grid-cols-4">
          <select
            aria-label="Filter tipe"
            className="input"
            value={filter.tipe}
            onChange={(e) => {
              ubahFilter('tipe', e.target.value);
              ubahFilter('kategori', '');
            }}
          >
            <option value="">Semua tipe</option>
            <option value="Pemasukan">Pemasukan</option>
            <option value="Pengeluaran">Pengeluaran</option>
          </select>

          <select
            aria-label="Filter kategori"
            className="input"
            value={filter.kategori}
            onChange={(e) => ubahFilter('kategori', e.target.value)}
          >
            <option value="">Semua kategori</option>
            {opsiKategoriFilter.map((k) => (
              <option key={k.id} value={k.nama}>
                {k.nama}
              </option>
            ))}
          </select>

          <input
            type="date"
            aria-label="Dari tanggal"
            className="input"
            value={filter.dari}
            onChange={(e) => ubahFilter('dari', e.target.value)}
          />
          <input
            type="date"
            aria-label="Sampai tanggal"
            className="input"
            value={filter.ke}
            onChange={(e) => ubahFilter('ke', e.target.value)}
          />
        </div>

        {adaFilter && (
          <button type="button" onClick={resetFilter} className="tombol h-9 px-2 text-inkl hover:text-ink">
            <Ikon nama="tutup" /> Reset filter
          </button>
        )}
      </section>

      {error && (
        <div className="kartu flex items-center justify-between gap-3 p-4 text-sm text-coralink">
          <span>{error}</span>
          <button type="button" onClick={muatTransaksi} className="tombol-bahaya">
            Coba lagi
          </button>
        </div>
      )}

      {/* Daftar transaksi — kartu di HP, tabel di desktop */}
      <section className="kartu overflow-hidden">
        {memuat && data.items.length === 0 ? (
          <div className="grid h-40 place-items-center text-sm text-inkl">Memuat transaksi…</div>
        ) : data.items.length === 0 ? (
          <EmptyState
            judul={adaFilter ? 'Nggak ada yang cocok' : 'Belum ada transaksi'}
            pesan={
              adaFilter
                ? 'Coba ubah kata kunci atau filternya.'
                : 'Tinggal isi tanggal, kategori, dan nominalnya.'
            }
            aksi={
              adaFilter ? (
                <button type="button" onClick={resetFilter} className="tombol-lembut">
                  Reset filter
                </button>
              ) : (
                <button type="button" onClick={bukaTambah} className="tombol-utama">
                  <Ikon nama="tambah" /> Catat transaksi
                </button>
              )
            }
          />
        ) : (
          <>
            {/* Mobile */}
            <ul className="divide-y divide-garis md:hidden">
              {data.items.map((t) => (
                <li key={t.id} className="flex items-center pr-1">
                  <button
                    type="button"
                    onClick={() => bukaEdit(t)}
                    className="flex min-w-0 flex-1 items-center gap-3 py-3 pl-4 pr-2 text-left transition-colors active:bg-krem"
                    aria-label={`Edit transaksi ${t.catatan || t.kategori}`}
                  >
                    <AvatarKategori nama={t.kategori} warna={t.warna} />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-medium text-ink">
                        {t.catatan || t.kategori}
                      </span>
                      <span className="block truncate text-xs text-inkl">
                        {t.catatan ? `${t.kategori} · ` : ''}
                        {formatTanggal(t.tanggal)}
                      </span>
                    </span>
                    <span
                      className={`tabular shrink-0 text-sm font-medium ${
                        t.tipe === 'Pemasukan' ? 'text-mintink' : 'text-ink'
                      }`}
                    >
                      {t.tipe === 'Pemasukan' ? '+' : '−'}
                      {formatRupiah(t.nominal)}
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setAkanHapus(t)}
                    className="tombol-ikon h-11 w-10 shrink-0 hover:bg-corals hover:text-coralink"
                    aria-label="Hapus transaksi"
                  >
                    <Ikon nama="hapus" />
                  </button>
                </li>
              ))}
            </ul>

            {/* Desktop */}
            <div className="hidden md:block">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-garis bg-krem/60 text-left text-xs text-inkl">
                    <th className="px-5 py-2.5 font-medium">
                      <button
                        type="button"
                        onClick={() => toggleSort('tanggal')}
                        className="inline-flex items-center gap-1 transition-colors hover:text-ink"
                      >
                        Tanggal <Ikon nama={panahSort('tanggal')} className="h-3.5 w-3.5" />
                      </button>
                    </th>
                    <th className="px-3 py-2.5 font-medium">Kategori</th>
                    <th className="px-3 py-2.5 font-medium">Catatan</th>
                    <th className="px-3 py-2.5 text-right font-medium">
                      <button
                        type="button"
                        onClick={() => toggleSort('nominal')}
                        className="inline-flex items-center gap-1 transition-colors hover:text-ink"
                      >
                        Nominal <Ikon nama={panahSort('nominal')} className="h-3.5 w-3.5" />
                      </button>
                    </th>
                    <th className="px-5 py-2.5 text-right font-medium">
                      <span className="sr-only">Aksi</span>
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-garis">
                  {data.items.map((t) => (
                    <tr key={t.id} className="group transition-colors hover:bg-krem/50">
                      <td className="tabular whitespace-nowrap px-5 py-3 text-inkl">
                        {formatTanggal(t.tanggal)}
                      </td>
                      <td className="px-3 py-3">
                        <ChipKategori nama={t.kategori} warna={t.warna} tipe={t.tipe} />
                      </td>
                      <td className="max-w-[16rem] truncate px-3 py-3 text-inkl">
                        {t.catatan || '—'}
                      </td>
                      <td
                        className={`tabular whitespace-nowrap px-3 py-3 text-right font-medium ${
                          t.tipe === 'Pemasukan' ? 'text-mintink' : 'text-ink'
                        }`}
                      >
                        {t.tipe === 'Pemasukan' ? '+' : '−'}
                        {formatRupiah(t.nominal)}
                      </td>
                      <td className="px-5 py-3 text-right">
                        <div className="inline-flex gap-0.5 opacity-60 transition-opacity group-hover:opacity-100 focus-within:opacity-100">
                          <button
                            type="button"
                            onClick={() => bukaEdit(t)}
                            className="tombol-ikon h-8 w-8"
                            title="Edit"
                            aria-label="Edit transaksi"
                          >
                            <Ikon nama="edit" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setAkanHapus(t)}
                            className="tombol-ikon h-8 w-8 hover:bg-corals hover:text-coralink"
                            title="Hapus"
                            aria-label="Hapus transaksi"
                          >
                            <Ikon nama="hapus" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Pagination */}
            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-garis px-4 py-3">
              <p className="text-xs text-inkl">
                Menampilkan {mulai}–{selesai} dari {data.total} transaksi
              </p>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setHalaman((h) => Math.max(1, h - 1))}
                  disabled={data.page <= 1}
                  className="tombol-lembut h-8 px-2.5 text-xs"
                >
                  <Ikon nama="kiri" className="h-3.5 w-3.5" /> Sebelumnya
                </button>
                <span className="tabular px-1 text-xs text-inkl">
                  {data.page} / {data.totalPages}
                </span>
                <button
                  type="button"
                  onClick={() => setHalaman((h) => Math.min(data.totalPages, h + 1))}
                  disabled={data.page >= data.totalPages}
                  className="tombol-lembut h-8 px-2.5 text-xs"
                >
                  Berikutnya <Ikon nama="kanan" className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          </>
        )}
      </section>

      <TransaksiForm
        open={formBuka}
        onClose={() => setFormBuka(false)}
        transaksi={diedit}
        kategoriList={kategoriList}
        onSimpan={setelahSimpan}
      />

      {/* Konfirmasi hapus */}
      <Modal
        open={Boolean(akanHapus)}
        onClose={() => setAkanHapus(null)}
        judul="Hapus transaksi ini?"
        subjudul="Data yang dihapus nggak bisa dibalikin."
        lebar="md:max-w-md"
      >
        {akanHapus && (
          <div className="space-y-4">
            <div className="rounded-lg border border-garis bg-white p-4 text-sm">
              <div className="flex items-center justify-between gap-3">
                <ChipKategori
                  nama={akanHapus.kategori}
                  warna={akanHapus.warna}
                  tipe={akanHapus.tipe}
                />
                <span
                  className={`tabular font-medium ${
                    akanHapus.tipe === 'Pemasukan' ? 'text-mintink' : 'text-ink'
                  }`}
                >
                  {formatRupiah(akanHapus.nominal)}
                </span>
              </div>
              <p className="mt-2 text-xs text-inkl">
                {formatTanggal(akanHapus.tanggal)}
                {akanHapus.catatan ? ` · ${akanHapus.catatan}` : ''}
              </p>
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setAkanHapus(null)}
                className="tombol-lembut flex-1"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={hapus}
                disabled={sedangHapus}
                className="tombol flex-1 bg-coral text-white hover:bg-coralink"
              >
                {sedangHapus ? 'Menghapus…' : 'Ya, hapus'}
              </button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
