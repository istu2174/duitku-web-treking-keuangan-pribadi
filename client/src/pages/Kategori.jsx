import { useCallback, useEffect, useMemo, useState } from 'react';
import { api } from '../lib/api.js';
import { warnaKategori } from '../lib/format.js';
import Modal from '../components/Modal.jsx';
import EmptyState from '../components/EmptyState.jsx';
import KategoriForm from '../components/KategoriForm.jsx';
import { useToast } from '../components/Toast.jsx';
import Ikon from '../components/Ikon.jsx';

export default function Kategori() {
  const toast = useToast();
  const [daftar, setDaftar] = useState([]);
  const [memuat, setMemuat] = useState(true);
  const [error, setError] = useState('');
  const [tab, setTab] = useState('Pengeluaran');

  const [formBuka, setFormBuka] = useState(false);
  const [diedit, setDiedit] = useState(null);
  const [akanHapus, setAkanHapus] = useState(null);
  const [pindahKe, setPindahKe] = useState('');
  const [sedangHapus, setSedangHapus] = useState(false);

  const muat = useCallback(async () => {
    setMemuat(true);
    setError('');
    try {
      const hasil = await api.daftarKategori();
      setDaftar(hasil.items);
    } catch (err) {
      setError(err.message);
    } finally {
      setMemuat(false);
    }
  }, []);

  useEffect(() => {
    muat();
  }, [muat]);

  const terfilter = useMemo(() => daftar.filter((k) => k.tipe === tab), [daftar, tab]);
  const jumlahPerTipe = useMemo(
    () => ({
      Pemasukan: daftar.filter((k) => k.tipe === 'Pemasukan').length,
      Pengeluaran: daftar.filter((k) => k.tipe === 'Pengeluaran').length,
    }),
    [daftar],
  );

  const tujuanPindah = useMemo(
    () => (akanHapus ? daftar.filter((k) => k.tipe === akanHapus.tipe && k.id !== akanHapus.id) : []),
    [daftar, akanHapus],
  );

  const bukaTambah = () => {
    setDiedit(null);
    setFormBuka(true);
  };

  const bukaEdit = (k) => {
    setDiedit(k);
    setFormBuka(true);
  };

  const bukaHapus = (k) => {
    setAkanHapus(k);
    setPindahKe('');
  };

  const hapus = async () => {
    if (!akanHapus) return;
    setSedangHapus(true);
    try {
      const hasil = await api.hapusKategori(
        akanHapus.id,
        akanHapus.dipakai > 0 ? pindahKe : undefined,
      );
      toast.sukses(
        hasil.dipindahkan > 0
          ? `Kategori dihapus, ${hasil.dipindahkan} transaksi dipindahkan.`
          : 'Kategori dihapus.',
      );
      setAkanHapus(null);
      await muat();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSedangHapus(false);
    }
  };

  return (
    <div className="space-y-5">
      <header className="flex items-end justify-between gap-3">
        <div>
          <h1 className="judul-halaman">Kategori</h1>
          <p className="mt-1 text-sm text-inkl">
            Atur nama dan warna kategori. Transaksi lama ikut menyesuaikan.
          </p>
        </div>
        <button type="button" onClick={bukaTambah} className="tombol-utama">
          <Ikon nama="tambah" /> Kategori
        </button>
      </header>

      {/* Tab tipe */}
      <div className="segmen sm:w-fit">
        {['Pengeluaran', 'Pemasukan'].map((t) => (
          <button
            key={t}
            type="button"
            onClick={() => setTab(t)}
            aria-pressed={tab === t}
            className={`segmen-item px-4 ${tab === t ? 'segmen-aktif' : ''}`}
          >
            {t} <span className="tabular ml-1 text-inkl">{jumlahPerTipe[t]}</span>
          </button>
        ))}
      </div>

      {error && (
        <div className="kartu flex items-center justify-between gap-3 p-4 text-sm text-coralink">
          <span>{error}</span>
          <button type="button" onClick={muat} className="tombol-bahaya">
            Coba lagi
          </button>
        </div>
      )}

      {memuat && daftar.length === 0 ? (
        <div className="kartu grid h-40 place-items-center text-sm text-inkl">Memuat kategori…</div>
      ) : terfilter.length === 0 ? (
        <div className="kartu">
          <EmptyState
            judul={`Belum ada kategori ${tab.toLowerCase()}`}
            pesan="Bikin satu dulu biar bisa dipakai saat mencatat transaksi."
            aksi={
              <button type="button" onClick={bukaTambah} className="tombol-utama">
                <Ikon nama="tambah" /> Kategori {tab.toLowerCase()}
              </button>
            }
          />
        </div>
      ) : (
        <ul className="kartu divide-y divide-garis">
          {terfilter.map((k) => (
            <li key={k.id} className="group flex items-center gap-3 py-2 pl-4 pr-2 sm:pl-5 sm:pr-3">
              <span
                className="h-3 w-3 shrink-0 rounded-full"
                style={{ backgroundColor: warnaKategori(k.warna) }}
              />
              <p className="min-w-0 flex-1 truncate text-sm font-medium text-ink">{k.nama}</p>
              <p className="tabular shrink-0 text-xs text-inkl">
                {k.dipakai > 0 ? `${k.dipakai} transaksi` : 'Belum dipakai'}
              </p>

              <div className="flex shrink-0 gap-0.5 sm:opacity-60 sm:transition-opacity sm:group-hover:opacity-100 sm:focus-within:opacity-100">
                <button
                  type="button"
                  onClick={() => bukaEdit(k)}
                  className="tombol-ikon h-11 w-10"
                  title="Edit kategori"
                  aria-label={`Edit kategori ${k.nama}`}
                >
                  <Ikon nama="edit" />
                </button>
                <button
                  type="button"
                  onClick={() => bukaHapus(k)}
                  className="tombol-ikon h-11 w-10 hover:bg-corals hover:text-coralink"
                  title="Hapus kategori"
                  aria-label={`Hapus kategori ${k.nama}`}
                >
                  <Ikon nama="hapus" />
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}

      <KategoriForm
        open={formBuka}
        onClose={() => setFormBuka(false)}
        kategori={diedit}
        tipeAwal={tab}
        onSimpan={muat}
      />

      {/* Hapus kategori */}
      <Modal
        open={Boolean(akanHapus)}
        onClose={() => setAkanHapus(null)}
        judul={`Hapus kategori "${akanHapus?.nama ?? ''}"?`}
        subjudul={
          akanHapus?.dipakai > 0
            ? 'Kategori ini masih dipakai. Pindahkan transaksinya dulu.'
            : 'Kategori ini belum dipakai transaksi mana pun.'
        }
        lebar="md:max-w-md"
      >
        {akanHapus && (
          <div className="space-y-4">
            {akanHapus.dipakai > 0 ? (
              <>
                <div className="flex gap-2.5 rounded-lg bg-kunings p-4 text-sm text-amberink">
                  <Ikon nama="peringatan" className="mt-0.5 h-4 w-4 shrink-0" />
                  <span>
                  Ada <b>{akanHapus.dipakai} transaksi</b> yang masih pakai kategori ini.
                  Pilih kategori tujuan biar catatannya nggak hilang.
                  </span>
                </div>

                {tujuanPindah.length === 0 ? (
                  <p className="rounded-lg bg-corals px-4 py-3 text-sm text-coralink">
                    Belum ada kategori {akanHapus.tipe.toLowerCase()} lain. Bikin kategori baru
                    dulu, baru hapus yang ini.
                  </p>
                ) : (
                  <div>
                    <label className="label" htmlFor="pindah-ke">
                      Pindahkan transaksi ke
                    </label>
                    <select
                      id="pindah-ke"
                      className="input"
                      value={pindahKe}
                      onChange={(e) => setPindahKe(e.target.value)}
                    >
                      <option value="">— pilih kategori —</option>
                      {tujuanPindah.map((k) => (
                        <option key={k.id} value={k.id}>
                          {k.nama}
                        </option>
                      ))}
                    </select>
                  </div>
                )}
              </>
            ) : (
              <p className="rounded-lg border border-garis bg-white p-4 text-sm text-inkl">
                Setelah dihapus, kategori ini nggak bisa dipakai lagi saat mencatat transaksi.
              </p>
            )}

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
                disabled={
                  sedangHapus || (akanHapus.dipakai > 0 && (!pindahKe || tujuanPindah.length === 0))
                }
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
