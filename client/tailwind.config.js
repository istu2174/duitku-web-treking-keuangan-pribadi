/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        // Palet netral Duitku: abu-abu hangat + hijau (masuk) & merah (keluar).
        // Nama token lama dipertahankan supaya semua komponen ikut berubah dari sini.
        krem: '#F5F5F3', // latar halus, hover, garis pemisah
        garis: '#E7E6E2', // border kartu & input
        mint: '#0F9F6E',
        mints: '#E8F6EF',
        coral: '#E5484D',
        corals: '#FDEDED',
        lavender: '#1A1A19', // dulu aksen ungu, sekarang netral (fokus, aktif)
        lavenders: '#EFEFEC',
        kuning: '#E5A000',
        kunings: '#FDF6E3',
        ink: '#1A1A19',
        inkl: '#6F6E69',
        // Versi gelap untuk teks di atas latar tipis (kontras aman)
        coralink: '#C2292E',
        mintink: '#0B7A54',
        lavenderink: '#1A1A19',
        amberink: '#8A5A00',
      },
      fontFamily: {
        sans: ['Geist', 'Inter', 'Segoe UI', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        lembut: '0 1px 2px rgba(26, 26, 25, 0.04)',
        naik: '0 12px 32px -8px rgba(26, 26, 25, 0.16), 0 2px 6px rgba(26, 26, 25, 0.05)',
        tombol: 'none',
      },
      borderRadius: {
        '4xl': '1.25rem',
      },
      keyframes: {
        muncul: {
          '0%': { opacity: '0', transform: 'translateY(6px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        pudar: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
      },
      animation: {
        muncul: 'muncul 0.18s ease-out',
        pudar: 'pudar 0.15s ease-out',
      },
    },
  },
  plugins: [],
};
