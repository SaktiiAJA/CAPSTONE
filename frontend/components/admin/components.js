import { renderNavbar, setupNavbarListeners } from '../shared/navbar.js';
import { renderSidebar, setupSidebarListeners } from '../shared/sidebar.js';
import { 
  getProducts,
  updateProduct
} from '../../services/api.js';
import { formatRupiah, showToast, showLoading, hideLoading, showConfirm } from '../../services/utils.js';

let allProducts = [];
let selectedProduct = null;
let filteredProducts = [];

const COMPONENT_TEMPLATES = [
  { id: 'cpu', name: 'CPU', icon: '🔲', placeholder: 'Intel Core i7-11800H' },
  { id: 'gpu', name: 'GPU', icon: '🎮', placeholder: 'NVIDIA RTX 3060' },
  { id: 'ram', name: 'RAM', icon: '💾', placeholder: 'RAM DDR4 16GB' },
  { id: 'storage', name: 'STORAGE', icon: '💿', placeholder: 'SSD 512GB NVMe' },
  { id: 'display', name: 'DISPLAY', icon: '🖥️', placeholder: 'FHD 144Hz IPS' },
  { id: 'motherboard', name: 'MOTHERBOARD', icon: '🔌', placeholder: 'Intel HM570 Chipset' },
  { id: 'battery', name: 'BATTERY', icon: '🔋', placeholder: '90Wh Lithium-ion' },
  { id: 'chassing', name: 'CHASSING/BUILD', icon: '📦', placeholder: 'Aluminum Alloy' },
  { id: 'cooling', name: 'COOLING', icon: '❄️', placeholder: 'Dual Fan + Heat Pipe' },
  { id: 'others', name: 'OTHERS', icon: '🔧', placeholder: 'WiFi 6, Speakers, Windows 11' }
];

export const renderAdminComponents = async () => {
  const app = document.getElementById('app');
  
  showLoading('Memuat data...');
  allProducts = await getProducts();
  filteredProducts = [...allProducts];
  hideLoading();
  
  app.innerHTML = `
    ${renderNavbar()}
    
    <div class="layout-with-sidebar">
      ${renderSidebar('admin')}
      
      <main class="main-content">
        <div class="page-header">
          <h1 class="page-title">Manajemen Komponen</h1>
          <p class="page-subtitle">Tambahkan komponen ke produk laptop</p>
        </div>
        
        <div class="card">
          <div class="card-header">
            <h2 class="card-title">Pilih Produk Laptop</h2>
          </div>
          
          ${allProducts.length === 0 ? `
            <div style="text-align: center; padding: 3rem; color: var(--text-secondary);">
              <div style="font-size: 3rem; margin-bottom: 1rem;">📦</div>
              <p>Belum ada produk</p>
              <p style="font-size: 0.875rem;">Tambahkan produk terlebih dahulu di menu Produk</p>
              <a href="/admin/product" class="btn btn-primary" style="margin-top: 1rem;">
                Ke Halaman Produk
              </a>
            </div>
          ` : `
            <div style="max-width: 600px; padding: 0 1.5rem 1.5rem;">
              <div class="form-group">
                <label class="form-label">Cari Produk *</label>
                <div style="position: relative;">
                  <input 
                    type="text" 
                    id="productSearch" 
                    class="form-input" 
                    placeholder="Ketik nama produk untuk mencari..."
                    autocomplete="off"
                  >
                  <div id="searchResults" class="search-results" style="display: none;"></div>
                </div>
                <small style="color: var(--text-secondary); font-size: 0.875rem; margin-top: 0.5rem; display: block;">
                  💡 Tips: Ketik sebagian nama produk untuk mencari
                </small>
              </div>
              
              <div id="selectedProductInfo" style="display: none; padding: 1rem; background: var(--bg-main); border-radius: 6px; margin-top: 1rem;">
                <div style="display: flex; justify-content: space-between; align-items: center;">
                  <div>
                    <p style="font-size: 0.875rem; color: var(--text-secondary); margin-bottom: 0.25rem;">Produk Dipilih:</p>
                    <h3 id="selectedProductName" style="margin: 0; color: var(--primary);"></h3>
                  </div>
                  <button type="button" id="clearSelection" class="btn btn-sm btn-secondary">
                    ✕ Ganti
                  </button>
                </div>
              </div>
            </div>
          `}
        </div>
        
        <div id="componentFormContainer"></div>
      </main>
    </div>
  `;
  
  setupNavbarListeners();
  setupSidebarListeners();
  setupComponentListeners();
};

