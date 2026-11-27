// views.js — halaman-halaman situs (ringkasan, kategori, mode hemat, rencana).
// Satu tugas: mengubah state menjadi HTML tiap halaman dan menghitung angka
// turunannya (total, sisa, kelompok 50/30/20, rekomendasi). Semua angka
// dihitung dari state yang sama, jadi total selalu konsisten.

import { formatRupiah, formatShort, formatPercent } from './format.js';
import { TYPE_LABELS, TYPE_TARGETS } from './data.js';
import { donutChart, donutLegend, barList } from './charts.js';

export function totalSpent(state) {
  return state.categories.reduce((sum, cat) => sum + cat.amount, 0);
}

export function remaining(state) {
  return state.income - totalSpent(state);
}

export function groupTotals(state) {
  const groups = { kebutuhan: 0, keinginan: 0, tabungan: 0 };
  for (const cat of state.categories) {
    groups[cat.type] = (groups[cat.type] || 0) + cat.amount;
  }
  return groups;
}

function escapeHtml(text) {
  return String(text)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

// Halaman ringkasan: kartu angka besar, donat, batang per kategori,
// dan kilas aturan 50/30/20.
export function viewDashboard(state) {
  const spent = totalSpent(state);
  const left = remaining(state);
  const groups = groupTotals(state);
  const savings = groups.tabungan;
  const sorted = [...state.categories].sort((a, b) => b.amount - a.amount);
  const leftClass = left < 0 ? 'stat-bad' : 'stat-good';
  const leftLabel = left < 0 ? 'Melebihi pemasukan' : 'Sisa bulan ini';
  return ''
    + '<section class="page-head">'
    + '<h1>Ringkasan anggaran</h1>'
    + '<p class="lede">Satu layar untuk melihat ke mana perginya uang keluarga bulan ini — '
    + 'dan berapa yang masih tersisa.</p>'
    + '</section>'
    + '<section class="income-row card">'
    + '<label for="income-input">Pemasukan bulanan keluarga</label>'
    + '<div class="income-edit"><span>Rp</span>'
    + '<input id="income-input" type="number" min="0" step="50000" value="' + state.income + '" data-action="income" />'
    + '<button class="btn" data-action="save-income" type="button">Simpan</button></div>'
    + '<p class="hint">Ubah angkanya lalu tekan Simpan — semua grafik dan persen di situs ini ikut berubah.</p>'
    + '</section>'
    + '<section class="stats">'
    + '<div class="stat card"><span class="stat-label">Pemasukan</span><strong>' + formatRupiah(state.income) + '</strong></div>'
    + '<div class="stat card"><span class="stat-label">Total belanja</span><strong>' + formatRupiah(spent) + '</strong><span class="stat-sub">' + formatPercent(spent, state.income) + ' dari pemasukan</span></div>'
    + '<div class="stat card ' + leftClass + '"><span class="stat-label">' + leftLabel + '</span><strong>' + formatRupiah(left) + '</strong><span class="stat-sub">' + formatPercent(left, state.income) + ' dari pemasukan</span></div>'
    + '<div class="stat card"><span class="stat-label">Ditabung</span><strong>' + formatRupiah(savings) + '</strong><span class="stat-sub">' + formatPercent(savings, state.income) + ' dari pemasukan</span></div>'
    + '</section>'
    + '<section class="two-col">'
    + '<div class="card chart-card"><h2>Ke mana uang pergi</h2>' + donutChart(sorted, spent) + donutLegend(sorted, spent) + '</div>'
    + '<div class="card"><h2>Kategori terbesar</h2>' + barList(sorted.slice(0, 6), spent)
    + '<p class="hint">Tiga kategori terbesar memakan '
    + formatPercent(sorted.slice(0, 3).reduce((s, c) => s + c.amount, 0), spent)
    + ' dari seluruh belanja.</p>'
    + '<p><a class="btn" href="#/kategori">Atur kategori &rarr;</a></p></div>'
    + '</section>'
    + '<section class="card rule-strip"><h2>Aturan 50/30/20 sekilas</h2>'
    + '<p>Kebutuhan <strong>' + formatPercent(groups.kebutuhan, state.income) + '</strong> (target 50%) · '
    + 'Keinginan <strong>' + formatPercent(groups.keinginan, state.income) + '</strong> (target 30%) · '
    + 'Tabungan <strong>' + formatPercent(groups.tabungan, state.income) + '</strong> (target 20%).</p>'
    + '<p><a href="#/rencana">Lihat rencana lengkap &rarr;</a> &nbsp;·&nbsp; <a href="#/hemat">Coba mode hemat &rarr;</a></p>'
    + '</section>';
}

// Halaman kategori: geser dan ketik tiap pos, tambah atau hapus kategori,
// kembali ke contoh bila berantakan.
export function viewCategories(state) {
  const spent = totalSpent(state);
  const left = remaining(state);
  const maxAmount = Math.max(state.income, ...state.categories.map((c) => c.amount), 1);
  const rows = state.categories.map((cat) => (
    '<li class="cat-row card" data-id="' + cat.id + '">'
    + '<div class="cat-info"><strong>' + escapeHtml(cat.name) + '</strong>'
    + '<span class="tag tag-' + cat.type + '">' + TYPE_LABELS[cat.type] + '</span></div>'
    + '<input type="range" min="0" max="' + maxAmount + '" step="50000" value="' + cat.amount + '" data-action="slider" aria-label="Jumlah ' + escapeHtml(cat.name) + '" />'
    + '<div class="cat-amount"><span>Rp</span>'
    + '<input type="number" min="0" step="50000" value="' + cat.amount + '" data-action="amount" aria-label="Jumlah rupiah ' + escapeHtml(cat.name) + '" />'
    + '<span class="cat-pct">' + formatPercent(cat.amount, state.income) + '</span>'
    + '<button class="btn btn-danger" data-action="remove" type="button">Hapus</button></div>'
    + '</li>'
  )).join('');
  return ''
    + '<section class="page-head">'
    + '<h1>Kategori pengeluaran</h1>'
    + '<p class="lede">Geser atau ketik jumlah tiap pos. Total dan sisa di bawah selalu mengikuti — '
    + 'tidak ada angka yang perlu dihitung sendiri.</p>'
    + '</section>'
    + '<section class="totals-bar card"><span>Total belanja <strong>' + formatRupiah(spent) + '</strong></span>'
    + '<span>Sisa <strong class="' + (left < 0 ? 'neg' : 'pos') + '">' + formatRupiah(left) + '</strong></span>'
    + '<span>dari pemasukan <strong>' + formatRupiah(state.income) + '</strong></span></section>'
    + '<ul class="cat-list">' + rows + '</ul>'
    + '<section class="card add-cat"><h2>Tambah kategori sendiri</h2>'
    + '<div class="add-form">'
    + '<input id="new-name" type="text" placeholder="Nama kategori, mis. Langganan streaming" maxlength="60" />'
    + '<select id="new-type" aria-label="Jenis kategori">'
    + '<option value="kebutuhan">Kebutuhan</option>'
    + '<option value="keinginan">Keinginan</option>'
    + '<option value="tabungan">Tabungan</option>'
    + '</select>'
    + '<input id="new-amount" type="number" min="0" step="50000" value="100000" aria-label="Jumlah awal" />'
    + '<button class="btn btn-primary" data-action="add" type="button">Tambah</button>'
    + '</div>'
    + '<p class="hint">Kategori buatanmu tersimpan bersama yang lain dan ikut masuk grafik, mode hemat, dan rencana 50/30/20.</p>'
    + '</section>'
    + '<p><button class="btn" data-action="reset" type="button">Kembali ke contoh awal</button></p>';
}

// Halaman mode hemat: pilih seberapa besar tiap pos dipangkas, lihat langsung
// berapa rupiah yang terkumpul per bulan dan per tahun, lalu terapkan.
// `cuts` adalah peta id kategori -> persen potong (0-50).
export function viewSavings(state, cuts) {
  const trimmable = state.categories.filter((cat) => cat.type !== 'tabungan');
  let monthlySave = 0;
  const rows = trimmable.map((cat) => {
    const cut = cuts[cat.id] || 0;
    const saved = Math.round((cat.amount * cut) / 100);
    monthlySave += saved;
    const after = cat.amount - saved;
    return '<li class="cat-row card" data-id="' + cat.id + '">'
      + '<div class="cat-info"><strong>' + escapeHtml(cat.name) + '</strong>'
      + '<span class="tag tag-' + cat.type + '">' + TYPE_LABELS[cat.type] + '</span>'
      + '<span class="cat-pct">sekarang ' + formatRupiah(cat.amount) + '</span></div>'
      + '<label class="cut-label">Potong <output>' + cut + '%</output></label>'
      + '<input type="range" min="0" max="50" step="5" value="' + cut + '" data-action="cut" aria-label="Potong ' + escapeHtml(cat.name) + '" />'
      + '<div class="cat-amount"><span>Jadi ' + formatRupiah(after) + '</span>'
      + '<span class="save-chip">hemat ' + formatRupiah(saved) + '/bln</span></div>'
      + '</li>';
  }).join('');
  return ''
    + '<section class="page-head">'
    + '<h1>Mode hemat</h1>'
    + '<p class="lede">Tidak perlu memangkas semuanya. Geser beberapa pos saja dan lihat '
    + 'berapa yang terkumpul — kecil-kecil, tapi nyata setiap bulan.</p>'
    + '</section>'
    + '<section class="stats">'
    + '<div class="stat card"><span class="stat-label">Hemat per bulan</span><strong>' + formatRupiah(monthlySave) + '</strong></div>'
    + '<div class="stat card"><span class="stat-label">Hemat per tahun</span><strong>' + formatRupiah(monthlySave * 12) + '</strong><span class="stat-sub">bila pemotongan dipertahankan 12 bulan</span></div>'
    + '<div class="stat card"><span class="stat-label">Tabungan jadi</span><strong>' + formatRupiah(groupTotals(state).tabungan + monthlySave) + '</strong><span class="stat-sub">per bulan setelah diterapkan</span></div>'
    + '</section>'
    + '<ul class="cat-list">' + rows + '</ul>'
    + '<p class="hint">Tabungan tidak bisa dipangkas di sini — mode hemat memotong belanja, bukan tabungan.</p>'
    + '<p><button class="btn btn-primary" data-action="apply-cuts" type="button">Terapkan pemotongan ke anggaran</button></p>';
}

// Halaman rencana 50/30/20: bandingkan kelompok nyata dengan target,
// lalu beri rekomendasi yang dihitung dari angka pengguna sendiri.
export function viewPlan(state) {
  const groups = groupTotals(state);
  const income = state.income;
  const keys = ['kebutuhan', 'keinginan', 'tabungan'];
  const bars = keys.map((key) => {
    const actual = income ? (groups[key] / income) * 100 : 0;
    const target = TYPE_TARGETS[key];
    const diff = actual - target;
    const diffText = diff > 0.5
      ? formatPercent(Math.abs(diff * income / 100), income) + ' di atas target'
      : diff < -0.5
        ? formatPercent(Math.abs(diff * income / 100), income) + ' di bawah target'
        : 'tepat di target';
    return '<div class="plan-row card"><div class="plan-head"><strong>' + TYPE_LABELS[key] + '</strong>'
      + '<span>' + formatRupiah(groups[key]) + ' · ' + formatPercent(groups[key], income) + '</span></div>'
      + '<div class="plan-bars">'
      + '<div class="plan-bar"><span class="plan-bar-label">Nyata</span><span class="bar-track"><span class="bar-fill" style="width:' + Math.min(actual, 100).toFixed(1) + '%"></span></span><span>' + actual.toFixed(1).replace('.', ',') + '%</span></div>'
      + '<div class="plan-bar"><span class="plan-bar-label">Target</span><span class="bar-track"><span class="bar-fill bar-target" style="width:' + target + '%"></span></span><span>' + target + '%</span></div>'
      + '</div><p class="hint">' + diffText + '.</p></div>';
  }).join('');

  const tips = [];
  const needsPct = income ? (groups.kebutuhan / income) * 100 : 0;
  const wantsPct = income ? (groups.keinginan / income) * 100 : 0;
  const savePct = income ? (groups.tabungan / income) * 100 : 0;
  if (needsPct > 55) {
    const biggestNeed = [...state.categories].filter((c) => c.type === 'kebutuhan').sort((a, b) => b.amount - a.amount)[0];
    tips.push('Kebutuhanmu ' + needsPct.toFixed(0) + '% — di atas 50%. Pos terbesarnya ' + (biggestNeed ? biggestNeed.name + ' (' + formatRupiah(biggestNeed.amount) + ')' : 'belum ada') + '. Coba mode hemat untuk memangkas 10–20% dari pos itu dulu.');
  }
  if (wantsPct > 30) {
    tips.push('Keinginanmu ' + wantsPct.toFixed(0) + '% — di atas 30%. Tunda satu langganan atau jadwal jajan, dan pindahkan selisihnya ke tabungan.');
  }
  if (savePct < 20) {
    tips.push('Tabunganmu ' + savePct.toFixed(0) + '% — di bawah 20%. Targetkan ' + formatRupiah(Math.round(income * 0.2)) + ' per bulan; mode hemat menunjukkan dari mana selisihnya bisa diambil.');
  }
  if (!tips.length) {
    tips.push('Anggaranmu sudah mengikuti 50/30/20 dengan baik. Pertahankan, dan tinjau lagi tiap gajian bila ada pos yang berubah.');
  }
  tips.push('Bayar tabungan di awal gajian (autodebet), bukan dari sisa — sisa hampir selalu habis tanpa terasa.');
  return ''
    + '<section class="page-head">'
    + '<h1>Rencana 50/30/20</h1>'
    + '<p class="lede">Aturan sederhana yang dipakai banyak keluarga: 50% pemasukan untuk kebutuhan, '
    + '30% untuk keinginan, 20% untuk tabungan. Ini posisimu sekarang.</p>'
    + '</section>'
    + bars
    + '<section class="card"><h2>Yang bisa dilakukan bulan ini</h2><ol class="tips">'
    + tips.map((tip) => '<li>' + escapeHtml(tip) + '</li>').join('')
    + '</ol></section>'
    + '<p><a class="btn" href="#/hemat">Buka mode hemat &rarr;</a></p>';
}
