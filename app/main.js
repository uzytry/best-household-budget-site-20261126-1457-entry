// main.js — titik masuk situs: router hash, state, dan semua interaksi.
// Satu tugas: menghubungkan klik/ketik pengguna ke state, menyimpan ke
// localStorage, lalu menggambar ulang halaman yang sedang dibuka.

import { loadState, saveState, resetState, sampleState } from './data.js';
import { parseAmount, formatRupiah, formatPercent } from './format.js';
import { viewDashboard, viewCategories, viewSavings, viewPlan } from './views.js';

let state = loadState();
let cuts = {};

const viewRoot = document.getElementById('view');
const navLinks = Array.from(document.querySelectorAll('.nav-link'));

function currentRoute() {
  const hash = window.location.hash || '#/';
  if (hash.startsWith('#/kategori')) return 'kategori';
  if (hash.startsWith('#/hemat')) return 'hemat';
  if (hash.startsWith('#/rencana')) return 'rencana';
  return 'dashboard';
}

function render() {
  const route = currentRoute();
  if (route === 'kategori') viewRoot.innerHTML = viewCategories(state);
  else if (route === 'hemat') viewRoot.innerHTML = viewSavings(state, cuts);
  else if (route === 'rencana') viewRoot.innerHTML = viewPlan(state);
  else viewRoot.innerHTML = viewDashboard(state);
  for (const link of navLinks) {
    const isActive = link.getAttribute('href') === '#/' + (route === 'dashboard' ? '' : route);
    link.classList.toggle('active', isActive);
    if (isActive) link.setAttribute('aria-current', 'page');
    else link.removeAttribute('aria-current');
  }
  window.scrollTo(0, 0);
}

function findCategory(id) {
  return state.categories.find((cat) => cat.id === id);
}

function updateCategoryAmount(id, amount) {
  const cat = findCategory(id);
  if (!cat) return;
  cat.amount = Math.max(0, Math.round(amount));
  saveState(state);
  render();
}

function removeCategory(id) {
  if (state.categories.length <= 1) {
    window.alert('Minimal satu kategori harus ada.');
    return;
  }
  state.categories = state.categories.filter((cat) => cat.id !== id);
  delete cuts[id];
  saveState(state);
  render();
}

function addCategory() {
  const nameInput = document.getElementById('new-name');
  const typeSelect = document.getElementById('new-type');
  const amountInput = document.getElementById('new-amount');
  const name = (nameInput.value || '').trim();
  if (!name) {
    window.alert('Isi dulu nama kategorinya.');
    nameInput.focus();
    return;
  }
  const id = 'cat-' + Date.now().toString(36);
  state.categories.push({
    id,
    name,
    type: typeSelect.value,
    amount: Math.max(0, parseAmount(amountInput.value)),
  });
  saveState(state);
  render();
}

function saveIncome() {
  const input = document.getElementById('income-input');
  const value = parseAmount(input.value);
  state.income = Math.max(0, value);
  saveState(state);
  render();
}

function applyCuts() {
  for (const cat of state.categories) {
    if (cat.type === 'tabungan') continue;
    const cut = cuts[cat.id] || 0;
    if (cut > 0) cat.amount = Math.round(cat.amount * (100 - cut) / 100);
  }
  cuts = {};
  saveState(state);
  window.location.hash = '#/';
  render();
}

// Satu pendengar klik untuk semua tombol (event delegation): tombol dikenali
// dari atribut data-action, baris kategori dari data-id terdekat.
document.addEventListener('click', (event) => {
  const button = event.target.closest('[data-action]');
  if (!button) return;
  const action = button.getAttribute('data-action');
  const row = button.closest('[data-id]');
  const id = row ? row.getAttribute('data-id') : null;
  if (action === 'remove' && id) removeCategory(id);
  else if (action === 'add') addCategory();
  else if (action === 'save-income') saveIncome();
  else if (action === 'reset') {
    state = resetState();
    cuts = {};
    render();
  } else if (action === 'apply-cuts') applyCuts();
});

// Slider dan input angka memperbarui state saat berubah. Slider diperbarui
// in-place selagi digeser (tanpa render ulang, supaya drag tidak putus);
// render penuh terjadi saat slider dilepas (change) atau angka diketik utuh.
document.addEventListener('input', (event) => {
  const field = event.target.closest('[data-action]');
  if (!field) return;
  const action = field.getAttribute('data-action');
  const row = field.closest('[data-id]');
  const id = row ? row.getAttribute('data-id') : null;
  if (action === 'slider' && id) {
    const cat = findCategory(id);
    if (!cat) return;
    cat.amount = Math.max(0, Math.round(parseAmount(field.value)));
    saveState(state);
    const numberInput = row.querySelector('input[data-action="amount"]');
    if (numberInput) numberInput.value = String(cat.amount);
    const pct = row.querySelector('.cat-pct');
    if (pct) pct.textContent = formatPercent(cat.amount, state.income);
    const totals = document.querySelectorAll('.totals-bar strong');
    if (totals.length === 3) {
      const spent = state.categories.reduce((s, c) => s + c.amount, 0);
      totals[0].textContent = formatRupiah(spent);
      totals[1].textContent = formatRupiah(state.income - spent);
    }
  } else if (action === 'cut' && id) {
    // Selagi digeser hanya angka % yang berubah; total dihitung ulang
    // saat slider dilepas (change) supaya drag tidak putus oleh render.
    cuts[id] = Number(field.value) || 0;
    const output = row.querySelector('output');
    if (output) output.textContent = cuts[id] + '%';
  }
});

document.addEventListener('change', (event) => {
  const field = event.target.closest('[data-action]');
  if (!field) return;
  const action = field.getAttribute('data-action');
  const row = field.closest('[data-id]');
  const id = row ? row.getAttribute('data-id') : null;
  if (action === 'slider' && id) updateCategoryAmount(id, parseAmount(field.value));
  else if (action === 'cut' && id) render();
  else if (action === 'amount' && id) updateCategoryAmount(id, parseAmount(field.value));
  else if (action === 'income') saveIncome();
});

window.addEventListener('hashchange', render);

// Mode tangkapan layar: ?shot=dashboard|kategori|hemat|rencana memakai data
// contoh dan mengabaikan localStorage, supaya setiap screenshot deterministik
// (angka yang sama setiap kali diambil). Dipakai shots.json + CAPTURE.md.
const shotParams = new URLSearchParams(window.location.search);
const shot = shotParams.get('shot');
if (shot) {
  state = sampleState();
  if (shot === 'hemat') cuts = { hiburan: 50, makan: 10, lain: 30 };
  if (shot === 'kategori' || shot === 'hemat' || shot === 'rencana') {
    window.location.hash = '#/' + shot;
  }
}

render();