const setupComponentListeners = () => {
  const productSearch = document.getElementById('productSearch');
  const clearSelection = document.getElementById('clearSelection');
  
  if (productSearch) {
    productSearch.addEventListener('input', handleSearch);
    
    document.addEventListener('click', handleClickOutside);
  }
  
  if (clearSelection) {
    clearSelection.addEventListener('click', handleClearSelection);
  }
};

const handleClickOutside = (e) => {
  const searchResults = document.getElementById('searchResults');
  
  if (!searchResults) {
    document.removeEventListener('click', handleClickOutside);
    return;
  }
  
  if (!e.target.closest('#productSearch') && !e.target.closest('#searchResults')) {
    searchResults.style.display = 'none';
  }
};

const handleSearch = (e) => {
  const query = e.target.value.toLowerCase().trim();
  const resultsContainer = document.getElementById('searchResults');
  
  if (query.length === 0) {
    resultsContainer.style.display = 'none';
    return;
  }
  
  filteredProducts = allProducts.filter(product => 
    product.name.toLowerCase().includes(query) || 
    (product.description && product.description.toLowerCase().includes(query))
  );
  
  if (filteredProducts.length === 0) {
    resultsContainer.innerHTML = `
      <div class="search-result-item" style="color: var(--text-secondary); cursor: default;">
        Tidak ditemukan produk dengan kata kunci "${query}"
      </div>
    `;
    resultsContainer.style.display = 'block';
  } else {
    resultsContainer.innerHTML = filteredProducts.map(product => `
      <div class="search-result-item" data-product-id="${product.id}">
        <div>
          <strong>${product.name}</strong>
          ${product.description ? `<br><small style="color: var(--text-secondary);">${product.description}</small>` : ''}
        </div>
        <small style="color: var(--text-secondary);">${product.releaseDate || 'No Date'}</small>
      </div>
    `).join('');
    resultsContainer.style.display = 'block';
    
    resultsContainer.querySelectorAll('.search-result-item[data-product-id]').forEach(item => {
      item.addEventListener('click', () => {
        const productId = item.dataset.productId;
        handleProductSelect(productId);
      });
    });
  }
};

const handleClearSelection = () => {
  selectedProduct = null;
  document.getElementById('productSearch').value = '';
  document.getElementById('selectedProductInfo').style.display = 'none';
  document.getElementById('componentFormContainer').innerHTML = '';
  document.getElementById('productSearch').focus();
};

const handleProductSelect = async (productId) => {
  const container = document.getElementById('componentFormContainer');
  
  if (!productId) {
    container.innerHTML = '';
    selectedProduct = null;
    return;
  }
  
  selectedProduct = allProducts.find(p => p.id === productId);
  
  if (!selectedProduct) {
    container.innerHTML = '';
    return;
  }
  
  document.getElementById('searchResults').style.display = 'none';
  
  document.getElementById('selectedProductInfo').style.display = 'block';
  document.getElementById('selectedProductName').textContent = selectedProduct.name;
  document.getElementById('productSearch').value = '';
  
  showLoading('Memuat komponen...');
  
  if (selectedProduct.componentsDetail && selectedProduct.componentsDetail.length > 0) {
    selectedProduct.componentsDetail = COMPONENT_TEMPLATES.map(template => {
      const existing = selectedProduct.componentsDetail.find(c => 
        c.category === template.name || c.id === template.id
      );
      
      if (existing) {
        return {
          id: template.id,
          category: template.name,
          name: existing.name || '',
          specification: existing.specification || '',
          unit: existing.unit || 1,
          price: existing.price || 0,
          total: existing.total || 0
        };
      } else {
        return {
          id: template.id,
          category: template.name,
          name: '',
          specification: '',
          unit: 1,
          price: 0,
          total: 0
        };
      }
    });
  } else {
    selectedProduct.componentsDetail = COMPONENT_TEMPLATES.map(template => ({
      id: template.id,
      category: template.name,
      name: '',
      specification: '',
      unit: 1,
      price: 0,
      total: 0
    }));
  }
  
  hideLoading();
  renderComponentForm();
};

