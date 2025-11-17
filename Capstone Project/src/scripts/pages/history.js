// src/scripts/pages/history.js

import {
  getAllComputers,
  getComputerById,
  groupComputersByMonthYear,
  searchComputers,
  updateComputer,
  getComponentsFromForm,
  calculateTotalPrice,
  renderTotalPrice,
} from '../index';

const HistoryPage = {
  async render() {
    return `
      <section class="page page-history fade">
        <h1>History Pengadaan Komputer</h1>

        <div class="toolbar">
          <input id="search-keyword" type="text" placeholder="Cari nama komputer..." />
          <select id="filter-month"></select>
          <select id="filter-year"></select>
        </div>

        <div id="history-container"></div>

        <div id="edit-modal" class="modal-backdrop">
          <div class="modal-panel">
            <div class="modal-header">
              <h2>Edit Data Komputer</h2>
              <button id="edit-modal-close" class="btn-close" type="button">&times;</button>
            </div>
            <form id="edit-form" class="form-grid">
              <input type="hidden" id="edit-id" />

              <div class="field">
                <label for="edit-computer-name">Nama Komputer</label>
                <input id="edit-computer-name" type="text" />
              </div>

              <div class="field">
                <label>Tanggal Input</label>
                <div class="date-group">
                  <input id="edit-input-day" type="number" min="1" max="31" placeholder="Hari" />
                  <input id="edit-input-month" type="number" min="1" max="12" placeholder="Bulan" />
                  <input id="edit-input-year" type="number" placeholder="Tahun" />
                </div>
              </div>

              <fieldset class="fieldset">
                <legend>Komponen Wajib</legend>
                <div class="components-grid">
                  <div class="field">
                    <label>CPU</label>
                    <input id="edit-cpu-name" type="text" />
                    <input id="edit-cpu-price" type="number" min="0" />
                  </div>
                  <div class="field">
                    <label>GPU</label>
                    <input id="edit-gpu-name" type="text" />
                    <input id="edit-gpu-price" type="number" min="0" />
                  </div>
                  <div class="field">
                    <label>RAM</label>
                    <input id="edit-ram-name" type="text" />
                    <input id="edit-ram-price" type="number" min="0" />
                  </div>
                  <div class="field">
                    <label>Storage</label>
                    <input id="edit-storage-name" type="text" />
                    <input id="edit-storage-price" type="number" min="0" />
                  </div>
                  <div class="field">
                    <label>Motherboard</label>
                    <input id="edit-motherboard-name" type="text" />
                    <input id="edit-motherboard-price" type="number" min="0" />
                  </div>
                </div>
              </fieldset>

              <fieldset class="fieldset">
                <legend>Komponen Tambahan</legend>
                <div class="components-grid">
                  <div class="field">
                    <label>PSU</label>
                    <input id="edit-psu-name" type="text" />
                    <input id="edit-psu-price" type="number" min="0" />
                  </div>
                  <div class="field">
                    <label>Casing</label>
                    <input id="edit-casing-name" type="text" />
                    <input id="edit-casing-price" type="number" min="0" />
                  </div>
                  <div class="field">
                    <label>Cooler</label>
                    <input id="edit-cooler-name" type="text" />
                    <input id="edit-cooler-price" type="number" min="0" />
                  </div>
                  <div class="field">
                    <label>Monitor</label>
                    <input id="edit-monitor-name" type="text" />
                    <input id="edit-monitor-price" type="number" min="0" />
                  </div>
                  <div class="field">
                    <label>Keyboard</label>
                    <input id="edit-keyboard-name" type="text" />
                    <input id="edit-keyboard-price" type="number" min="0" />
                  </div>
                  <div class="field">
                    <label>Mouse</label>
                    <input id="edit-mouse-name" type="text" />
                    <input id="edit-mouse-price" type="number" min="0" />
                  </div>
                </div>
              </fieldset>

              <p class="total-box">
                Total Harga:
                <span id="edit-total-price-display">Rp 0</span>
              </p>

              <button type="submit" class="btn-primary">Simpan Perubahan</button>
            </form>
          </div>
        </div>
      </section>
    `;
  },

  async afterRender() {
    const searchInput = document.getElementById('search-keyword');
    const monthFilter = document.getElementById('filter-month');
    const yearFilter = document.getElementById('filter-year');
    const historyContainer = document.getElementById('history-container');

    const editModal = document.getElementById('edit-modal');
    const editForm = document.getElementById('edit-form');
    const editModalCloseBtn = document.getElementById('edit-modal-close');
    const editTotalPriceDisplay = document.getElementById('edit-total-price-display');

    if (!historyContainer) return;

    const editFields = {
      idHidden: document.getElementById('edit-id'),
      name: document.getElementById('edit-computer-name'),
      day: document.getElementById('edit-input-day'),
      month: document.getElementById('edit-input-month'),
      year: document.getElementById('edit-input-year'),
      components: {
        cpu: { name: document.getElementById('edit-cpu-name'), price: document.getElementById('edit-cpu-price') },
        gpu: { name: document.getElementById('edit-gpu-name'), price: document.getElementById('edit-gpu-price') },
        ram: { name: document.getElementById('edit-ram-name'), price: document.getElementById('edit-ram-price') },
        storage: { name: document.getElementById('edit-storage-name'), price: document.getElementById('edit-storage-price') },
        motherboard: { name: document.getElementById('edit-motherboard-name'), price: document.getElementById('edit-motherboard-price') },
        psu: { name: document.getElementById('edit-psu-name'), price: document.getElementById('edit-psu-price') },
        casing: { name: document.getElementById('edit-casing-name'), price: document.getElementById('edit-casing-price') },
        cooler: { name: document.getElementById('edit-cooler-name'), price: document.getElementById('edit-cooler-price') },
        monitor: { name: document.getElementById('edit-monitor-name'), price: document.getElementById('edit-monitor-price') },
        keyboard: { name: document.getElementById('edit-keyboard-name'), price: document.getElementById('edit-keyboard-price') },
        mouse: { name: document.getElementById('edit-mouse-name'), price: document.getElementById('edit-mouse-price') },
      },
    };

    setupFilterMonthYear(monthFilter, yearFilter);

    const rerenderHistory = () => {
      renderHistory({
        container: historyContainer,
        searchInput,
        monthFilter,
        yearFilter,
        editModal,
        editFields,
        editTotalPriceDisplay,
      });
    };

    searchInput.addEventListener('input', rerenderHistory);
    monthFilter.addEventListener('change', rerenderHistory);
    yearFilter.addEventListener('change', rerenderHistory);

    editModalCloseBtn.addEventListener('click', () => {
      closeEditModal(editModal, editForm, editTotalPriceDisplay);
    });

    Object.values(editFields.components).forEach((field) => {
      field.price.addEventListener('input', () => {
        const comps = getComponentsFromForm(editFields.components);
        const total = calculateTotalPrice(comps);
        renderTotalPrice(editTotalPriceDisplay, total);
      });
    });

    editForm.addEventListener('submit', (e) => {
      e.preventDefault();

      const id = editFields.idHidden.value;
      const name = editFields.name.value.trim();

      if (!id) {
        alert('ID data tidak ditemukan.');
        return;
      }
      if (!name) {
        alert('Nama komputer wajib diisi.');
        return;
      }

      const date = {
        day: parseInt(editFields.day.value, 10),
        month: parseInt(editFields.month.value, 10),
        year: parseInt(editFields.year.value, 10),
      };

      if (!date.day || !date.month || !date.year) {
        alert('Tanggal, bulan, dan tahun wajib diisi.');
        return;
      }

      const components = getComponentsFromForm(editFields.components);

      const requiredKeys = ['cpu', 'ram', 'storage', 'motherboard'];
      const invalidRequired = requiredKeys.some((key) => {
        const comp = components[key];
        return !comp.name || comp.price <= 0;
      });

      if (invalidRequired) {
        alert('CPU, RAM, Storage, dan Motherboard wajib diisi lengkap (nama & harga > 0).');
        return;
      }

      const updated = updateComputer(id, { name, date, components });
      if (!updated) {
        alert('Gagal mengupdate data komputer.');
        return;
      }

      renderTotalPrice(editTotalPriceDisplay, updated.totalPrice);
      alert('Data komputer berhasil diperbarui!');

      closeEditModal(editModal, editForm, editTotalPriceDisplay);
      setupFilterMonthYear(monthFilter, yearFilter);
      rerenderHistory();
    });

    rerenderHistory();
  },
};

