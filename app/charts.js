// charts.js — grafik SVG yang digambar sendiri (tanpa library luar).
// Satu tugas: mengubah angka kategori menjadi donat dan batang yang bisa
// dibaca sekilas. Semua warna berasal dari satu palet tetap per kategori.

import { formatPercent, formatShort } from './format.js';

export const PALETTE = [
  '#0f766e', '#d97706', '#2563eb', '#7c3aed', '#db2777',
  '#65a30d', '#0891b2', '#b45309', '#4d7c0f', '#be185d',
  '#0369a1', '#a16207', '#6d28d9', '#0d9488', '#c2410c',
];

export function colorFor(index) {
  return PALETTE[index % PALETTE.length];
}

function polarToCartesian(cx, cy, radius, angleDegrees) {
  const angle = ((angleDegrees - 90) * Math.PI) / 180;
  return {
    x: cx + radius * Math.cos(angle),
    y: cy + radius * Math.sin(angle),
  };
}

function donutSlicePath(cx, cy, outerRadius, innerRadius, startAngle, endAngle) {
  const largeArc = endAngle - startAngle > 180 ? 1 : 0;
  const outerStart = polarToCartesian(cx, cy, outerRadius, startAngle);
  const outerEnd = polarToCartesian(cx, cy, outerRadius, endAngle);
  const innerEnd = polarToCartesian(cx, cy, innerRadius, endAngle);
  const innerStart = polarToCartesian(cx, cy, innerRadius, startAngle);
  return [
    'M', outerStart.x.toFixed(2), outerStart.y.toFixed(2),
    'A', outerRadius, outerRadius, 0, largeArc, 1, outerEnd.x.toFixed(2), outerEnd.y.toFixed(2),
    'L', innerEnd.x.toFixed(2), innerEnd.y.toFixed(2),
    'A', innerRadius, innerRadius, 0, largeArc, 0, innerStart.x.toFixed(2), innerStart.y.toFixed(2),
    'Z',
  ].join(' ');
}

// Donat pembagian pengeluaran. Kategori bernilai 0 dilewati; bila total 0,
// digambar lingkaran abu-abu penuh dengan pesan "belum ada pengeluaran".
export function donutChart(categories, total) {
  const size = 260;
  const cx = size / 2;
  const cy = size / 2;
  const outer = 120;
  const inner = 74;
  if (!total) {
    return '<svg class="donut" viewBox="0 0 260 260" role="img" aria-label="Belum ada pengeluaran">'
      + '<circle cx="130" cy="130" r="97" fill="none" stroke="#e2e8f0" stroke-width="46" />'
      + '<text x="130" y="126" text-anchor="middle" class="donut-center-label">Belum ada</text>'
      + '<text x="130" y="148" text-anchor="middle" class="donut-center-label">pengeluaran</text>'
      + '</svg>';
  }
  let angle = 0;
  const slices = categories
    .filter((cat) => cat.amount > 0)
    .map((cat, index) => {
      const span = (cat.amount / total) * 360;
      const path = donutSlicePath(cx, cy, outer, inner, angle, angle + span);
      angle += span;
      const label = cat.name + ': ' + formatPercent(cat.amount, total);
      return '<path d="' + path + '" fill="' + colorFor(index) + '"><title>' + label + '</title></path>';
    })
    .join('');
  return '<svg class="donut" viewBox="0 0 260 260" role="img" aria-label="Donat pembagian pengeluaran">'
    + slices
    + '<text x="130" y="124" text-anchor="middle" class="donut-center-label">Total belanja</text>'
    + '<text x="130" y="148" text-anchor="middle" class="donut-center-value">' + formatShort(total) + '</text>'
    + '</svg>';
}

// Batang horizontal per kategori: panjang sebanding dengan pangsa dari total.
// Dipakai di ringkasan dan di halaman rencana 50/30/20.
export function barList(rows, total) {
  if (!rows.length) return '<p class="empty-note">Belum ada kategori.</p>';
  return '<ul class="bars">'
    + rows.map((row, index) => {
      const pct = total ? (row.amount / total) * 100 : 0;
      return '<li class="bar-row">'
        + '<span class="bar-dot" style="background:' + colorFor(index) + '"></span>'
        + '<span class="bar-name">' + row.name + '</span>'
        + '<span class="bar-track"><span class="bar-fill" style="width:' + pct.toFixed(1) + '%;background:' + colorFor(index) + '"></span></span>'
        + '<span class="bar-value">' + formatShort(row.amount) + '</span>'
        + '<span class="bar-pct">' + formatPercent(row.amount, total) + '</span>'
        + '</li>';
    }).join('')
    + '</ul>';
}

// Legenda donat: titik warna + nama + jumlah + persen.
export function donutLegend(categories, total) {
  return '<ul class="legend">'
    + categories.map((cat, index) => (
      '<li><span class="bar-dot" style="background:' + colorFor(index) + '"></span>'
      + '<span class="legend-name">' + cat.name + '</span>'
      + '<span class="legend-value">' + formatShort(cat.amount) + ' · ' + formatPercent(cat.amount, total) + '</span></li>'
    )).join('')
    + '</ul>';
}
