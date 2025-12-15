import { renderNavbar, setupNavbarListeners } from '../shared/navbar.js';
import { renderSidebar, setupSidebarListeners } from '../shared/sidebar.js';
import { getProducts, getVendors, calculateEstimation, saveEstimation, generateEstimationPdf } from '../../services/api.js';
import { formatRupiah, formatDate, showToast, showLoading, hideLoading, showConfirm } from '../../services/utils.js';

let products = [];
let vendors = [];
let currentEstimation = null;
let filteredProductNames = [];

export const renderUserEstimation = async () => {
  const app = document.getElementById('app');
  
  showLoading('Memuat data...');
  products = await getProducts();
  vendors = await getVendors();
  hideLoading();
  
  const uniqueProductNames = [...new Set(products.map(p => p.name))];
  filteredProductNames = [...uniqueProductNames];
  
  app.innerHTML = `
    ${renderNavbar()}
    
    <div class="layout-with-sidebar">
      ${renderSidebar('user')}
      
      <main class="main-content">
        <div class="page-header">
          <h1 class="page-title">📊 Estimasi Harga Pengadaan</h1>
          <p class="page-subtitle">Hitung estimasi harga berdasarkan riwayat pengadaan dan kurs terkini</p>
        </div>
        
        <!-- Info Box -->
        <div class="card" style="background: linear-gradient(135deg,#667eea,#764ba2);color:white;margin-bottom:1.5rem;">
          <h3 style="margin-bottom: 0.5rem;">💡 Cara Kerja Estimasi</h3>
          <ol style="margin: 0; padding-left: 1.5rem;">
            <li>Sistem mencari riwayat pengadaan produk dengan nama yang sama</li>
            <li>Harga dinormalisasi berdasarkan kurs Jisdor terkini</li>
            <li>Dihitung rata-rata dari semua riwayat yang ditemukan</li>
          </ol>
          <div style="margin-top: 1rem; padding: 0.75rem; background: rgba(255,255,255,0.1); border-radius: 6px; font-size: 0.875rem;">
            ℹ️ <strong>Note:</strong> Sistem mengambil kurs JISDOR dari API backend untuk normalisasi historis.
          </div>
        </div>
        
        <!-- Form Input Estimasi -->
        <div class="card">
          <div class="card-header">
            <h2 class="card-title">📝 Input Data Estimasi</h2>
          </div>
          
          <form id="estimationForm" style="padding: 1.5rem;">
            ${products.length === 0 ? `
              <div style="text-align: center; padding: 2rem; color: var(--text-secondary);">
                <div style="font-size: 3rem; margin-bottom: 1rem;">📦</div>
                <p>Belum ada produk</p>
                <p style="font-size: 0.875rem;">
                  Hubungi admin untuk menambahkan produk.
                </p>
              </div>
            ` : `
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
              
              <div id="selectedProductInfo" style="display: none; padding: 1rem; background: var(--bg-main); border-radius: 6px; margin-bottom: 1rem;">
                <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 0.5rem;">
                  <div>
                    <p style="font-size: 0.875rem; color: var(--text-secondary); margin-bottom: 0.25rem;">Produk Dipilih:</p>
                    <h3 id="selectedProductName" style="margin: 0; color: var(--primary);"></h3>
                  </div>
                  <button type="button" id="clearSelection" class="btn btn-sm btn-secondary">
                    ✕ Ganti
                  </button>
                </div>
                <div id="productInfo" style="border-top: 1px solid var(--border); padding-top: 0.75rem;">
                  <p id="infoText" style="margin: 0; color: var(--text-secondary); font-size: 0.875rem;"></p>
                </div>
              </div>
              
              <button type="submit" class="btn btn-primary" style="width: 100%;">
                🧮 Hitung Estimasi
              </button>
            `}
          </form>
        </div>
        
        <!-- Hasil Estimasi -->
        <div id="resultSection" style="display: none;">
          <div class="card" style="background:linear-gradient(135deg,#f093fb,#f5576c);color:white;">
            <div style="text-align:center">
              <p style="opacity: 0.9; margin-bottom: 0.5rem;">💰 Total Estimasi Harga</p>
              <h1 id="totalEstimasi" style="font-size: 2.5rem; font-weight: 700; margin: 0.5rem 0;">Rp 0</h1>
              <p id="totalEstimasiUSD" style="font-size: 1.25rem; font-weight: 600; margin: 0;">≈ $0.00</p>
              <p id="estimasiDate" style="opacity: 0.8; font-size: 0.875rem;">-</p>

              <div style="margin-top:1.5rem;display:flex;gap:1rem;justify-content:center;flex-wrap:wrap;">
                <button id="exportPdfBtn" class="btn btn-success" style="background:white;color:#f5576c;">
                  📄 Export PDF
                </button>
                <button id="newEstimationBtn" class="btn btn-secondary" style="background:rgba(255,255,255,0.2);">
                  🔄 Estimasi Baru
                </button>
              </div>
            </div>
          </div>

          <div class="card">
            <div class="card-header">
              <h2 class="card-title">📈 Detail Normalisasi Harga</h2>
              <span id="badgeRiwayat" class="badge badge-primary">-</span>
            </div>
            <div class="table-container">
              <table>
                <thead>
                  <tr>
                    <th>Tahun</th>
                    <th>Harga Asli</th>
                    <th>Kurs Asli</th>
                    <th>Kurs Sekarang</th>
                    <th>Selisih</th>
                    <th>Harga Normalisasi</th>
                  </tr>
                </thead>
                <tbody id="riwayatTable"></tbody>
                <tfoot>
                  <tr style="background: var(--bg-main); font-weight: 600;">
                    <td colspan="5" style="text-align:right;">Rata-rata Estimasi:</td>
                    <td id="avgPrice" style="color: var(--primary); font-size: 1.1rem;">-</td>
                  </tr>
                </tfoot>
              </table>
            </div>
          </div>
        </div>
      </main>
    </div>
  `;
  
  setupNavbarListeners();
  setupSidebarListeners();
  setupEstimationListeners();
};