export default HistoryPage;

// ============ Helper khusus history ============

function setupFilterMonthYear(monthSelect, yearSelect) {
  const all = getAllComputers();
  const monthSet = new Set();
  const yearSet = new Set();

  all.forEach((pc) => {
    if (pc.date) {
      if (pc.date.month != null) monthSet.add(pc.date.month);
      if (pc.date.year != null) yearSet.add(pc.date.year);
    }
  });

  monthSelect.innerHTML = '<option value="">Semua Bulan</option>';
  yearSelect.innerHTML = '<option value="">Semua Tahun</option>';

  const monthNames = [
    'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
    'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember',
  ];

  Array.from(monthSet)
    .sort((a, b) => a - b)
    .forEach((m) => {
      const opt = document.createElement('option');
      opt.value = m;
      opt.textContent = `${m} - ${monthNames[m - 1]}`;
      monthSelect.appendChild(opt);
    });

  Array.from(yearSet)
    .sort((a, b) => a - b)
    .forEach((y) => {
      const opt = document.createElement('option');
      opt.value = y;
      opt.textContent = y;
      yearSelect.appendChild(opt);
    });
}

function renderHistory({
  container,
  searchInput,
  monthFilter,
  yearFilter,
  editModal,
  editFields,
  editTotalPriceDisplay,
}) {
  const keyword = searchInput.value;
  const month = monthFilter.value;
  const year = yearFilter.value;

  const filtered = searchComputers({ keyword, month, year });
  const grouped = groupComputersByMonthYear(filtered);

  container.innerHTML = '';

  if (filtered.length === 0) {
    container.innerHTML = '<p class="empty-state">Belum ada data komputer yang cocok dengan filter.</p>';
    return;
  }

  const groupKeys = Object.keys(grouped).sort((a, b) => (a < b ? 1 : -1));

  groupKeys.forEach((key) => {
    const [yearStr, monthStr] = key.split('-');

    const section = document.createElement('section');
    section.className = 'history-group';

    const title = document.createElement('h2');
    title.textContent = `Periode: ${monthStr}/${yearStr}`;
    section.appendChild(title);

    const list = document.createElement('div');
    list.className = 'history-list';

    grouped[key].forEach((pc) => {
      const card = document.createElement('article');
      card.className = 'history-card';

      const dateStr = `${pc.date.day}/${pc.date.month}/${pc.date.year}`;

      card.innerHTML = `
        <div class="history-card-header">
          <h3>${pc.name}</h3>
          <span class="history-date">${dateStr}</span>
        </div>
        <div class="history-card-body">
          <p><strong>Total Harga:</strong> Rp ${pc.totalPrice.toLocaleString('id-ID')}</p>
          <details class="history-details">
            <summary>Detail Komponen</summary>
            ${renderComponentListHtml(pc.components)}
          </details>
        </div>
        <div class="history-card-footer">
          <button class="btn-edit" data-id="${pc.id}" type="button">Edit</button>
        </div>
      `;

      list.appendChild(card);
    });

    section.appendChild(list);
    container.appendChild(section);
  });

  const editButtons = container.querySelectorAll('.btn-edit');
  editButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.getAttribute('data-id');
      handleEditClick(id, editModal, editFields, editTotalPriceDisplay);
    });
  });
}

