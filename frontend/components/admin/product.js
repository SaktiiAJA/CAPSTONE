import { renderNavbar, setupNavbarListeners } from '../shared/navbar.js';
import { renderSidebar, setupSidebarListeners } from '../shared/sidebar.js';
import { getProducts, addProduct, updateProduct, deleteProduct, getVendors } from '../../services/api.js';
import { formatRupiah, formatDate, showToast, showLoading, hideLoading, showConfirm } from '../../services/utils.js';

let currentProducts = [];
let filteredProducts = [];
let vendors = [];

export const renderAdminProduct = async () => {
  const app = document.getElementById('app');
  
  showLoading('Memuat produk...');
  currentProducts = await getProducts();
  vendors = await getVendors();
  filteredProducts = [...currentProducts]; // Default: tampilkan semua
  hideLoading();
  
  // Helper function untuk get vendor name
  const getVendorName = (vendorId) => {
    const vendor = vendors.find(v => v.id === vendorId);
    return vendor ? vendor.name : 'Tidak ada vendor';
  };
  
  app.innerHTML = `
    ${renderNavbar()}
    
    <div class="layout-with-sidebar">
      ${renderSidebar('admin')}
      
      <main class="main-content">
        <div class="page-header">
          <h1 class="page-title">Manajemen Produk</h1>
          <p class="page-subtitle">Kelola data produk laptop</p>
        </div>
        
        <div class="card">
          <div class="card-header">
            <h2 class="card-title">Daftar Produk</h2>
            <button class="btn btn-primary" id="addProductBtn">
              + Tambah Produk
            </button>
          </div>
          
          ${currentProducts.length === 0 ? `
            <div style="text-align: center; padding: 3rem; color: var(--text-secondary);">
              <div style="font-size: 3rem; margin-bottom: 1rem;">📦</div>
              <p>Belum ada produk</p>
              <p style="font-size: 0.875rem;">Klik tombol "Tambah Produk" untuk menambahkan produk baru</p>
            </div>
          ` : `
            <!-- Search & Filter Section -->
            <div style="padding: 1.5rem; border-bottom: 1px solid var(--border); background: var(--background);">
              <div style="display: grid; grid-template-columns: 1fr auto auto; gap: 1rem; align-items: end;">
                <div class="form-group" style="margin: 0;">
                  <label class="form-label">🔍 Cari Produk</label>
                  <input 
                    type="text" 
                    id="searchInput" 
                    class="form-input" 
                    placeholder="Cari berdasarkan nama produk..."
                  >
                </div>
                
                <div class="form-group" style="margin: 0; min-width: 200px;">
                  <label class="form-label">🏢 Filter Vendor</label>
                  <select id="vendorFilter" class="form-select">
                    <option value="">Semua Vendor</option>
                    ${vendors.map(vendor => `
                      <option value="${vendor.id}">${vendor.name}</option>
                    `).join('')}
                  </select>
                </div>
                
                <button class="btn btn-secondary" id="resetFilterBtn" style="height: fit-content;">
                  ↺ Reset
                </button>
              </div>
              
              <div id="filterInfo" style="margin-top: 1rem; display: none;">
                <span style="font-size: 0.875rem; color: var(--text-secondary);">
                  Menampilkan <strong id="resultCount">0</strong> dari <strong>${currentProducts.length}</strong> produk
                </span>
              </div>
            </div>
            
            <!-- Products Table -->
            <div id="productsTableContainer">
              ${renderProductsTable(filteredProducts, getVendorName)}
            </div>
          `}
        </div>
      </main>
    </div>
    
    <!-- Modal Tambah/Edit Produk -->
    <div class="modal" id="productModal">
      <div class="modal-content">
        <div class="modal-header">
          <h3 class="modal-title" id="modalTitle">Tambah Produk</h3>
          <button class="modal-close" id="closeModal">&times;</button>
        </div>
        <div class="modal-body">
          <form id="productForm">
            <input type="hidden" id="productId">
            
            <div class="form-group">
              <label class="form-label">Nama Produk *</label>
              <input 
                type="text" 
                id="productName" 
                class="form-input" 
                placeholder="Contoh: Asus ROG Strix G15"
                required
              >
            </div>
            
            <div class="form-group">
              <label class="form-label">Deskripsi</label>
              <textarea 
                id="productDescription" 
                class="form-input" 
                placeholder="Deskripsi singkat produk (opsional)"
                rows="2"
              ></textarea>
            </div>
            
            <div class="form-group">
              <label class="form-label">Vendor *</label>
              <select id="productVendor" class="form-select" required>
                <option value="">Pilih Vendor</option>
                ${vendors.map(vendor => `
                  <option value="${vendor.id}">${vendor.name}</option>
                `).join('')}
              </select>
              ${vendors.length === 0 ? `
                <p style="font-size: 0.875rem; color: var(--warning); margin-top: 0.5rem;">
                  ⚠️ Belum ada vendor. <a href="/admin/vendor" style="color: var(--primary);">Tambah vendor</a> terlebih dahulu.
                </p>
              ` : ''}
            </div>
            
            <div class="form-group">
              <label class="form-label">Tanggal Rilis *</label>
              <input 
                type="date" 
                id="productReleaseDate" 
                class="form-input" 
                required
              >
            </div>
            
            <div class="modal-footer">
              <button type="button" class="btn btn-secondary" id="cancelBtn">
                Batal
              </button>
              <button type="submit" class="btn btn-primary">
                Simpan
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  `;
  
  setupNavbarListeners();
  setupSidebarListeners();
  setupProductListeners(getVendorName);
};

