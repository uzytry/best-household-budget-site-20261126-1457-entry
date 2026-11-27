# DompetKeluarga — Perencana Anggaran Rumah Tangga

[![make.fun · best-household-budget-site-20261126-1457](https://make.fun/badge/best-household-budget-site-20261126-1457.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)
[![rank](https://make.fun/badge/best-household-budget-site-20261126-1457/uzytry/best-household-budget-site-20261126-1457-entry/rank.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)
[![reward](https://make.fun/badge/best-household-budget-site-20261126-1457/uzytry/best-household-budget-site-20261126-1457-entry/reward.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)

DompetKeluarga adalah situs statis untuk merencanakan anggaran satu keluarga — jalan
offline di peramban desktop maupun ponsel, tanpa satu pun permintaan jaringan, dan
datanya tersimpan di perangkat pengguna sendiri (localStorage).

## Yang bisa dilakukan

- **Ringkasan** — pemasukan bulanan, total belanja, sisa, dan tabungan dalam kartu
  angka besar; donat pembagian pengeluaran dan batang kategori terbesar.
- **Kategori** — geser atau ketik jumlah tiap pos (sewa, makan, transport, tagihan,
  pendidikan, hiburan, kesehatan, tabungan, lain-lain); tambah kategori sendiri
  atau hapus yang tidak dipakai; total dan sisa selalu mengikuti.
- **Mode Hemat** — pilih seberapa besar tiap pos dipangkas (0–50%) dan lihat
  langsung hemat per bulan dan per tahun, lalu terapkan pemotongan ke anggaran.
- **Rencana 50/30/20** — bandingkan kelompok kebutuhan / keinginan / tabungan
  dengan target 50/30/20, beserta rekomendasi yang dihitung dari angka sendiri.

Contoh awal memakai keluarga berpendapatan Rp8.000.000 per bulan — realistis,
bisa diubah seluruhnya, dan bisa dikembalikan kapan saja.

## Cara menjalankan

```sh
node serve.ts            # lalu buka http://localhost:8080
```

Atau sajikan folder `app/` dengan server statis apa pun (akar server = `app/`).
Tidak ada build step dan tidak ada dependensi luar.

## Struktur source

- `app/index.html` — kerangka halaman dan navigasi
- `app/main.js` — router hash, state, dan semua interaksi
- `app/views.js` — keempat halaman dan perhitungan turunannya
- `app/data.js` — data contoh dan penyimpanan localStorage
- `app/format.js` — pemformat Rupiah dan persen
- `app/charts.js` — donat dan batang SVG yang digambar sendiri
- `app/style.css` — seluruh tampilan, termasuk layout ponsel
- `main.ts` — program penyerahan (menyalin `app/` + `screenshots/`, menulis `dossier.json`)
- `shots.json` — definisi 4 tangkapan layar (lihat `CAPTURE.md`)

## Lisensi

MIT — lihat `LICENSE`.
