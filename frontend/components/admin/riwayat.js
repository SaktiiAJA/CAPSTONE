import { renderNavbar, setupNavbarListeners } from '../shared/navbar.js';
import { renderSidebar, setupSidebarListeners } from '../shared/sidebar.js';
import { getProducts, getVendors, getKursByDate, getKurs } from '../../services/api.js';
import { formatRupiah, formatDate } from '../../services/utils.js';

let allProducts = [];
let vendors = [];
let selectedYear = 'all';

export const renderAdminRiwayat = async () => {
  const app = document.getElementById('app');
  
  allProducts = await getProducts();
  vendors = await getVendors();
  
  const productsByYear = groupProductsByYear(allProducts);
  const years = Object.keys(productsByYear).sort((a, b) => b - a);
  
  if (years.length > 0 && selectedYear === 'all') {
    selectedYear = years[0];
  }
  
  const kursByDate = {};
  const currentKurs = await getKurs();
  const datesSet = new Set();
  allProducts.forEach(p => {
    if (!p || !p.releaseDate) return;
    try {
      const dateISO = new Date(p.releaseDate).toISOString().slice(0, 10);
      datesSet.add(dateISO);
    } catch (e) {
    }
  });

  const dates = Array.from(datesSet);
  if (dates.length > 0) {
    await Promise.all(dates.map(async (d) => {
      try {
        kursByDate[d] = await getKursByDate(d);
      } catch (e) {
        kursByDate[d] = currentKurs;
      }
    }));
  }
  const getVendorName = (vendorId) => {
    const vendor = vendors.find(v => v.id === vendorId);
    return vendor ? vendor.name : 'Unknown Vendor';
  };
  
  const totalProducts = allProducts.length;
  const totalValue = allProducts.reduce((sum, p) => sum + (p.totalPrice || 0), 0);
  const avgValue = totalProducts > 0 ? totalValue / totalProducts : 0;
  
  app.innerHTML = `
    ${renderNavbar()}
    
    <div class="layout-with-sidebar">
      ${renderSidebar('admin')}
      
      <main class="main-content">
        <div class="page-header">
          <h1 class="page-title">Riwayat Pengadaan</h1>
          <p class="page-subtitle">Histori pengadaan laptop per tahun</p>
        </div>
        
        <!-- Statistik Cards -->
        <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(250px, 1fr)); gap: 1.5rem; margin-bottom: 2rem;">
          <div class="card" style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white;">
            <div style="display: flex; justify-content: space-between; align-items: flex-start; gap: 1rem;">
              <div style="flex: 1; min-width: 0;">
                <p style="opacity: 0.9; margin-bottom: 0.5rem;">Total Pengadaan</p>
                <h2 style="font-size: 2rem; font-weight: 700; word-break: break-word;">${totalProducts}</h2>
              </div>
              <div style="font-size: 3rem; opacity: 0.5; flex-shrink: 0;">📦</div>
            </div>
          </div>
          
          <div class="card" style="background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%); color: white;">
            <div style="display: flex; justify-content: space-between; align-items: flex-start; gap: 1rem;">
              <div style="flex: 1; min-width: 0;">
                <p style="opacity: 0.9; margin-bottom: 0.5rem;">Total Nilai</p>
                <h2 style="font-size: 1.5rem; font-weight: 700; word-break: break-word;">${formatRupiah(totalValue)}</h2>
              </div>
              <div style="font-size: 3rem; opacity: 0.5; flex-shrink: 0;">💰</div>
            </div>
          </div>
          
          <div class="card" style="background: linear-gradient(135deg, #4facfe 0%, #00f2fe 100%); color: white;">
            <div style="display: flex; justify-content: space-between; align-items: flex-start; gap: 1rem;">
              <div style="flex: 1; min-width: 0;">
                <p style="opacity: 0.9; margin-bottom: 0.5rem;">Rata-rata Harga</p>
                <h2 style="font-size: 1.5rem; font-weight: 700; word-break: break-word;">${formatRupiah(avgValue)}</h2>
              </div>
              <div style="font-size: 3rem; opacity: 0.5; flex-shrink: 0;">📊</div>
            </div>
          </div>
          
          <div class="card" style="background: linear-gradient(135deg, #43e97b 0%, #38f9d7 100%); color: white;">
            <div style="display: flex; justify-content: space-between; align-items: flex-start; gap: 1rem;">
              <div style="flex: 1; min-width: 0;">
                <p style="opacity: 0.9; margin-bottom: 0.5rem;">Tahun Aktif</p>
                <h2 style="font-size: 2rem; font-weight: 700; word-break: break-word;">${years.length}</h2>
              </div>
              <div style="font-size: 3rem; opacity: 0.5; flex-shrink: 0;">📅</div>
            </div>
          </div>
        </div>
        
        <!-- Riwayat Content -->
        <div class="card">
          ${allProducts.length === 0 ? `
            <div style="text-align: center; padding: 3rem; color: var(--text-secondary);">
              <div style="font-size: 3rem; margin-bottom: 1rem;">📋</div>
              <p>Belum ada riwayat pengadaan</p>
              <p style="font-size: 0.875rem;">Tambahkan produk dengan komponen untuk melihat riwayat</p>
            </div>
          ` : `
            <!-- Year Tabs -->
            <div class="year-tabs">
              ${years.map(year => `
                <button 
                  class="year-tab ${selectedYear === year ? 'active' : ''}" 
                  data-year="${year}"
                >
                  ${year}
                  <span class="year-badge">${productsByYear[year].length}</span>
                </button>
              `).join('')}
            </div>
            
            <!-- Products List -->
            <div class="riwayat-list" id="productsList">
              ${renderProductsList(productsByYear[selectedYear] || [], getVendorName, kursByDate, currentKurs)}
            </div>
          `}
        </div>
      </main>
    </div>
  `;
  
  setupNavbarListeners();
  setupSidebarListeners();
  setupRiwayatListeners();
};