const renderProductsTable = (products, getVendorName) => {
  if (products.length === 0) {
    return `
      <div style="text-align: center; padding: 3rem; color: var(--text-secondary);">
        <div style="font-size: 3rem; margin-bottom: 1rem;">🔍</div>
        <p>Tidak ada produk yang ditemukan</p>
        <p style="font-size: 0.875rem;">Coba ubah kriteria pencarian atau filter</p>
      </div>
    `;
  }
  
  return `
    <div class="table-container">
      <table>
        <thead>
          <tr>
            <th>ID & Nama Produk</th>
            <th>Vendor</th>
            <th>Tanggal Rilis</th>
            <th>Komponen</th>
            <th>Total Harga</th>
            <th>Aksi</th>
          </tr>
        </thead>
        <tbody>
          ${products.map(product => `
            <tr>
              <td>
                <div style="display: flex; align-items: center; gap: 0.75rem;">
                  <span class="badge badge-primary" style="font-size: 0.875rem; font-weight: 700;">
                    #${product.id}
                  </span>
                  <div>
                    <strong>${product.name}</strong>
                    ${product.description ? `<br><small style="color: var(--text-secondary);">${product.description}</small>` : ''}
                  </div>
                </div>
              </td>
              <td>
                <span class="badge badge-success">${getVendorName(product.vendorId)}</span>
              </td>
              <td>${formatDate(product.releaseDate)}</td>
              <td>
                <span class="badge ${product.componentsDetail?.filter(c => c.name.trim() !== '').length > 0 ? 'badge-primary' : 'badge-secondary'}">
                  ${product.componentsDetail?.filter(c => c.name.trim() !== '').length || 0} komponen
                </span>
              </td>
              <td><strong>${formatRupiah(product.totalPrice)}</strong></td>
              <td>
                <div style="display: flex; gap: 0.5rem;">
                  <button class="btn btn-sm btn-secondary" onclick="editProduct('${product.id}')">
                    ✏️ Edit
                  </button>
                  <button class="btn btn-sm btn-danger" onclick="deleteProductHandler('${product.id}')">
                    🗑️ Hapus
                  </button>
                </div>
              </td>
            </tr>
          `).join('')}
        </tbody>
      </table>
    </div>
  `;
};

const setupProductListeners = (getVendorName) => {
  const addProductBtn = document.getElementById('addProductBtn');
  const modal = document.getElementById('productModal');
  const closeModal = document.getElementById('closeModal');
  const cancelBtn = document.getElementById('cancelBtn');
  const productForm = document.getElementById('productForm');
  
  // Search & Filter listeners
  const searchInput = document.getElementById('searchInput');
  const vendorFilter = document.getElementById('vendorFilter');
  const resetFilterBtn = document.getElementById('resetFilterBtn');
  
  if (searchInput) {
    searchInput.addEventListener('input', () => applyFilters(getVendorName));
  }
  
  if (vendorFilter) {
    vendorFilter.addEventListener('change', () => applyFilters(getVendorName));
  }
  
  if (resetFilterBtn) {
    resetFilterBtn.addEventListener('click', () => {
      if (searchInput) searchInput.value = '';
      if (vendorFilter) vendorFilter.value = '';
      filteredProducts = [...currentProducts];
      updateProductsDisplay(getVendorName);
      showToast('Filter direset', 'info');
    });
  }
  
  // Open modal untuk tambah
  addProductBtn.addEventListener('click', () => {
    document.getElementById('modalTitle').textContent = 'Tambah Produk';
    document.getElementById('productId').value = '';
    document.getElementById('productForm').reset();
    modal.classList.add('show');
  });
  
  // Close modal
  const closeModalHandler = () => {
    modal.classList.remove('show');
  };
  
  closeModal.addEventListener('click', closeModalHandler);
  cancelBtn.addEventListener('click', closeModalHandler);
  
  // Close modal ketika klik di luar
  modal.addEventListener('click', (e) => {
    if (e.target === modal) {
      closeModalHandler();
    }
  });
  
  // Submit form
  productForm.addEventListener('submit', handleSubmitProduct);
  
  // Expose functions ke window untuk onclick
  window.editProduct = openEditModal;
  window.deleteProductHandler = handleDeleteProduct;
};