function renderComponentListHtml(components) {
  if (!components) return '<p>Belum ada detail komponen.</p>';

  const rows = Object.keys(components).map((key) => {
    const comp = components[key] || {};
    const label = key.toUpperCase();
    const name = comp.name || '-';
    const price = typeof comp.price === 'number' ? comp.price : 0;

    return `
      <div class="component-row">
        <span class="component-label">${label}</span>
        <span class="component-name">${name}</span>
        <span class="component-price">Rp ${price.toLocaleString('id-ID')}</span>
      </div>
    `;
  });

  return `<div class="component-list">${rows.join('')}</div>`;
}

function handleEditClick(id, editModal, editFields, editTotalPriceDisplay) {
  const pc = getComputerById(id);
  if (!pc) {
    alert('Data komputer tidak ditemukan.');
    return;
  }

  editFields.idHidden.value = pc.id;
  editFields.name.value = pc.name || '';
  editFields.day.value = pc.date?.day || '';
  editFields.month.value = pc.date?.month || '';
  editFields.year.value = pc.date?.year || '';

  Object.keys(editFields.components).forEach((key) => {
    const field = editFields.components[key];
    const comp = pc.components?.[key] || {};
    field.name.value = comp.name || '';
    field.price.value = comp.price != null ? comp.price : '';
  });

  renderTotalPrice(editTotalPriceDisplay, pc.totalPrice || 0);
  editModal.classList.add('is-open');
}

function closeEditModal(editModal, editForm, editTotalPriceDisplay) {
  editModal.classList.remove('is-open');
  editForm.reset();
  renderTotalPrice(editTotalPriceDisplay, 0);
}

