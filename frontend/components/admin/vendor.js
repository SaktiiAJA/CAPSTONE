import { renderNavbar, setupNavbarListeners } from '../shared/navbar.js';
import { renderSidebar, setupSidebarListeners } from '../shared/sidebar.js';
import { getVendors, addVendor, updateVendor, deleteVendor } from '../../services/api.js';
import { formatDate, showToast, showLoading, hideLoading, showConfirm } from '../../services/utils.js';

let currentVendors = [];
let filteredVendors = [];

export const renderAdminVendor = async () => {
  const app = document.getElementById('app');

  showLoading('Memuat vendor...');
  currentVendors = await getVendors();
  filteredVendors = [...currentVendors];
  hideLoading();

  app.innerHTML = `
    ${renderNavbar()}
    <div class="layout-with-sidebar">
      ${renderSidebar('admin')}

      <main class="main-content">
        <div class="page-header">
          <h1 class="page-title">Manajemen Vendor</h1>
          <p class="page-subtitle">Kelola data vendor/supplier</p>
        </div>

        <div class="card">
          <div class="card-header" style="display:flex;justify-content:space-between;gap:1rem;flex-wrap:wrap;">
            <div>
              <h2 class="card-title">Daftar Vendor</h2>
              <small style="color:var(--text-secondary)">
                Total: <span id="vendorCount">${filteredVendors.length}</span> vendor
              </small>
            </div>

            <div style="display:flex;gap:0.75rem;align-items:center;">
              <input
                type="text"
                id="vendorSearchInput"
                class="form-input"
                placeholder="Cari vendor..."
                style="min-width:220px"
              />
              <button class="btn btn-primary" id="addVendorBtn">
                + Tambah Vendor
              </button>
            </div>
          </div>

          <div class="table-container">
            <table>
              <thead>
                <tr>
                  <th>Nama Vendor</th>
                  <th>Kontak</th>
                  <th>Email</th>
                  <th>Alamat</th>
                  <th>Ditambahkan</th>
                  <th>Aksi</th>
                </tr>
              </thead>
              <tbody id="vendorTableBody"></tbody>
            </table>
          </div>
        </div>
      </main>
    </div>

    <!-- Modal Tambah/Edit Vendor -->
    <div class="modal" id="vendorModal">
      <div class="modal-content">
        <div class="modal-header">
          <h3 class="modal-title" id="modalTitle">Tambah Vendor</h3>
          <button class="modal-close" id="closeModal">&times;</button>
        </div>
        <div class="modal-body">
          <form id="vendorForm">
            <input type="hidden" id="vendorId">

            <div class="form-group">
              <label class="form-label">Nama Vendor *</label>
              <input type="text" id="vendorName" class="form-input" required>
            </div>

            <div class="form-group">
              <label class="form-label">Kontak *</label>
              <input type="text" id="vendorContact" class="form-input" required>
            </div>

            <div class="form-group">
              <label class="form-label">Email *</label>
              <input type="email" id="vendorEmail" class="form-input" required>
            </div>

            <div class="form-group">
              <label class="form-label">Alamat *</label>
              <textarea id="vendorAddress" class="form-input" rows="3" required></textarea>
            </div>

            <div class="modal-footer">
              <button type="button" class="btn btn-secondary" id="cancelBtn">Batal</button>
              <button type="submit" class="btn btn-primary">Simpan</button>
            </div>
          </form>
        </div>
      </div>
    </div>
  `;

  setupNavbarListeners();
  setupSidebarListeners();
  setupVendorListeners();
  setupVendorSearch();
  renderVendorRows();
};

const renderVendorRows = () => {
  const tbody = document.getElementById('vendorTableBody');
  const count = document.getElementById('vendorCount');
  if (!tbody) return;

  count.textContent = filteredVendors.length;

  if (filteredVendors.length === 0) {
    tbody.innerHTML = `
      <tr>
        <td colspan="6" style="text-align:center;padding:2rem;color:var(--text-secondary);">
          Vendor tidak ditemukan
        </td>
      </tr>
    `;
    return;
  }

  tbody.innerHTML = filteredVendors.map(vendor => `
    <tr>
      <td><strong>${vendor.name}</strong></td>
      <td>${vendor.contact}</td>
      <td>${vendor.email}</td>
      <td>${vendor.address}</td>
      <td style="font-size:0.875rem;color:var(--text-secondary);">
        ${formatDate(vendor.createdAt)}
      </td>
      <td>
        <div style="display:flex;gap:0.5rem;">
          <button class="btn btn-sm btn-secondary" onclick="editVendor('${vendor.id}')">✏️ Edit</button>
          <button class="btn btn-sm btn-danger" onclick="deleteVendorHandler('${vendor.id}')">🗑️ Hapus</button>
        </div>
      </td>
    </tr>
  `).join('');
};

const setupVendorSearch = () => {
  const input = document.getElementById('vendorSearchInput');
  if (!input) return;

  input.addEventListener('input', (e) => {
    const keyword = e.target.value.toLowerCase().trim();

    filteredVendors = keyword
      ? currentVendors.filter(v =>
          v.name.toLowerCase().includes(keyword)
        )
      : [...currentVendors];

    renderVendorRows();
  });
};

const setupVendorListeners = () => {
  const modal = document.getElementById('vendorModal');

  document.getElementById('addVendorBtn').onclick = () => {
    vendorForm.reset();
    vendorId.value = '';
    modal.classList.add('show');
  };

  closeModal.onclick =
  cancelBtn.onclick = () => modal.classList.remove('show');

  vendorForm.onsubmit = handleSubmitVendor;

  window.editVendor = openEditModal;
  window.deleteVendorHandler = handleDeleteVendor;
};

const handleSubmitVendor = async (e) => {
  e.preventDefault();

  const id = vendorId.value;
  const payload = {
    name: vendorName.value.trim(),
    contact: vendorContact.value.trim(),
    email: vendorEmail.value.trim(),
    address: vendorAddress.value.trim()
  };

  showLoading(id ? 'Mengupdate vendor...' : 'Menambah vendor...');
  try {
    id ? await updateVendor(id, payload) : await addVendor(payload);
    await renderAdminVendor();
    showToast('Vendor berhasil disimpan', 'success');
  } finally {
    hideLoading();
  }
};

const openEditModal = (id) => {
  const v = currentVendors.find(x => x.id === id);
  if (!v) return;

  vendorId.value = v.id;
  vendorName.value = v.name;
  vendorContact.value = v.contact;
  vendorEmail.value = v.email;
  vendorAddress.value = v.address;
  vendorModal.classList.add('show');
};

const handleDeleteVendor = async (id) => {
  if (!showConfirm('Apakah Anda yakin ingin menghapus vendor ini?')) return;
  await deleteVendor(id);
  await renderAdminVendor();
};