const setupEstimationListeners = () => {
  const estimationForm = document.getElementById('estimationForm');
  const productSearch = document.getElementById('productSearch');
  const clearSelection = document.getElementById('clearSelection');
  
  if (productSearch) {
    productSearch.addEventListener('input', handleSearch);
    
    document.addEventListener('click', handleClickOutside);
  }
  
  if (clearSelection) {
    clearSelection.addEventListener('click', handleClearSelection);
  }
  
  if (estimationForm) {
    estimationForm.addEventListener('submit', handleCalculateEstimation);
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
  
  const uniqueProductNames = [...new Set(products.map(p => p.name))];
  
  filteredProductNames = uniqueProductNames.filter(name => 
    name.toLowerCase().includes(query)
  );
  
  if (filteredProductNames.length === 0) {
    resultsContainer.innerHTML = `
      <div class="search-result-item" style="color: var(--text-secondary); cursor: default;">
        Tidak ditemukan produk dengan kata kunci "${query}"
      </div>
    `;
    resultsContainer.style.display = 'block';
  } else {
    resultsContainer.innerHTML = filteredProductNames.map(name => {
      const relatedProducts = products.filter(p => p.name === name);
      return `
        <div class="search-result-item" data-product-name="${name}">
          <div>
            <strong>${name}</strong>
            <br>
            <small style="color: var(--text-secondary);">
              ${relatedProducts.length} riwayat pengadaan
            </small>
          </div>
        </div>
      `;
    }).join('');
    resultsContainer.style.display = 'block';
    
    resultsContainer.querySelectorAll('.search-result-item[data-product-name]').forEach(item => {
      item.addEventListener('click', () => {
        const productName = item.dataset.productName;
        handleProductSelect(productName);
      });
    });
  }
};

const handleClearSelection = () => {
  currentEstimation = null;
  document.getElementById('productSearch').value = '';
  document.getElementById('selectedProductInfo').style.display = 'none';
  document.getElementById('resultSection').style.display = 'none';
  document.getElementById('productSearch').focus();
};

const handleProductSelect = (productName) => {
  if (!productName) return;
  
  document.getElementById('searchResults').style.display = 'none';
  
  document.getElementById('selectedProductInfo').style.display = 'block';
  document.getElementById('selectedProductName').textContent = productName;
  document.getElementById('productSearch').value = '';
  
  const relatedProducts = products.filter(p => p.name === productName);
  
  document.getElementById('infoText').innerHTML = `
    Ditemukan <strong>${relatedProducts.length} riwayat pengadaan</strong> untuk produk ini.
    ${relatedProducts.map(p => `<br>• ${formatDate(p.releaseDate)} - ${formatRupiah(p.totalPrice)}`).join('')}
  `;
};

const handleCalculateEstimation = async (e) => {
  e.preventDefault();
  
  const selectedProductName = document.getElementById('selectedProductName')?.textContent;
  
  if (!selectedProductName) {
    showToast('Pilih produk terlebih dahulu', 'error');
    return;
  }
  
  showLoading('Menghitung estimasi...');
  
  try {
    const relatedProducts = products.filter(p => p.name === selectedProductName);
    
    if (relatedProducts.length === 0) {
      throw new Error('Tidak ada riwayat pengadaan untuk produk ini');
    }
    
    const resp = await calculateEstimation(selectedProductName);
    if (!resp || !resp.success || !resp.data) throw new Error(resp?.error || 'Gagal mendapatkan estimasi dari server');
    const d = resp.data;
    currentEstimation = {
      productName: d.productName,
      estimatedPrice: d.estimatedPrice,
      estimatedPriceUSD: d.estimatedPriceUSD,
      kursSekarang: d.kursSekarang,
      riwayatPengadaan: d.riwayatPengadaan,
      jumlahRiwayat: d.jumlahRiwayat,
      tanggal: d.tanggal
    };
    
    displayEstimationResult(currentEstimation);
    
    hideLoading();
    showToast('Estimasi berhasil dihitung!', 'success');
    
  } catch (err) {
    hideLoading();
    console.error('Error:', err);
    if (err.status === 401) {
      showToast('Silakan login terlebih dahulu untuk melakukan estimasi', 'error');
      return;
    }
    if (err.status === 403) {
      showToast('Akses ditolak: Anda tidak memiliki izin untuk melakukan tindakan ini', 'error');
      return;
    }
    showToast(err.message || 'Terjadi kesalahan saat menghitung estimasi', 'error');
  }
};


const formatUSD = (value) => {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 2
  }).format(value);
};

