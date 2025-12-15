import { renderNavbar, setupNavbarListeners } from '../shared/navbar.js';
import { renderSidebar, setupSidebarListeners } from '../shared/sidebar.js';
import { getProducts, getVendors, getKurs } from '../../services/api.js';
import { formatRupiah, showLoading, hideLoading } from '../../services/utils.js';

let allProducts = [];
let vendors = [];
let kursJisdor = 0;
let filteredProducts = [];

export const renderUserDashboard = async () => {
  const app = document.getElementById('app');
  
  showLoading('Memuat data laptop...');
  allProducts = await getProducts();
  vendors = await getVendors();
  kursJisdor = await getKurs();
  filteredProducts = [...allProducts];
  hideLoading();
  
  const getVendorName = (vendorId) => {
    const vendor = vendors.find(v => v.id === vendorId);
    return vendor ? vendor.name : 'Unknown';
  };
  
  const totalLaptops = allProducts.length;
  const avgPrice = allProducts.length > 0 
    ? allProducts.reduce((sum, p) => sum + p.totalPrice, 0) / allProducts.length 
    : 0;
  const minPrice = allProducts.length > 0 
    ? Math.min(...allProducts.map(p => p.totalPrice || 0)) 
    : 0;
  const maxPrice = allProducts.length > 0 
    ? Math.max(...allProducts.map(p => p.totalPrice || 0)) 
    : 0;
  
  app.innerHTML = `
    ${renderNavbar()}
    
    <div class="layout-with-sidebar">
      ${renderSidebar('user')}
      
      <main class="main-content">
        <div class="page-header">
          <h1 class="page-title">🏠 Dashboard Pengadaan Laptop</h1>
          <p class="page-subtitle">Temukan laptop yang sesuai dengan kebutuhan Anda</p>
        </div>
        
        <!-- Statistik Cards -->
        <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(250px, 1fr)); gap: 1.5rem; margin-bottom: 2rem;">
          <div class="card" style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white;">
            <div style="display: flex; flex-direction: column; gap: 0.5rem;">
              <div style="display: flex; justify-content: space-between; align-items: center;">
                <p style="opacity: 0.9; margin: 0;">Total Laptop</p>
                <div style="font-size: 2.5rem; opacity: 0.5;">💻</div>
              </div>
              <h2 style="font-size: 2rem; font-weight: 700; margin: 0; word-break: break-word;">${totalLaptops}</h2>
            </div>
          </div>
          
          <div class="card" style="background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%); color: white;">
            <div style="display: flex; flex-direction: column; gap: 0.5rem;">
              <div style="display: flex; justify-content: space-between; align-items: center;">
                <p style="opacity: 0.9; margin: 0;">Harga Rata-rata</p>
                <div style="font-size: 2.5rem; opacity: 0.5;">💰</div>
              </div>
              <h2 style="font-size: 1.5rem; font-weight: 700; margin: 0; word-break: break-word; line-height: 1.2;">${formatRupiah(avgPrice)}</h2>
            </div>
          </div>
          
          <div class="card" style="background: linear-gradient(135deg, #4facfe 0%, #00f2fe 100%); color: white;">
            <div style="display: flex; flex-direction: column; gap: 0.5rem;">
              <div style="display: flex; justify-content: space-between; align-items: center;">
                <p style="opacity: 0.9; margin: 0;">Kurs Jisdor</p>
                <div style="font-size: 2.5rem; opacity: 0.5;">💱</div>
              </div>
              <h2 style="font-size: 1.5rem; font-weight: 700; margin: 0; word-break: break-word; line-height: 1.2;">Rp ${kursJisdor.toLocaleString('id-ID')}</h2>
            </div>
          </div>
          
          <div class="card" style="background: linear-gradient(135deg, #43e97b 0%, #38f9d7 100%); color: white;">
            <div style="display: flex; flex-direction: column; gap: 0.5rem;">
              <div style="display: flex; justify-content: space-between; align-items: center;">
                <p style="opacity: 0.9; margin: 0;">Range Harga</p>
                <div style="font-size: 2.5rem; opacity: 0.5;">📊</div>
              </div>
              <h2 style="font-size: 1.25rem; font-weight: 700; margin: 0; word-break: break-word; line-height: 1.2;">${formatRupiah(minPrice)} - ${formatRupiah(maxPrice)}</h2>
            </div>
          </div>
        </div>
        
        <!-- Search & Filter Section -->
        <div class="card" style="margin-bottom: 2rem;">
          <div class="card-header">
            <h2 class="card-title">🔍 Cari & Filter Laptop</h2>
          </div>
          
          <div style="padding: 1.5rem;">
            <!-- Tab Navigation -->
            <div style="display: flex; gap: 1rem; border-bottom: 2px solid var(--border); margin-bottom: 1.5rem;">
              <button class="filter-tab active" data-tab="search">
                🔍 Pencarian
              </button>
              <button class="filter-tab" data-tab="recommendation">
                ⭐ Rekomendasi
              </button>
            </div>
            
            <!-- Search Tab -->
            <div class="filter-content active" id="searchTab">
              <div style="max-width: 600px;">
                <div class="form-group">
                  <label class="form-label">Cari Nama Laptop</label>
                  <input 
                    type="text" 
                    id="searchInput" 
                    class="form-input" 
                    placeholder="Ketik nama laptop yang Anda cari..."
                  >
                </div>
              </div>
            </div>
            
            <!-- Recommendation Tab -->
            <div class="filter-content" id="recommendationTab">
              <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(300px, 1fr)); gap: 1.5rem;">
                <div class="form-group">
                  <label class="form-label">Budget Maksimal (Rp)</label>
                  <input 
                    type="number" 
                    id="budgetInput" 
                    class="form-input" 
                    placeholder="Contoh: 15000000"
                    min="0"
                  >
                </div>
                
                <div class="form-group">
                  <label class="form-label">Vendor</label>
                  <select id="vendorFilter" class="form-select">
                    <option value="">Semua Vendor</option>
                    ${vendors.map(v => `<option value="${v.id}">${v.name}</option>`).join('')}
                  </select>
                </div>
                
                <div class="form-group">
                  <label class="form-label">Komponen yang Dicari</label>
                  <input 
                    type="text" 
                    id="componentSearch" 
                    class="form-input" 
                    placeholder="Contoh: RTX 3060, i7, 16GB"
                  >
                  <p style="font-size: 0.75rem; color: var(--text-secondary); margin-top: 0.5rem;">
                    💡 Pisahkan dengan koma untuk pencarian multiple
                  </p>
                </div>
                
                <div class="form-group">
                  <label class="form-label">Tahun Rilis Minimal</label>
                  <select id="yearFilter" class="form-select">
                    <option value="">Semua Tahun</option>
                    <option value="2025">2025</option>
                    <option value="2024">2024</option>
                    <option value="2023">2023</option>
                    <option value="2022">2022</option>
                    <option value="2021">2021</option>
                    <option value="2020">2020</option>
                  </select>
                </div>
              </div>
              
              <div style="display: flex; gap: 1rem; margin-top: 1.5rem;">
                <button class="btn btn-primary" id="applyFilterBtn">
                  ✓ Terapkan Filter
                </button>
                <button class="btn btn-secondary" id="resetFilterBtn">
                  ↺ Reset
                </button>
              </div>
            </div>
          </div>
        </div>
        
        <!-- Products Grid -->
        <div id="productsContainer">
          ${renderProductsGrid(filteredProducts, getVendorName, kursJisdor)}
        </div>
      </main>
    </div>
    
    <!-- Modal Detail Laptop -->
    <div class="modal" id="detailModal">
      <div class="modal-content" style="max-width: 800px;">
        <div class="modal-header">
          <h3 class="modal-title" id="detailModalTitle">Detail Laptop</h3>
          <button class="modal-close" id="closeDetailModal">&times;</button>
        </div>
        <div class="modal-body" id="detailModalBody">
          <!-- Detail will be rendered here -->
        </div>
      </div>
    </div>
  `;
  
  setupNavbarListeners();
  setupSidebarListeners();
  setupDashboardListeners(getVendorName);
};

