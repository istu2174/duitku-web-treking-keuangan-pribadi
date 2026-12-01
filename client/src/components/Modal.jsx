import { useEffect } from 'react';
import { createPortal } from 'react-dom';
import Ikon from './Ikon.jsx';

/** Modal serbaguna: di HP muncul sebagai bottom sheet, di desktop sebagai kartu tengah. */
export default function Modal({ open, onClose, judul, subjudul, children, lebar = 'md:max-w-lg' }) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e) => {
      if (e.key === 'Escape') onClose?.();
    };
    document.addEventListener('keydown', onKey);
    const overflowLama = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = overflowLama;
    };
  }, [open, onClose]);

  if (!open) return null;

  return createPortal(
    <div className="fixed inset-0 z-50 flex items-end justify-center md:items-center">
      <div
        className="animate-pudar absolute inset-0 bg-ink/30"
        onClick={onClose}
        aria-hidden="true"
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-label={judul}
        className={`animate-muncul relative max-h-[92vh] w-full overflow-y-auto rounded-t-2xl border border-garis bg-white p-5 shadow-naik md:rounded-2xl md:p-6 ${lebar}`}
      >
        <div className="mb-4 flex items-start justify-between gap-4">
          <div>
            <h2 className="text-base font-semibold tracking-tight text-ink">{judul}</h2>
            {subjudul && <p className="mt-1 text-sm text-inkl">{subjudul}</p>}
          </div>
          <button
            type="button"
            onClick={onClose}
            className="tombol-ikon -mr-2 -mt-1 shrink-0"
            aria-label="Tutup"
          >
            <Ikon nama="tutup" />
          </button>
        </div>
        {children}
      </div>
    </div>,
    document.body,
  );
}
