/** Ikon garis 24px (gaya Lucide), digambar inline supaya tanpa dependensi tambahan. */
const PATH = {
  beranda: 'M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1z',
  transaksi: 'M7 3h10a1 1 0 0 1 1 1v17l-3-2-3 2-3-2-3 2V4a1 1 0 0 1 1-1zM9 8h6M9 12h6',
  kategori: 'M3 12V4a1 1 0 0 1 1-1h8l9 9-9 9zM8 8h.01',
  unduh: 'M12 4v11m0 0-4-4m4 4 4-4M4 20h16',
  unggah: 'M12 15V4m0 0L8 8m4-4 4 4M4 20h16',
  akun: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21a8 8 0 0 1 16 0',
  awan: 'M7 18a5 5 0 1 1 .9-9.9A6 6 0 0 1 19 10a4 4 0 0 1-1 8z',
  tambah: 'M12 5v14M5 12h14',
  cari: 'M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14zM21 21l-4.3-4.3',
  edit: 'M4 20h4L19 9l-4-4L4 16zM13.5 6.5l4 4',
  hapus: 'M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3',
  tutup: 'M6 6l12 12M18 6 6 18',
  kiri: 'M15 6l-6 6 6 6',
  kanan: 'M9 6l6 6-6 6',
  panahKanan: 'M5 12h14m0 0-5-5m5 5-5 5',
  naik: 'M12 19V5m0 0-6 6m6-6 6 6',
  turun: 'M12 5v14m0 0-6-6m6 6 6-6',
  urut: 'M8 9l4-4 4 4M8 15l4 4 4-4',
  peringatan: 'M12 9v4m0 4h.01M10.3 3.9 2.4 18a2 2 0 0 0 1.7 3h15.8a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z',
  cek: 'M5 12l5 5L20 7',
};

export default function Ikon({ nama, className = 'h-4 w-4', ...props }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
      {...props}
    >
      <path d={PATH[nama]} />
    </svg>
  );
}
