import { warnaKategori } from '../lib/format.js';

/** Huruf depan kategori di kotak berwarna tipis. */
export default function AvatarKategori({ nama, warna }) {
  const w = warnaKategori(warna);
  return (
    <span
      className="grid h-9 w-9 shrink-0 place-items-center rounded-lg text-sm font-semibold"
      style={{ backgroundColor: `${w}1F`, color: w }}
      aria-hidden="true"
    >
      {String(nama).trim().charAt(0).toUpperCase()}
    </span>
  );
}