const renderComponentForm = () => {
  const container = document.getElementById('componentFormContainer');
  
  const totalPrice = selectedProduct.componentsDetail.reduce((sum, comp) => sum + comp.total, 0);
  
  container.innerHTML = `
    <div class="card">
      <div class="card-header">
        <div>
          <h2 class="card-title">Komponen untuk: ${selectedProduct.name}</h2>
          <p style="color: var(--text-secondary); font-size: 0.875rem; margin-top: 0.25rem;">
            Isi detail komponen untuk produk ini
          </p>
        </div>
      </div>
      
      <form id="componentForm" style="padding: 1.5rem;">
        ${COMPONENT_TEMPLATES.map((template, index) => {
          const comp = selectedProduct.componentsDetail[index];
          return `
            <div class="component-section" style="margin-bottom: 2rem; padding: 1.5rem; background: var(--bg-main); border-radius: 8px;">
              <div style="display: flex; align-items: center; gap: 0.75rem; margin-bottom: 1rem;">
                <span style="font-size: 1.5rem;">${template.icon}</span>
                <h3 style="margin: 0; font-size: 1.125rem; color: var(--text-primary);">${template.name}</h3>
              </div>
              
              <div style="display: grid; gap: 1rem;">
                <div class="form-group" style="margin-bottom: 0;">
                  <label class="form-label">Nama Komponen</label>
                  <input 
                    type="text" 
                    class="form-input" 
                    data-index="${index}"
                    data-field="name"
                    placeholder="${template.placeholder}"
                    value="${comp.name}"
                  >
                </div>
                
                <div class="form-group" style="margin-bottom: 0;">
                  <label class="form-label">Spesifikasi</label>
                  <textarea 
                    class="form-input" 
                    data-index="${index}"
                    data-field="specification"
                    placeholder="Detail spesifikasi komponen"
                    rows="2"
                  >${comp.specification}</textarea>
                </div>
                
                <div style="display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 1rem;">
                  <div class="form-group" style="margin-bottom: 0;">
                    <label class="form-label">Satuan (qty)</label>
                    <input 
                      type="number" 
                      class="form-input" 
                      data-index="${index}"
                      data-field="unit"
                      placeholder="1"
                      min="1"
                      value="${comp.unit || 1}"
                    >
                  </div>
                  
                  <div class="form-group" style="margin-bottom: 0;">
                    <label class="form-label">Harga Satuan (Rp)</label>
                    <input 
                      type="number" 
                      class="form-input" 
                      data-index="${index}"
                      data-field="price"
                      placeholder="0"
                      min="0"
                      value="${comp.price || 0}"
                    >
                  </div>
                  
                  <div class="form-group" style="margin-bottom: 0;">
                    <label class="form-label">Total Harga</label>
                    <input 
                      type="text" 
                      class="form-input" 
                      style="background: var(--bg-card); font-weight: 600; color: var(--primary);"
                      value="${formatRupiah(comp.total)}"
                      readonly
                    >
                  </div>
                </div>
              </div>
            </div>
          `;
        }).join('')}
        
        <!-- Total Harga Card -->
        <div style="margin-top: 2rem; padding: 1.5rem; background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); border-radius: 8px; color: white;">
          <div style="display: flex; justify-content: space-between; align-items: center;">
            <div>
              <p style="opacity: 0.9; margin-bottom: 0.5rem;">Total Harga Produk</p>
              <h2 id="totalPrice" style="font-size: 2rem; font-weight: 700; margin: 0;">${formatRupiah(totalPrice)}</h2>
            </div>
            <div style="font-size: 3rem; opacity: 0.3;">💰</div>
          </div>
        </div>
        
        <div style="display: flex; gap: 1rem; justify-content: flex-end; margin-top: 2rem;">
          <button type="button" class="btn btn-secondary" id="resetBtn">
            Reset
          </button>
          <button type="submit" class="btn btn-primary">
            💾 Simpan Komponen
          </button>
        </div>
      </form>
    </div>
  `;
  
  setupFormListeners();
};