const applyFilters = (getVendorName) => {
  const searchTerm = document.getElementById('searchInput').value.toLowerCase().trim();
  const vendorId = document.getElementById('vendorFilter').value;
  
  filteredProducts = currentProducts.filter(product => {
    // Filter by search term
    const matchesSearch = searchTerm === '' || 
      product.name.toLowerCase().includes(searchTerm) ||
      product.description?.toLowerCase().includes(searchTerm) ||
      product.id.toString().includes(searchTerm);
    
    // Filter by vendor
    const matchesVendor = vendorId === '' || product.vendorId === vendorId;
    
    return matchesSearch && matchesVendor;
  });
  
  updateProductsDisplay(getVendorName);
  
  // Show filter info
  const filterInfo = document.getElementById('filterInfo');
  const resultCount = document.getElementById('resultCount');
  
  if (searchTerm !== '' || vendorId !== '') {
    filterInfo.style.display = 'block';
    resultCount.textContent = filteredProducts.length;
  } else {
    filterInfo.style.display = 'none';
  }
};

const updateProductsDisplay = (getVendorName) => {
  const container = document.getElementById('productsTableContainer');
  if (container) {
    container.innerHTML = renderProductsTable(filteredProducts, getVendorName);
  }
};

const handleSubmitProduct = async (e) => {
  e.preventDefault();
  
  const productId = document.getElementById('productId').value;
  const name = document.getElementById('productName').value.trim();
  const description = document.getElementById('productDescription').value.trim();
  const vendorId = document.getElementById('productVendor').value;
  const releaseDate = document.getElementById('productReleaseDate').value;
  
  if (!name || !vendorId || !releaseDate) {
    showToast('Field yang wajib harus diisi', 'error');
    return;
  }
  
  showLoading(productId ? 'Mengupdate produk...' : 'Menambah produk...');
  
  try {
    if (productId) {
      // PERBAIKAN: Ambil data produk existing untuk preserve componentsDetail
      const existingProduct = currentProducts.find(p => p.id === productId);
      
      // Update dengan preserve data komponen
      await updateProduct(productId, { 
        name, 
        description, 
        vendorId, 
        releaseDate,
        // Preserve komponennya jika sudah ada
        componentsDetail: existingProduct?.componentsDetail || [],
        totalPrice: existingProduct?.totalPrice || 0,
        components: existingProduct?.components || []
      });
      showToast('Produk berhasil diupdate', 'success');
    } else {
      // Add
      await addProduct({ name, description, vendorId, releaseDate });
      showToast('Produk berhasil ditambahkan', 'success');
    }
    
    // Close modal & reload
    document.getElementById('productModal').classList.remove('show');
    await renderAdminProduct();
    
  } catch (error) {
    showToast('Gagal menyimpan produk', 'error');
  } finally {
    hideLoading();
  }
};

const openEditModal = (productId) => {
  const product = currentProducts.find(p => p.id === productId);
  
  if (product) {
    document.getElementById('modalTitle').textContent = 'Edit Produk';
    document.getElementById('productId').value = product.id;
    document.getElementById('productName').value = product.name;
    document.getElementById('productDescription').value = product.description || '';
    document.getElementById('productVendor').value = product.vendorId || '';
    document.getElementById('productReleaseDate').value = product.releaseDate || '';
    document.getElementById('productModal').classList.add('show');
  }
};

const handleDeleteProduct = async (productId) => {
  if (!showConfirm('Apakah Anda yakin ingin menghapus produk ini?')) {
    return;
  }
  
  showLoading('Menghapus produk...');
  
  try {
    await deleteProduct(productId);
    showToast('Produk berhasil dihapus', 'success');
    await renderAdminProduct();
  } catch (error) {
    showToast('Gagal menghapus produk', 'error');
  } finally {
    hideLoading();
  }
};