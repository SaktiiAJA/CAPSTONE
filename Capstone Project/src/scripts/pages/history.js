// src/scripts/pages/history.js

import {
  subscribeComputersRealtime,
  getComputerByIdFromFirestore,
  updateComputerInFirestore,
  deleteComputerFromFirestore,
} from "../services/computerService";

import { calculateTotalPrice, renderTotalPrice } from "../index";

/**
 * Helper: format harga
 */
function formatPrice(num) {
  if (typeof num !== "number") num = Number(num) || 0;
  return `Rp ${num.toLocaleString("id-ID")}`;
}

/**
 * Helper: generate month/year filter options from dataset
 */
function setupFilterMonthYearElements(monthEl, yearEl, computers) {
  const monthSet = new Set();
  const yearSet = new Set();

  computers.forEach((pc) => {
    if (pc.date) {
      if (pc.date.month != null) monthSet.add(pc.date.month);
      if (pc.date.year != null) yearSet.add(pc.date.year);
    }
  });

  monthEl.innerHTML = '<option value="">Semua Bulan</option>';
  yearEl.innerHTML = '<option value="">Semua Tahun</option>';

  const monthNames = [
    "Januari", "Februari", "Maret", "April", "Mei", "Juni",
    "Juli", "Agustus", "September", "Oktober", "November", "Desember",
  ];

  Array.from(monthSet)
    .sort((a, b) => a - b)
    .forEach((m) => {
      const opt = document.createElement("option");
      opt.value = m;
      opt.textContent = `${m} - ${monthNames[m - 1] ?? String(m)}`;
      monthEl.appendChild(opt);
    });

  Array.from(yearSet)
    .sort((a, b) => b - a)
    .forEach((y) => {
      const opt = document.createElement("option");
      opt.value = y;
      opt.textContent = String(y);
      yearEl.appendChild(opt);
    });
}

/**
 * Build history item DOM
 */
function buildHistoryItem(pc) {
  const container = document.createElement("article");
  container.className = "history-card";
  container.dataset.id = pc.id;

  const dateStr = pc.date ? `${pc.date.day}/${pc.date.month}/${pc.date.year}` : "-";

  container.innerHTML = `
    <div class="history-card-header">
      <h3 class="hc-name">${pc.name}</h3>
      <div class="hc-actions">
        <button class="btn-copy-id" data-id="${pc.id}">Copy ID</button>
        <button class="btn-edit" data-id="${pc.id}">Edit</button>
        <button class="btn-delete" data-id="${pc.id}">Hapus</button>
      </div>
    </div>
    <div class="history-card-body">
      <div class="info-row">
        <span class="info-label">ID:</span>
        <span class="info-value pc-id">${pc.id}</span>
      </div>
      <div class="info-row">
        <span class="info-label">Tanggal:</span>
        <span class="info-value">${dateStr}</span>
      </div>
      <div class="info-row">
        <span class="info-label">Total Harga:</span>
        <span class="info-value hc-price">${formatPrice(pc.totalPrice)}</span>
      </div>
      <div class="info-row">
        <span class="info-label">Deskripsi:</span>
        <span class="info-value">${pc.description || "-"}</span>
      </div>
      <details class="history-details">
        <summary>Detail Komponen</summary>
        <div class="component-list">
          ${Object.keys(pc.components || {})
            .map((k) => {
              const comp = pc.components[k] || {};
              return `
                <div class="component-row">
                  <span class="component-label">${k.toUpperCase()}</span>
                  <span class="component-name">${comp.name || "-"}</span>
                  <span class="component-price">${formatPrice(comp.price || 0)}</span>
                </div>
              `;
            })
            .join("")}
        </div>
      </details>
    </div>
  `;
  return container;
}

