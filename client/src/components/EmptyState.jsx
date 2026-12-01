/** Tampilan saat data masih kosong. */
export default function EmptyState({ judul, pesan, aksi }) {
  return (
    <div className="flex flex-col items-center justify-center px-6 py-12 text-center">
      <p className="text-sm font-medium text-ink">{judul}</p>
      {pesan && <p className="mt-1 max-w-xs text-sm leading-relaxed text-inkl">{pesan}</p>}
      {aksi && <div className="mt-5">{aksi}</div>}
    </div>
  );
}