const groupProductsByYear = (products) => {
  const grouped = {};
  
  products.forEach(product => {
    if (!product.releaseDate) return;
    
    const year = new Date(product.releaseDate).getFullYear();
    
    if (!grouped[year]) {
      grouped[year] = [];
    }
    
    grouped[year].push(product);
  });
  
  return grouped;
};

const renderProductsList = (products, getVendorName, kursByDate = {}, currentKurs = 0) => {
  if (products.length === 0) {
    return `
      <div style="text-align: center; padding: 3rem; color: var(--text-secondary);">
        <div style="font-size: 2rem; margin-bottom: 1rem;">📭</div>
        <p>Tidak ada data untuk tahun ini</p>
      </div>
    `;
  }
  
  return `
    <div style="display: flex; flex-direction: column; gap: 1rem; padding: 1.5rem;">
      ${products.map(product => {
        const components = product.componentsDetail || [];
        const hasComponents = components.some(c => c.name.trim() !== '');
            let kursJisdor = currentKurs || 0;
            if (product && product.releaseDate) {
              try {
                const dateISO = new Date(product.releaseDate).toISOString().slice(0, 10);
                kursJisdor = kursByDate[dateISO] || currentKurs;
              } catch (e) {
                kursJisdor = currentKurs;
              }
            }
        
        return `
          <div class="riwayat-card">
            <!-- Header -->
            <div class="riwayat-header">
              <div class="riwayat-info">
                <h3 class="riwayat-title">${product.name}</h3>
                <div class="riwayat-meta">
                  <span class="badge badge-success">
                    <span style="opacity: 0.7;">Vendor:</span> ${getVendorName(product.vendorId)}
                  </span>
                  <span style="color: var(--text-secondary); font-size: 0.875rem;">
                    📅 ${formatDate(product.releaseDate)}
                  </span>
                </div>
                ${product.description ? `
                  <p class="riwayat-desc">${product.description}</p>
                ` : ''}
              </div>
              
              <div class="riwayat-price">
                <div style="text-align: right;">
                  <p style="font-size: 0.875rem; color: var(--text-secondary); margin-bottom: 0.25rem;">Total Harga</p>
                  <h3 style="color: var(--primary); font-size: 1.75rem; margin: 0;">${formatRupiah(product.totalPrice || 0)}</h3>
                </div>
              </div>
            </div>
            
            <!-- Kurs Info -->
            <div class="kurs-info">
              <span style="font-size: 0.875rem; color: var(--text-secondary);">
                💱 Kurs Jisdor (${formatDate(product.releaseDate)}):
              </span>
              <span style="font-weight: 600; color: var(--primary); margin-left: 0.5rem;">
                Rp ${kursJisdor.toLocaleString('id-ID')}
              </span>
            </div>
            
            <!-- Components Toggle -->
            ${hasComponents ? `
              <div class="components-section">
                <button class="components-toggle" data-product-id="${product.id}">
                  <span class="toggle-icon">▶</span>
                  <span class="toggle-text">Lihat Detail Komponen</span>
                  <span class="badge badge-primary">${components.filter(c => c.name.trim() !== '').length} komponen</span>
                </button>
                
                <div class="components-content" id="components-${product.id}" style="display: none;">
                  <div class="components-grid">
                    ${components.filter(c => c.name.trim() !== '').map(comp => `
                      <div class="component-item">
                        <div class="component-item-header">
                          <div style="display: flex; align-items: center; gap: 0.5rem;">
                            <span class="component-id">#${comp.id || 'N/A'}</span>
                            <span class="component-category">${comp.category}</span>
                          </div>
                          ${comp.unit > 1 ? `<span class="component-qty">×${comp.unit}</span>` : ''}
                        </div>
                        <h4 class="component-name">${comp.name}</h4>
                        ${comp.specification ? `
                          <p class="component-spec">${comp.specification}</p>
                        ` : ''}
                        <div class="component-price-info">
                          <div>
                            <span style="font-size: 0.75rem; color: var(--text-secondary);">Harga Satuan:</span>
                            <span style="font-size: 0.875rem; font-weight: 600; margin-left: 0.5rem;">${formatRupiah(comp.price)}</span>
                          </div>
                          ${comp.unit > 1 ? `
                            <div style="margin-top: 0.25rem;">
                              <span style="font-size: 0.75rem; color: var(--text-secondary);">Total:</span>
                              <span style="font-size: 0.875rem; font-weight: 600; color: var(--primary); margin-left: 0.5rem;">${formatRupiah(comp.total)}</span>
                            </div>
                          ` : ''}
                        </div>
                      </div>
                    `).join('')}
                  </div>
                </div>
              </div>
            ` : `
              <div class="no-components">
                <span style="color: var(--text-secondary); font-size: 0.875rem;">
                  ⚠️ Belum ada detail komponen untuk produk ini
                </span>
              </div>
            `}
          </div>
        `;
      }).join('')}
    </div>
  `;
};


const setupRiwayatListeners = () => {
  const yearTabs = document.querySelectorAll('.year-tab');
  yearTabs.forEach(tab => {
    tab.addEventListener('click', async () => {
      selectedYear = tab.dataset.year;
      await renderAdminRiwayat();
    });
  });
  
  const toggleButtons = document.querySelectorAll('.components-toggle');
  toggleButtons.forEach(button => {
    button.addEventListener('click', () => {
      const productId = button.dataset.productId;
      const content = document.getElementById(`components-${productId}`);
      const icon = button.querySelector('.toggle-icon');
      const text = button.querySelector('.toggle-text');
      
      if (content.style.display === 'none') {
        content.style.display = 'block';
        icon.style.transform = 'rotate(90deg)';
        text.textContent = 'Sembunyikan Detail Komponen';
      } else {
        content.style.display = 'none';
        icon.style.transform = 'rotate(0deg)';
        text.textContent = 'Lihat Detail Komponen';
      }
    });
  });
};