/**
 * Main page
 */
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

        <!-- Edit Modal -->
        <div id="edit-modal" class="modal-backdrop" style="display:none;">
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
                <label for="edit-description">Deskripsi</label>
                <textarea id="edit-description" rows="3" placeholder="Isi deskripsi penggunaan komputer"></textarea>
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
                <legend>Komponen</legend>
                <div class="components-grid">
                  ${[
                    "cpu", "gpu", "ram", "storage", "motherboard",
                    "psu", "casing", "cooler", "monitor", "keyboard", "mouse",
                  ]
                    .map(
                      (c) => `
                    <div class="field">
                      <label>${c.toUpperCase()}</label>
                      <input id="edit-${c}-name" type="text" placeholder="Nama ${c}" />
                      <input id="edit-${c}-price" type="number" min="0" placeholder="Harga" />
                    </div>
                  `
                    )
                    .join("")}
                </div>
              </fieldset>

              <p class="total-box">
                Total Harga:
                <span id="edit-total-price-display">Rp 0</span>
              </p>

              <div class="modal-actions">
                <button type="submit" class="btn-primary">Simpan Perubahan</button>
                <button id="btn-delete" type="button" class="btn-danger">Hapus Data</button>
                <button id="edit-modal-cancel" type="button" class="btn-secondary">Batal</button>
              </div>
            </form>
          </div>
        </div>
      </section>
    `;
  },

  async afterRender() {
    const searchInput = document.getElementById("search-keyword");
    const monthFilter = document.getElementById("filter-month");
    const yearFilter = document.getElementById("filter-year");
    const historyContainer = document.getElementById("history-container");

    const editModal = document.getElementById("edit-modal");
    const editForm = document.getElementById("edit-form");
    const editModalClose = document.getElementById("edit-modal-close");
    const editCancel = document.getElementById("edit-modal-cancel");
    const editTotalPriceDisplay = document.getElementById("edit-total-price-display");
    const btnDelete = document.getElementById("btn-delete");

    let allComputers = [];

    const unsubscribe = subscribeComputersRealtime((items) => {
      allComputers = items;
      setupFilterMonthYearElements(monthFilter, yearFilter, allComputers);
      renderList();
    });

    searchInput.addEventListener("input", renderList);
    monthFilter.addEventListener("change", renderList);
    yearFilter.addEventListener("change", renderList);
    editModalClose.addEventListener("click", () => (editModal.style.display = "none"));
    editCancel.addEventListener("click", () => (editModal.style.display = "none"));

    btnDelete.addEventListener("click", async () => {
      const id = document.getElementById("edit-id").value;
      if (!id) return alert("ID tidak ditemukan.");
      if (!confirm("Yakin ingin menghapus data ini?")) return;
      const res = await deleteComputerFromFirestore(id);
      if (res.success) {
        alert("Data berhasil dihapus.");
        editModal.style.display = "none";
      } else alert("Gagal menghapus data.");
    });

    editForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      const id = document.getElementById("edit-id").value;
      if (!id) return alert("ID tidak ditemukan.");

      const name = document.getElementById("edit-computer-name").value.trim();
      const description = document.getElementById("edit-description").value.trim();
      const day = Number(document.getElementById("edit-input-day").value) || null;
      const month = Number(document.getElementById("edit-input-month").value) || null;
      const year = Number(document.getElementById("edit-input-year").value) || null;

      const components = {};
      [
        "cpu", "gpu", "ram", "storage", "motherboard",
        "psu", "casing", "cooler", "monitor", "keyboard", "mouse",
      ].forEach((c) => {
        const nm = document.getElementById(`edit-${c}-name`).value.trim();
        const pr = Number(document.getElementById(`edit-${c}-price`).value) || 0;
        components[c] = { name: nm, price: pr };
      });

      const totalPrice = calculateTotalPrice(components);

      const payload = {
        name,
        description,
        date: { day, month, year },
        components,
        totalPrice,
      };

      const res = await updateComputerInFirestore(id, payload);
      if (res.success) {
        alert("Perubahan tersimpan ke Firestore.");
        editModal.style.display = "none";
      } else alert("Gagal menyimpan perubahan.");
    });

    function renderList() {
      const keyword = searchInput.value.trim().toLowerCase();
      const month = monthFilter.value;
      const year = yearFilter.value;

      const filtered = allComputers.filter((pc) => {
        const byName = keyword ? (pc.name || "").toLowerCase().includes(keyword) : true;
        const byId = keyword ? (pc.id || "").toLowerCase().includes(keyword) : true;
        const byMonth = month ? String(pc.date?.month) === String(month) : true;
        const byYear = year ? String(pc.date?.year) === String(year) : true;
        return byId && byName && byMonth && byYear;
      });

      historyContainer.innerHTML = "";

      if (filtered.length === 0) {
        historyContainer.innerHTML = `<p class="empty-state">Belum ada data komputer yang cocok.</p>`;
        return;
      }

      const groups = {};
      filtered.forEach((pc) => {
        const y = pc.date?.year ?? "0000";
        const m = String(pc.date?.month ?? "00").padStart(2, "0");
        const key = `${y}-${m}`;
        if (!groups[key]) groups[key] = [];
        groups[key].push(pc);
      });

      const sortedKeys = Object.keys(groups).sort((a, b) => (a < b ? 1 : -1));

      sortedKeys.forEach((grpKey) => {
        const section = document.createElement("section");
        section.className = "history-group";

        const header = document.createElement("h2");
        header.textContent = `Periode: ${grpKey}`;
        section.appendChild(header);

        const list = document.createElement("div");
        list.className = "history-list";

        groups[grpKey].forEach((pc) => {
          const itemEl = buildHistoryItem(pc);
          itemEl.querySelector(".btn-edit").addEventListener("click", () => openEditModal(pc.id));
          itemEl.querySelector(".btn-delete").addEventListener("click", async () => {
            if (!confirm("Yakin ingin menghapus data ini?")) return;
            await deleteComputerFromFirestore(pc.id);
          });
          itemEl.querySelector(".btn-copy-id").addEventListener("click", () => {
            navigator.clipboard.writeText(pc.id);
            alert("ID disalin ke clipboard:\n" + pc.id);
          });
          list.appendChild(itemEl);
        });

        section.appendChild(list);
        historyContainer.appendChild(section);
      });
    }

    // Populate edit modal
    async function openEditModal(id) {
      const pc = await getComputerByIdFromFirestore(id);
      if (!pc) return alert("Data tidak ditemukan.");

      document.getElementById("edit-id").value = pc.id || "";
      document.getElementById("edit-computer-name").value = pc.name || "";
      document.getElementById("edit-description").value = pc.description || "";
      document.getElementById("edit-input-day").value = pc.date?.day ?? "";
      document.getElementById("edit-input-month").value = pc.date?.month ?? "";
      document.getElementById("edit-input-year").value = pc.date?.year ?? "";

      [
        "cpu", "gpu", "ram", "storage", "motherboard",
        "psu", "casing", "cooler", "monitor", "keyboard", "mouse",
      ].forEach((c) => {
        const comp = pc.components?.[c] || { name: "", price: 0 };
        document.getElementById(`edit-${c}-name`).value = comp.name || "";
        document.getElementById(`edit-${c}-price`).value = comp.price ?? 0;
      });

      renderTotalPrice(editTotalPriceDisplay, pc.totalPrice || 0);

      editModal.style.display = "block";

      const priceInputs = Array.from(editModal.querySelectorAll("input[type=number]"));
      priceInputs.forEach((inp) => {
        inp.oninput = () => {
          const comps = {};
          [
            "cpu", "gpu", "ram", "storage", "motherboard",
            "psu", "casing", "cooler", "monitor", "keyboard", "mouse",
          ].forEach((c) => {
            const nm = document.getElementById(`edit-${c}-name`).value.trim();
            const pr = Number(document.getElementById(`edit-${c}-price`).value) || 0;
            comps[c] = { name: nm, price: pr };
          });
          const total = calculateTotalPrice(comps);
          renderTotalPrice(editTotalPriceDisplay, total);
        };
      });
    }
  },
};

export default HistoryPage;
