// format.js — pemformat angka Rupiah dan persen untuk seluruh situs.
// Satu tugas: semua tampilan angka konsisten (titik ribuan, tanpa desimal
// untuk Rupiah, satu desimal untuk persen).

export function formatRupiah(amount) {
  const value = Math.round(Number(amount) || 0);
  return 'Rp' + value.toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');
}

// Versi singkat untuk label grafik: 2,4 jt / 800 rb.
export function formatShort(amount) {
  const value = Math.round(Number(amount) || 0);
  if (value >= 1000000) {
    const millions = value / 1000000;
    const text = millions % 1 === 0 ? String(millions) : millions.toFixed(1).replace('.', ',');
    return text + ' jt';
  }
  if (value >= 1000) {
    return Math.round(value / 1000) + ' rb';
  }
  return String(value);
}

export function formatPercent(part, whole) {
  if (!whole) return '0,0%';
  const pct = (part / whole) * 100;
  return pct.toFixed(1).replace('.', ',') + '%';
}

export function parseAmount(text) {
  const digits = String(text).replace(/[^0-9]/g, '');
  const value = parseInt(digits, 10);
  return Number.isFinite(value) ? value : 0;
}