const displayEstimationResult = (est) => {
  document.getElementById('resultSection').style.display = 'block';
  document.getElementById('resultSection').scrollIntoView({ behavior: 'smooth', block: 'start' });

  document.getElementById('totalEstimasi').textContent = formatRupiah(est.estimatedPrice);
  document.getElementById('totalEstimasiUSD').textContent =`≈ ${formatUSD(est.estimatedPriceUSD)} (kurs ${est.kursSekarang.toLocaleString('id-ID')})`;
  document.getElementById('estimasiDate').textContent = `Tanggal: ${formatDate(est.tanggal)}`;
  document.getElementById('badgeRiwayat').textContent = `${est.jumlahRiwayat || est.riwayatPengadaan.length} riwayat`;

  document.getElementById('riwayatTable').innerHTML = est.riwayatPengadaan
    .map((r) => {
      const selisih = est.kursSekarang - r.kursAsli;
      const persenSelisih = ((selisih / r.kursAsli) * 100).toFixed(2);
      return `
        <tr>
          <td><strong>${r.tahun}</strong></td>
          <td>${formatRupiah(r.hargaAsli)}</td>
          <td>Rp ${r.kursAsli.toLocaleString('id-ID')}</td>
          <td>Rp ${est.kursSekarang.toLocaleString('id-ID')}</td>
          <td>
            <span style="color: ${selisih >= 0 ? 'var(--success)' : 'var(--danger)'};">
              ${selisih >= 0 ? '+' : ''}${selisih.toLocaleString('id-ID')} 
              (${selisih >= 0 ? '+' : ''}${persenSelisih}%)
            </span>
          </td>
          <td><strong>${formatRupiah(r.hargaNormalisasi)}</strong></td>
        </tr>
      `;
    })
    .join('');

  document.getElementById('avgPrice').textContent = formatRupiah(est.estimatedPrice);

  document.getElementById('exportPdfBtn').onclick = handleExportPDF;
  document.getElementById('newEstimationBtn').onclick = () => {
    document.getElementById('resultSection').style.display = 'none';
    document.getElementById('selectedProductInfo').style.display = 'none';
    document.getElementById('productSearch').value = '';
    currentEstimation = null;
    document.getElementById('productSearch').focus();
  };
};

const handleExportPDF = () => {
  if (!currentEstimation) return;
  showLoading('Menyiapkan PDF...');
  generateEstimationPdf(currentEstimation.productName)
    .then((ok) => {
      hideLoading();
      if (ok) showToast('PDF berhasil dibuat dan dibuka di tab baru', 'success');
      else showToast('Gagal membuat PDF', 'error');
    })
    .catch((err) => {
      hideLoading();
      console.error(err);
      showToast('Terjadi kesalahan saat membuat PDF', 'error');
    });
};