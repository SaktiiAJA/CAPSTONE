// src/scripts/pages/homepage.js

import {
  addComputer,
  calculateTotalPrice,
  getComponentsFromForm,
  renderTotalPrice,
  setupDateInputs,
} from '../index';

import { saveComputerToFirestore } from '../services/computerService';

const HomePage = {
  async render() {
    return `
      <section class="page page-home fade">
        <h1>Input Data Komputer</h1>
        <p>Masukkan detail lengkap komponen komputer beserta tanggal dan harga.</p>

        <form id="computer-form" class="form-grid" autocomplete="off">
          <div class="field">
            <label for="computer-name">Nama Komputer</label>
            <input id="computer-name" type="text" placeholder="Contoh: PC Editing Kantor 01" required />
          </div>

          <div class="field">
            <label for="computer-description">Deskripsi Singkat</label>
            <textarea id="computer-description" placeholder="Deskripsi Singkat" rows="3"></textarea>
          </div>

          <div class="field">
            <label>Tanggal Input</label>
            <div class="date-group">
              <select id="input-day"></select>
              <select id="input-month"></select>
              <select id="input-year"></select>
            </div>
          </div>

          <fieldset class="fieldset">
            <legend>Komponen Wajib</legend>
            <div class="components-grid">
              ${this.inputPriceField("cpu", "CPU")}
              ${this.inputPriceField("gpu", "GPU")}
              ${this.inputPriceField("ram", "RAM")}
              ${this.inputPriceField("storage", "Storage")}
              ${this.inputPriceField("motherboard", "Motherboard")}
            </div>
          </fieldset>

          <fieldset class="fieldset">
            <legend>Komponen Tambahan</legend>
            <div class="components-grid">
              ${this.inputPriceField("psu", "PSU")}
              ${this.inputPriceField("casing", "Casing")}
              ${this.inputPriceField("cooler", "Cooler")}
              ${this.inputPriceField("monitor", "Monitor")}
              ${this.inputPriceField("keyboard", "Keyboard")}
              ${this.inputPriceField("mouse", "Mouse")}
            </div>
          </fieldset>

          <p class="total-box">
            Total Harga:
            <span id="total-price-display">Rp 0</span>
          </p>

          <button type="submit" class="btn-primary">Simpan Komputer</button>
        </form>
      </section>
    `;
  },

  inputPriceField(id, label) {
    return `
      <div class="field">
        <label>${label}</label>
        <input id="${id}-name" type="text" placeholder="Nama ${label}" />
        <div class="price-field">
          <span class="prefix">Rp</span>
          <input id="${id}-price" type="number" min="0" placeholder="0" />
        </div>
      </div>
    `;
  },

  async afterRender() {
    const form = document.getElementById('computer-form');
    if (!form) return;

    const nameInput = document.getElementById('computer-name');
    const descInput = document.getElementById('computer-description');
    const dayInput = document.getElementById('input-day');
    const monthInput = document.getElementById('input-month');
    const yearInput = document.getElementById('input-year');
    const totalPriceDisplay = document.getElementById('total-price-display');

    const componentFields = {
      cpu: { name: document.getElementById('cpu-name'), price: document.getElementById('cpu-price') },
      gpu: { name: document.getElementById('gpu-name'), price: document.getElementById('gpu-price') },
      ram: { name: document.getElementById('ram-name'), price: document.getElementById('ram-price') },
      storage: { name: document.getElementById('storage-name'), price: document.getElementById('storage-price') },
      motherboard: { name: document.getElementById('motherboard-name'), price: document.getElementById('motherboard-price') },
      psu: { name: document.getElementById('psu-name'), price: document.getElementById('psu-price') },
      casing: { name: document.getElementById('casing-name'), price: document.getElementById('casing-price') },
      cooler: { name: document.getElementById('cooler-name'), price: document.getElementById('cooler-price') },
      monitor: { name: document.getElementById('monitor-name'), price: document.getElementById('monitor-price') },
      keyboard: { name: document.getElementById('keyboard-name'), price: document.getElementById('keyboard-price') },
      mouse: { name: document.getElementById('mouse-name'), price: document.getElementById('mouse-price') },
    };

    setupDateInputs(dayInput, monthInput, yearInput);

    Object.values(componentFields).forEach((field) => {
      field.price.addEventListener('input', () => {
        const comps = getComponentsFromForm(componentFields);
        const total = calculateTotalPrice(comps);
        renderTotalPrice(totalPriceDisplay, total);
      });
    });

    form.addEventListener('submit', async (e) => {
      e.preventDefault();

      const name = nameInput.value.trim();
      const description = descInput.value.trim();

      if (!name) return alert('Nama komputer wajib diisi.');

      const date = {
        day: parseInt(dayInput.value, 10),
        month: parseInt(monthInput.value, 10),
        year: parseInt(yearInput.value, 10),
      };

      if (!date.day || !date.month || !date.year)
        return alert('Tanggal harus lengkap.');

      const components = getComponentsFromForm(componentFields);

      const requiredKeys = ['cpu', 'ram', 'storage', 'motherboard'];
      const invalidRequired = requiredKeys.some((key) => {
        const comp = components[key];
        return !comp.name || comp.price <= 0;
      });

      if (invalidRequired)
        return alert('CPU, RAM, Storage, dan Motherboard wajib lengkap.');

      // ⬇️ Data yang akan tersimpan ke Firebase
      const newPC = addComputer({ name, description, date, components });

      const result = await saveComputerToFirestore(newPC);

      if (result?.success) {
        alert('Data komputer berhasil disimpan ke Firebase!');
        form.reset();
        descInput.value = "";
        setupDateInputs(dayInput, monthInput, yearInput);
        renderTotalPrice(totalPriceDisplay, 0);
      } else {
        alert('Gagal menyimpan ke Firebase.');
      }
    });
  },
};

export default HomePage;
