import { renderNavbar, setupNavbarListeners } from '../shared/navbar.js';
import { renderSidebar, setupSidebarListeners } from '../shared/sidebar.js';
import { getProducts, getKurs } from '../../services/api.js';
import { formatRupiah } from '../../services/utils.js';

function formatDate(dateString) {
  if (!dateString) return "-";
  const date = new Date(dateString);
  return date.toLocaleDateString("id-ID", {
    day: "2-digit",
    month: "long",
    year: "numeric"
  });
}

export const renderAdminDashboard = async () => {
  const app = document.getElementById('app');
  
  const products = await getProducts();
  const kurs = await getKurs();
  
  let totalComponents = 0;
  products.forEach(product => {
    if (product.componentsDetail && Array.isArray(product.componentsDetail)) {
      const filledComponents = product.componentsDetail.filter(c => c.name && c.name.trim() !== '');
      totalComponents += filledComponents.length;
    }
  });
  
  const uniqueProductNames = new Set(products.map(p => p.name.toLowerCase().trim()));
  const totalUniqueProducts = uniqueProductNames.size;
  
  const totalPengadaan = products.length;
  
  const totalProductValue = products.reduce((sum, p) => sum + (p.totalPrice || 0), 0);
  
  const recentProducts = products.slice(-5).reverse();
  
  app.innerHTML = `
    ${renderNavbar()}
    
    <div class="layout-with-sidebar">
      ${renderSidebar('admin')}
      
      <main class="main-content">
        <div class="page-header">
          <h1 class="page-title">Dashboard Admin</h1>
          <p class="page-subtitle">Selamat datang di sistem procurement</p>
        </div>
        
        <!-- Statistik Cards -->
        <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(250px, 1fr)); gap: 1.5rem; margin-bottom: 2rem;">
          <div class="card" style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white;">
            <div style="display: flex; justify-content: space-between; align-items: center;">
              <div>
                <p style="opacity: 0.9; margin-bottom: 0.5rem;">Total Produk</p>
                <h2 style="font-size: 2rem; font-weight: 700;">${totalUniqueProducts}</h2>
                <p style="opacity: 0.7; font-size: 0.875rem; margin-top: 0.25rem;">Produk unik</p>
              </div>
              <div style="font-size: 3rem; opacity: 0.5;">📦</div>
            </div>
          </div>
          
          <div class="card" style="background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%); color: white;">
            <div style="display: flex; justify-content: space-between; align-items: center;">
              <div>
                <p style="opacity: 0.9; margin-bottom: 0.5rem;">Total Komponen</p>
                <h2 style="font-size: 2rem; font-weight: 700;">${totalComponents}</h2>
                <p style="opacity: 0.7; font-size: 0.875rem; margin-top: 0.25rem;">Komponen terisi</p>
              </div>
              <div style="font-size: 3rem; opacity: 0.5;">🔧</div>
            </div>
          </div>
          
          <div class="card" style="background: linear-gradient(135deg, #4facfe 0%, #00f2fe 100%); color: white;">
            <div style="display: flex; justify-content: space-between; align-items: center;">
              <div>
                <p style="opacity: 0.9; margin-bottom: 0.5rem;">Total Pengadaan</p>
                <h2 style="font-size: 2rem; font-weight: 700;">${totalPengadaan}</h2>
                <p style="opacity: 0.7; font-size: 0.875rem; margin-top: 0.25rem;">Semua pengadaan</p>
              </div>
              <div style="font-size: 3rem; opacity: 0.5;">📋</div>
            </div>
          </div>
          
          <div class="card" style="background: linear-gradient(135deg, #43e97b 0%, #38f9d7 100%); color: white;">
            <div style="display: flex; justify-content: space-between; align-items: center;">
              <div>
                <p style="opacity: 0.9; margin-bottom: 0.5rem;">Kurs Jisdor</p>
                <h2 style="font-size: 1.5rem; font-weight: 700;">Rp ${kurs.toLocaleString('id-ID')}</h2>
                <p style="opacity: 0.7; font-size: 0.875rem; margin-top: 0.25rem;">Per USD</p>
              </div>
              <div style="font-size: 3rem; opacity: 0.5;">💵</div>
            </div>
          </div>
        </div>
        
        <!-- Produk Terbaru -->
        <div class="card">
          <div class="card-header">
            <h2 class="card-title">Produk Terbaru</h2>
            <span class="badge badge-primary">${products.length} total</span>
          </div>
          
          ${products.length === 0 ? `
            <div style="text-align: center; padding: 3rem; color: var(--text-secondary);">
              <div style="font-size: 3rem; margin-bottom: 1rem;">📦</div>
              <p>Belum ada produk yang ditambahkan</p>
              <button class="btn btn-primary mt-2" id="addProductBtn">
                Tambah Produk
              </button>
            </div>
          ` : `
            <div class="table-container">
              <table>
                <thead>
                  <tr>
                    <th>ID & Nama Produk</th>
                    <th>Tanggal Rilis</th>
                    <th>Komponen</th>
                    <th>Total Harga</th>
                  </tr>
                </thead>
                <tbody>
                  ${recentProducts.map(product => {
                    let componentCount = 0;
                    if (product.componentsDetail && Array.isArray(product.componentsDetail)) {
                      componentCount = product.componentsDetail.filter(c => c.name && c.name.trim() !== '').length;
                    }
                    
                    return `
                      <tr>
                        <td>
                          <div style="display: flex; align-items: center; gap: 0.75rem;">
                            <span class="badge badge-primary" style="font-size: 0.75rem; font-weight: 700;">
                              #${product.id}
                            </span>
                            <strong>${product.name}</strong>
                          </div>
                        </td>
                        <td>${formatDate(product.releaseDate)}</td>
                        <td>
                          <span class="badge ${componentCount > 0 ? 'badge-success' : 'badge-secondary'}">
                            ${componentCount} komponen
                          </span>
                        </td>
                        <td><strong>${formatRupiah(product.totalPrice)}</strong></td>
                      </tr>
                    `;
                  }).join('')}
                </tbody>
              </table>
            </div>
          `}
        </div>
        
        <!-- Info Nilai Total -->
        <div class="card">
          <div class="card-header">
            <h2 class="card-title">Ringkasan Nilai</h2>
          </div>
          <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 1.5rem; padding: 1.5rem;">
            <div style="background: var(--background); padding: 1.5rem; border-radius: 8px;">
              <p style="color: var(--text-secondary); margin-bottom: 0.5rem; font-size: 0.875rem;">Total Nilai Produk</p>
              <h3 style="color: var(--primary); font-size: 1.75rem; margin: 0;">${formatRupiah(totalProductValue)}</h3>
            </div>
            <div style="background: var(--background); padding: 1.5rem; border-radius: 8px;">
              <p style="color: var(--text-secondary); margin-bottom: 0.5rem; font-size: 0.875rem;">Rata-rata Harga</p>
              <h3 style="color: var(--success); font-size: 1.75rem; margin: 0;">
                ${products.length > 0 ? formatRupiah(totalProductValue / products.length) : formatRupiah(0)}
              </h3>
            </div>
          </div>
        </div>
      </main>
    </div>
  `;
  
  setupNavbarListeners();
  setupSidebarListeners();
  
  const addProductBtn = document.getElementById('addProductBtn');
  if (addProductBtn) {
    addProductBtn.addEventListener('click', () => {
      const router = require('../../router/router.js').default;
      router.navigate('/admin/product');
    });
  }
};