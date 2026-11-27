// data.js — data contoh dan penyimpanan anggaran DompetKeluarga.
// Satu tugas: memegang bentuk data (state) dan contoh realistisnya,
// plus baca/tulis localStorage. Semua angka dalam Rupiah (integer).

export const STORAGE_KEY = 'dompetkeluarga-v1';

// Tipe kategori: kebutuhan (needs), keinginan (wants), tabungan (savings).
// Aturan 50/30/20 membandingkan ketiga kelompok ini dengan pemasukan.
export const TYPE_LABELS = {
  kebutuhan: 'Kebutuhan',
  keinginan: 'Keinginan',
  tabungan: 'Tabungan',
};

export const TYPE_TARGETS = {
  kebutuhan: 50,
  keinginan: 30,
  tabungan: 20,
};

// Contoh realistis: keluarga 4 orang di kota, pemasukan Rp8.000.000/bulan.
// Jumlah kategori = 2.000.000 + 1.800.000 + 800.000 + 700.000 + 900.000
//   + 400.000 + 300.000 + 800.000 + 300.000 = 8.000.000 (pas, sisa 0).
export function sampleState() {
  return {
    income: 8000000,
    categories: [
      { id: 'sewa', name: 'Sewa rumah', type: 'kebutuhan', amount: 2000000 },
      { id: 'makan', name: 'Makan & dapur', type: 'kebutuhan', amount: 1800000 },
      { id: 'transport', name: 'Transport', type: 'kebutuhan', amount: 800000 },
      { id: 'tagihan', name: 'Listrik, air & internet', type: 'kebutuhan', amount: 700000 },
      { id: 'pendidikan', name: 'Pendidikan anak', type: 'kebutuhan', amount: 900000 },
      { id: 'hiburan', name: 'Hiburan & jajan', type: 'keinginan', amount: 400000 },
      { id: 'kesehatan', name: 'Kesehatan', type: 'kebutuhan', amount: 300000 },
      { id: 'tabungan', name: 'Tabungan & dana darurat', type: 'tabungan', amount: 800000 },
      { id: 'lain', name: 'Lain-lain', type: 'keinginan', amount: 300000 },
    ],
  };
}

export function loadState() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return sampleState();
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed.income !== 'number' || !Array.isArray(parsed.categories)) {
      return sampleState();
    }
    return parsed;
  } catch (_error) {
    return sampleState();
  }
}

export function saveState(state) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch (_error) {
    // Penyimpanan penuh atau diblokir: situs tetap jalan di memori.
  }
}

export function resetState() {
  try {
    window.localStorage.removeItem(STORAGE_KEY);
  } catch (_error) {
    // Abaikan: state contoh tetap dipakai.
  }
  return sampleState();
}
