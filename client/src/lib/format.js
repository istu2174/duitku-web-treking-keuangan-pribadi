/** Helper format & konstanta tampilan. */

export const NAMA_BULAN = [
  'Januari',
  'Februari',
  'Maret',
  'April',
  'Mei',
  'Juni',
  'Juli',
  'Agustus',
  'September',
  'Oktober',
  'November',
  'Desember',
];

export const NAMA_BULAN_SINGKAT = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'Mei',
  'Jun',
  'Jul',
  'Agu',
  'Sep',
  'Okt',
  'Nov',
  'Des',
];

/** 12 warna kategori (tanpa ungu). */
export const PALET_WARNA = [
  '#10B981',
  '#14B8A6',
  '#06B6D4',
  '#F97316',
  '#3B82F6',
  '#F43F5E',
  '#475569',
  '#A8A29E',
  '#0EA5E9',
  '#F59E0B',
  '#EAB308',
  '#84CC16',
];

/** Palet pastel versi lama, urutannya sejajar dengan PALET_WARNA. */
const PALET_LAMA = [
  '#7ED6B5',
  '#A8E6CF',
  '#9BD9C6',
  '#FF9B85',
  '#FFC9A9',
  '#FFB4A2',
  '#B8A9F0',
  '#D9D2E9',
  '#A5C8F0',
  '#FFD97D',
  '#FFE9A8',
  '#CDEAC0',
];

/** Kategori lama masih menyimpan warna pastel: tampilkan padanannya di palet baru. */
export function warnaKategori(hex = '') {
  const i = PALET_LAMA.indexOf(String(hex).toUpperCase());
  return i === -1 ? hex : PALET_WARNA[i];
}

export function formatRupiah(angka) {
  const n = Number(angka) || 0;
  return `Rp ${new Intl.NumberFormat('id-ID', { maximumFractionDigits: 0 }).format(n)}`;
}

/** Format ribuan tanpa "Rp" — dipakai di input nominal. */
export function formatAngka(angka) {
  const n = Number(angka) || 0;
  return new Intl.NumberFormat('id-ID').format(n);
}

/** Ambil angka murni dari teks berpemisah titik. */
export function keAngka(teks) {
  const bersih = String(teks ?? '').replace(/[^\d]/g, '');
  return bersih ? Number(bersih) : 0;
}

export function hariIni() {
  const d = new Date();
  const bulan = String(d.getMonth() + 1).padStart(2, '0');
  const hari = String(d.getDate()).padStart(2, '0');
  return `${d.getFullYear()}-${bulan}-${hari}`;
}

/** 2026-11-17 -> "17 Nov 2026" */
export function formatTanggal(iso) {
  if (!iso) return '-';
  const [y, m, d] = String(iso).split('-').map(Number);
  if (!y || !m || !d) return iso;
  return `${d} ${NAMA_BULAN_SINGKAT[m - 1]} ${y}`;
}

/** 2026-11-17 -> "Senin, 17 November 2026" */
export function formatTanggalPanjang(iso) {
  if (!iso) return '-';
  const [y, m, d] = String(iso).split('-').map(Number);
  if (!y || !m || !d) return iso;
  const namaHari = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
  const hari = namaHari[new Date(y, m - 1, d).getDay()];
  return `${hari}, ${d} ${NAMA_BULAN[m - 1]} ${y}`;
}

export function kelasNominal(tipe) {
  return tipe === 'Pemasukan' ? 'text-emerald-600' : 'text-coral';
}