const setupFormListeners = () => {
  const form = document.getElementById('componentForm');
  const inputs = form.querySelectorAll('input[data-index], textarea[data-index]');
  
  inputs.forEach(input => {
    input.addEventListener('input', handleInputChange);
  });
  
  form.addEventListener('submit', handleSaveComponents);
  
  const resetBtn = document.getElementById('resetBtn');
  resetBtn.addEventListener('click', handleReset);
};

const handleInputChange = (e) => {
  const index = parseInt(e.target.dataset.index);
  const field = e.target.dataset.field;
  const value = e.target.value;
  
  if (field === 'unit' || field === 'price') {
    selectedProduct.componentsDetail[index][field] = parseFloat(value) || 0;
    
    const unit = selectedProduct.componentsDetail[index].unit || 0;
    const price = selectedProduct.componentsDetail[index].price || 0;
    selectedProduct.componentsDetail[index].total = unit * price;
    
    const componentSection = e.target.closest('.component-section');
    const totalDisplay = componentSection.querySelector('input[readonly]');
    totalDisplay.value = formatRupiah(selectedProduct.componentsDetail[index].total);
    
    updateGrandTotal();
  } else {
    selectedProduct.componentsDetail[index][field] = value;
  }
};

const updateGrandTotal = () => {
  const totalPrice = selectedProduct.componentsDetail.reduce((sum, comp) => sum + comp.total, 0);
  const totalDisplay = document.getElementById('totalPrice');
  if (totalDisplay) {
    totalDisplay.textContent = formatRupiah(totalPrice);
  }
};

const handleSaveComponents = async (e) => {
  e.preventDefault();
  
  if (!selectedProduct) {
    showToast('Pilih produk terlebih dahulu', 'error');
    return;
  }
  
  const hasData = selectedProduct.componentsDetail.some(comp => 
    comp.name.trim() !== '' || comp.specification.trim() !== '' || comp.price > 0
  );
  
  if (!hasData) {
    showToast('Mohon isi minimal satu komponen', 'error');
    return;
  }
  
  if (!showConfirm('Simpan data komponen untuk produk ini?')) {
    return;
  }
  
  showLoading('Menyimpan komponen...');
  
  try {
    const componentsWithId = selectedProduct.componentsDetail.map((comp, index) => ({
      ...comp,
      id: `${selectedProduct.id}.${index + 1}`
    }));
    
    const totalPrice = componentsWithId.reduce((sum, comp) => sum + comp.total, 0);
    
    await updateProduct(selectedProduct.id, {
      componentsDetail: componentsWithId,
      totalPrice: totalPrice,
      components: componentsWithId.filter(c => c.name.trim() !== '')
    });
    
    showToast('Komponen berhasil disimpan', 'success');
    
    allProducts = await getProducts();
    selectedProduct = allProducts.find(p => p.id === selectedProduct.id);
    
    renderComponentForm();
    
  } catch (error) {
    console.error('Error saving components:', error);
    showToast('Gagal menyimpan komponen', 'error');
  } finally {
    hideLoading();
  }
};

const handleReset = () => {
  if (!showConfirm('Apakah Anda yakin ingin mereset semua input? Data yang belum disimpan akan hilang.')) {
    return;
  }
  
  selectedProduct.componentsDetail = COMPONENT_TEMPLATES.map(template => ({
    id: template.id,
    category: template.name,
    name: '',
    specification: '',
    unit: 1,
    price: 0,
    total: 0
  }));
  
  renderComponentForm();
  showToast('Form berhasil direset', 'info');
};