const renderProductsGrid = (products, getVendorName, kurs) => {
  if (products.length === 0) {
    return `
      <div class="card">
        <div style="text-align: center; padding: 3rem; color: var(--text-secondary);">
          <div style="font-size: 3rem; margin-bottom: 1rem;">🔍</div>
          <p>Tidak ada laptop yang ditemukan</p>
          <p style="font-size: 0.875rem;">Coba ubah kriteria pencarian Anda</p>
        </div>
      </div>
    `;
  }
  
  return `
    <div style="display: grid; grid-template-columns: repeat(auto-fill, minmax(350px, 1fr)); gap: 1.5rem;">
      ${products.map(product => {
        const priceUSD = product.totalPrice / kurs;
        const hasComponents = product.componentsDetail && product.componentsDetail.some(c => c.name.trim() !== '');
        
        return `
          <div class="laptop-card">
            <div class="laptop-card-header">
              <div style="display: flex; align-items: center; gap: 0.5rem; margin-bottom: 0.5rem;">
                <span class="badge badge-primary" style="font-size: 0.75rem;">
                  #${product.id}
                </span>
                <span class="badge badge-success" style="font-size: 0.75rem;">
                  ${getVendorName(product.vendorId)}
                </span>
              </div>
              <h3 class="laptop-title">${product.name}</h3>
              ${product.description ? `
                <p class="laptop-description">${product.description}</p>
              ` : ''}
              <p style="font-size: 0.75rem; color: var(--text-secondary); margin-top: 0.5rem;">
                📅 Rilis: ${new Date(product.releaseDate).toLocaleDateString('id-ID', { year: 'numeric', month: 'long' })}
              </p>
            </div>
            
            <div class="laptop-card-body">
              ${hasComponents ? `
                <div class="laptop-specs">
                  <h4 style="font-size: 0.875rem; font-weight: 600; margin-bottom: 0.75rem; color: var(--text-secondary);">
                    Komponen Utama:
                  </h4>
                  <div style="display: flex; flex-direction: column; gap: 0.5rem;">
                    ${product.componentsDetail
                      .filter(c => c.name.trim() !== '')
                      .slice(0, 4)
                      .map(comp => `
                        <div style="display: flex; align-items: center; gap: 0.5rem; font-size: 0.875rem;">
                          <span style="color: var(--primary); font-weight: 600; min-width: 100px;">${comp.category}:</span>
                          <span style="color: var(--text-secondary);">${comp.name}</span>
                        </div>
                      `).join('')}
                    ${product.componentsDetail.filter(c => c.name.trim() !== '').length > 4 ? `
                      <span style="font-size: 0.75rem; color: var(--primary); margin-top: 0.25rem;">
                        +${product.componentsDetail.filter(c => c.name.trim() !== '').length - 4} komponen lainnya
                      </span>
                    ` : ''}
                  </div>
                </div>
              ` : `
                <div style="text-align: center; padding: 1rem; color: var(--text-secondary); font-size: 0.875rem;">
                  ⚠️ Spesifikasi belum tersedia
                </div>
              `}
            </div>
            
            <div class="laptop-card-footer">
              <div class="laptop-price">
                <div class="price-label">Harga</div>
                <div class="price-idr">${formatRupiah(product.totalPrice)}</div>
                <div class="price-usd">≈ $ ${priceUSD.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</div>
              </div>
              <button class="btn btn-primary" onclick="showDetail('${product.id}')">
                👁️ Lihat Detail
              </button>
            </div>
          </div>
        `;
      }).join('')}
    </div>
  `;
};

const setupDashboardListeners = (getVendorName) => {
  const filterTabs = document.querySelectorAll('.filter-tab');
  const filterContents = document.querySelectorAll('.filter-content');
  
  filterTabs.forEach(tab => {
    tab.addEventListener('click', () => {
      const targetTab = tab.dataset.tab;
      
      filterTabs.forEach(t => t.classList.remove('active'));
      filterContents.forEach(c => c.classList.remove('active'));
      
      tab.classList.add('active');
      document.getElementById(targetTab + 'Tab').classList.add('active');
    });
  });
  const searchInput = document.getElementById('searchInput');
  searchInput.addEventListener('input', (e) => {
    const searchTerm = e.target.value.toLowerCase().trim();
    
    if (searchTerm === '') {
      filteredProducts = [...allProducts];
    } else {
      filteredProducts = allProducts.filter(product => 
        product.name.toLowerCase().includes(searchTerm) ||
        product.description?.toLowerCase().includes(searchTerm)
      );
    }
    
    updateProductsDisplay(getVendorName);
  });
  
  const applyFilterBtn = document.getElementById('applyFilterBtn');
  applyFilterBtn.addEventListener('click', () => applyRecommendationFilter(getVendorName));
  
  const resetFilterBtn = document.getElementById('resetFilterBtn');
  resetFilterBtn.addEventListener('click', () => {
    document.getElementById('budgetInput').value = '';
    document.getElementById('vendorFilter').value = '';
    document.getElementById('componentSearch').value = '';
    document.getElementById('yearFilter').value = '';
    
    filteredProducts = [...allProducts];
    updateProductsDisplay(getVendorName);
  });
  
  window.showDetail = (productId) => showProductDetail(productId, getVendorName);
};

const applyRecommendationFilter = (getVendorName) => {
  const budget = parseFloat(document.getElementById('budgetInput').value) || Infinity;
  const vendorId = document.getElementById('vendorFilter').value;
  const componentSearch = document.getElementById('componentSearch').value.toLowerCase().trim();
  const year = document.getElementById('yearFilter').value;
  
  filteredProducts = allProducts.filter(product => {
    if (product.totalPrice > budget) return false;
    
    if (vendorId && product.vendorId !== vendorId) return false;
    
    if (year) {
      const productYear = new Date(product.releaseDate).getFullYear();
      if (productYear < parseInt(year)) return false;
    }
    
    if (componentSearch) {
      const searchTerms = componentSearch.split(',').map(s => s.trim()).filter(s => s);
      
      if (searchTerms.length > 0) {
        const hasMatchingComponent = searchTerms.some(term => {
          return product.componentsDetail?.some(comp => 
            comp.name.toLowerCase().includes(term) ||
            comp.specification?.toLowerCase().includes(term) ||
            comp.category.toLowerCase().includes(term)
          );
        });
        
        if (!hasMatchingComponent) return false;
      }
    }
    
    return true;
  });
  
  updateProductsDisplay(getVendorName);
  
  const resultCount = filteredProducts.length;
  const message = resultCount > 0 
    ? `✓ Ditemukan ${resultCount} laptop yang sesuai` 
    : '⚠️ Tidak ada laptop yang sesuai kriteria';
  
  showToast(message, resultCount > 0 ? 'success' : 'warning');
};

const updateProductsDisplay = (getVendorName) => {
  const container = document.getElementById('productsContainer');
  container.innerHTML = renderProductsGrid(filteredProducts, getVendorName, kursJisdor);
};

const showProductDetail = (productId, getVendorName) => {
  const product = allProducts.find(p => p.id === productId);
  if (!product) return;
  
  const modal = document.getElementById('detailModal');
  const modalTitle = document.getElementById('detailModalTitle');
  const modalBody = document.getElementById('detailModalBody');
  
  const priceUSD = product.totalPrice / kursJisdor;
  const components = product.componentsDetail || [];
  const hasComponents = components.some(c => c.name.trim() !== '');
  
  modalTitle.textContent = product.name;
  
  modalBody.innerHTML = `
    <div style="display: flex; flex-direction: column; gap: 1.5rem;">
      <!-- Product Info -->
      <div>
        <div style="display: flex; gap: 0.5rem; margin-bottom: 1rem;">
          <span class="badge badge-primary">#${product.id}</span>
          <span class="badge badge-success">${getVendorName(product.vendorId)}</span>
        </div>
        ${product.description ? `<p style="color: var(--text-secondary);">${product.description}</p>` : ''}
        <p style="font-size: 0.875rem; color: var(--text-secondary); margin-top: 0.5rem;">
          📅 Tanggal Rilis: ${new Date(product.releaseDate).toLocaleDateString('id-ID', { day: '2-digit', month: 'long', year: 'numeric' })}
        </p>
      </div>
      
      <!-- Price Info -->
      <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); padding: 1.5rem; border-radius: 8px; color: white;">
        <div style="display: flex; justify-content: space-between; align-items: center;">
          <div>
            <p style="opacity: 0.9; margin-bottom: 0.5rem;">Total Harga</p>
            <h2 style="font-size: 2rem; font-weight: 700; margin: 0.5rem 0;">${formatRupiah(product.totalPrice)}</h2>
            <p style="opacity: 0.8; font-size: 1.25rem;">≈ $ ${priceUSD.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</p>
          </div>
          <div style="font-size: 3rem; opacity: 0.3;">💰</div>
        </div>
        <p style="opacity: 0.7; font-size: 0.75rem; margin-top: 1rem;">
          💱 Kurs: Rp ${kursJisdor.toLocaleString('id-ID')} per USD
        </p>
      </div>
      
      <!-- Components Detail -->
      ${hasComponents ? `
        <div>
          <h3 style="margin-bottom: 1rem;">Detail Komponen</h3>
          <div style="display: grid; gap: 0.75rem;">
            ${components.filter(c => c.name.trim() !== '').map(comp => `
              <div class="component-detail-item">
                <div style="display: flex; align-items: center; gap: 0.5rem; margin-bottom: 0.5rem;">
                  <span class="component-id">#${comp.id || 'N/A'}</span>
                  <span class="badge badge-primary" style="font-size: 0.75rem;">${comp.category}</span>
                  ${comp.unit > 1 ? `<span class="badge" style="font-size: 0.75rem; background: var(--text-secondary);">×${comp.unit}</span>` : ''}
                </div>
                <h4 style="font-size: 1rem; font-weight: 600; margin: 0.5rem 0;">${comp.name}</h4>
                ${comp.specification ? `
                  <p style="font-size: 0.875rem; color: var(--text-secondary); margin: 0.5rem 0;">${comp.specification}</p>
                ` : ''}
                <div style="display: flex; justify-content: space-between; align-items: center; margin-top: 0.75rem; padding-top: 0.75rem; border-top: 1px solid var(--border);">
                  <div>
                    <span style="font-size: 0.75rem; color: var(--text-secondary);">Harga Satuan:</span>
                    <span style="font-weight: 600; margin-left: 0.5rem;">${formatRupiah(comp.price)}</span>
                  </div>
                  ${comp.unit > 1 ? `
                    <div>
                      <span style="font-size: 0.75rem; color: var(--text-secondary);">Total:</span>
                      <span style="font-weight: 600; color: var(--primary); margin-left: 0.5rem;">${formatRupiah(comp.total)}</span>
                    </div>
                  ` : ''}
                </div>
              </div>
            `).join('')}
          </div>
        </div>
      ` : `
        <div style="text-align: center; padding: 2rem; background: var(--background); border-radius: 8px;">
          <p style="color: var(--text-secondary);">⚠️ Detail komponen belum tersedia untuk laptop ini</p>
        </div>
      `}
    </div>
  `;
  
  modal.classList.add('show');
  
  const closeBtn = document.getElementById('closeDetailModal');
  closeBtn.addEventListener('click', () => {
    modal.classList.remove('show');
  });
  
  modal.addEventListener('click', (e) => {
    if (e.target === modal) {
      modal.classList.remove('show');
    }
  });
};

const showToast = (message, type = 'info') => {
  console.log(`[${type.toUpperCase()}] ${message}`);
};
