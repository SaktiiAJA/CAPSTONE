import { generateId } from './utils.js';
import { auth } from '../firebase/firebase-app.js';

const API_BASE_URL = 'https://backend-production-3ee0c.up.railway.app/api';

const getAuthHeaders = async (headers = {}) => {
  let debugSendAuth = false;
  try {
    if (auth.currentUser) {
      const token = await auth.currentUser.getIdToken();
      debugSendAuth = true;
      const headersObj = {
        ...headers,
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      };
      console.debug('getAuthHeaders: sending Authorization header (firebase token present)');
      return headersObj;
    }

    const devToken = (typeof window !== 'undefined') ? localStorage.getItem('dev_token') : null;
    if (devToken) {
      console.warn('Using dev token from localStorage');
      debugSendAuth = true;
      const headersObj = {
        ...headers,
        'Authorization': `Bearer ${devToken}`,
        'Content-Type': 'application/json'
      };
      console.debug('getAuthHeaders: sending Authorization header (dev token)');
      return headersObj;
    }
  } catch (error) {
    console.error('Error getting auth token:', error);
  }

  if (debugSendAuth) console.debug('getAuthHeaders: debug sendAuth true but no token attached');
  return {
    ...headers,
    'Content-Type': 'application/json'
  };
};

const handleApiError = (error) => {
  console.error('API Error:', error);
  throw error;
};


export const getProducts = async () => {
  try {
    const response = await fetch(`${API_BASE_URL}/products`);
    const data = await response.json();
    if (!data.success) throw new Error(data.error);
    return data.data || [];
  } catch (error) {
    console.error('Error fetching products:', error);
    return [];
  }
};

export const getProductById = async (id) => {
  try {
    const response = await fetch(`${API_BASE_URL}/products/${id}`);
    const data = await response.json();
    if (!data.success) throw new Error(data.error);
    return data.data || null;
  } catch (error) {
    console.error('Error fetching product:', error);
    return null;
  }
};

export const addProduct = async (productData) => {
  try {
    const headers = await getAuthHeaders();
    const response = await fetch(`${API_BASE_URL}/products`, {
      method: 'POST',
      headers,
      credentials: 'include',
      body: JSON.stringify(productData)
    });
    const data = await response.json();
    if (!data.success) throw new Error(data.error);
    return data.data;
  } catch (error) {
    handleApiError(error);
  }
};

export const updateProduct = async (id, productData) => {
  try {
    const headers = await getAuthHeaders();
    const response = await fetch(`${API_BASE_URL}/products/${id}`, {
      method: 'PUT',
      headers,
      credentials: 'include',
      body: JSON.stringify(productData)
    });
    const data = await response.json();
    if (!data.success) throw new Error(data.error);
    return data.data;
  } catch (error) {
    handleApiError(error);
  }
};

export const deleteProduct = async (id) => {
  try {
    const headers = await getAuthHeaders();
    const response = await fetch(`${API_BASE_URL}/products/${id}`, {
      method: 'DELETE',
      headers,
      credentials: 'include'
    });
    const data = await response.json();
    if (!data.success) throw new Error(data.error);
    return true;
  } catch (error) {
    handleApiError(error);
  }
};

export const getComponents = async () => {
  try {
    const response = await fetch(`${API_BASE_URL}/components`);
    const data = await response.json();
    if (!data.success) throw new Error(data.error);
    return data.data || [];
  } catch (error) {
    console.error('Error fetching components:', error);
    return [];
  }
};

export const getComponentById = async (id) => {
  try {
    const response = await fetch(`${API_BASE_URL}/components/${id}`);
    const data = await response.json();
    if (!data.success) throw new Error(data.error);
    return data.data || null;
  } catch (error) {
    console.error('Error fetching component:', error);
    return null;
  }
};

export const addComponent = async (componentData) => {
  try {
    const headers = await getAuthHeaders();
    const response = await fetch(`${API_BASE_URL}/components`, {
      method: 'POST',
      headers,
      credentials: 'include',
      body: JSON.stringify(componentData)
    });
    const data = await response.json();
    if (!data.success) throw new Error(data.error);
    return data.data;
  } catch (error) {
    handleApiError(error);
  }
};

export const updateComponent = async (id, componentData) => {
  try {
    const headers = await getAuthHeaders();
    const response = await fetch(`${API_BASE_URL}/components/${id}`, {
      method: 'PUT',
      headers,
      credentials: 'include',
      body: JSON.stringify(componentData)
    });
    const data = await response.json();
    if (!data.success) throw new Error(data.error);
    return data.data;
  } catch (error) {
    handleApiError(error);
  }
};

export const deleteComponent = async (id) => {
  try {
    const headers = await getAuthHeaders();
    const response = await fetch(`${API_BASE_URL}/components/${id}`, {
      method: 'DELETE',
      headers,
      credentials: 'include'
    });
    const data = await response.json();
    if (!data.success) throw new Error(data.error);
    return { success: true };
  } catch (error) {
    console.error('Error deleting component:', error);
    return { success: false, message: error.message };
  }
};

export const addComponentToProduct = async (productId, componentId) => {
  try {
    const headers = await getAuthHeaders();
    const response = await fetch(`${API_BASE_URL}/products/${productId}/components/${componentId}`, {
      method: 'POST',
      headers,
      credentials: 'include'
    });
    const data = await response.json();
    if (!data.success) throw new Error(data.error);
    return data.data;
  } catch (error) {
    console.error('Error adding component to product:', error);
    return null;
  }
};

export const removeComponentFromProduct = async (productId, componentId) => {
  try {
    const headers = await getAuthHeaders();
    const response = await fetch(`${API_BASE_URL}/products/${productId}/components/${componentId}`, {
      method: 'DELETE',
      headers,
      credentials: 'include'
    });
    const data = await response.json();
    if (!data.success) throw new Error(data.error);
    return data.data;
  } catch (error) {
    console.error('Error removing component from product:', error);
    return null;
  }
};

export const calculateEstimation = async (productName) => {
  try {
    const headers = await getAuthHeaders();

    const response = await fetch(`${API_BASE_URL}/estimations/calculate`, {
      method: 'POST',
      headers,
      credentials: 'include',
      body: JSON.stringify({ productName })
    });
    console.debug('calculateEstimation: sent request - headers:', {authorization: headers?.Authorization});

    if (!response.ok) {
      let bodyText = '';
      try {
        const body = await response.json();
        bodyText = body.error || JSON.stringify(body);
      } catch (err) {
        bodyText = await response.text();
      }
      const err = new Error(`HTTP ${response.status} - ${bodyText || response.statusText}`);
      err.status = response.status;
      throw err;
    }

    const data = await response.json();

    if (!data.success) {
      throw new Error(data.error || 'Gagal menghitung estimasi');
    }

    return data;

  } catch (error) {
    console.error('Error calculate estimation:', error);
    throw error;
  }
};

export const saveEstimation = async (estimationData) => {
  try {
    const headers = await getAuthHeaders();

    const response = await fetch(`${API_BASE_URL}/estimations/save`, {
      method: 'POST',
      headers,
      credentials: 'include',
      body: JSON.stringify(estimationData)
    });

    const data = await response.json();

    if (!data.success) {
      throw new Error(data.error || 'Gagal menyimpan estimasi');
    }

    return data.data;

  } catch (error) {
    console.error('Error save estimation:', error);
    throw error;
  }
};

export const getRiwayat = async () => {
  try {
    const response = await fetch(`${API_BASE_URL}/riwayat`);
    const data = await response.json();

    if (!data.success) throw new Error(data.error);
    return data.data || [];

  } catch (error) {
    console.error('Error fetching riwayat:', error);
    return [];
  }
};
export const deleteRiwayat = async (id) => {
  try {
    const headers = await getAuthHeaders();

    const response = await fetch(`${API_BASE_URL}/riwayat/${id}`, {
      method: 'DELETE',
      headers,
      credentials: 'include'
    });

    const data = await response.json();
    if (!data.success) throw new Error(data.error);

    return true;

  } catch (error) {
    console.error('Error delete riwayat:', error);
    return false;
  }
};

export const generateRiwayatPdf = async (id) => {
  try {
    const response = await fetch(`${API_BASE_URL}/riwayat/${id}/pdf`);
    if (!response.ok) throw new Error('Gagal generate PDF');

    const blob = await response.blob();
    const url = URL.createObjectURL(blob);
    window.open(url);

    return true;

  } catch (error) {
    console.error('Error generating PDF:', error);
    return false;
  }
};

export const generateEstimationPdf = async (productName) => {
  try {
    if (!productName) throw new Error('productName is required');

    let resp;
    try {
      resp = await calculateEstimation(productName);
    } catch (err) {
      try {
        const r = await fetch(`${API_BASE_URL}/estimations/calculate-public`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ productName })
        });
        const jr = await r.json();
        resp = jr;
      } catch (err2) {
        throw new Error(err2?.message || 'Gagal mendapatkan estimasi (fallback)');
      }
    }

    if (!resp || !resp.success || !resp.data) throw new Error(resp?.error || 'Gagal mendapatkan estimasi');

    const d = resp.data;

    const html = `
      <!doctype html>
      <html>
      <head>
        <meta charset="utf-8" />
        <title>Estimasi - ${escapeHtml(d.productName)}</title>
        <style>
          body { font-family: Arial, Helvetica, sans-serif; padding: 24px; color: #222 }
          h1 { margin: 0 0 12px 0 }
          table { width: 100%; border-collapse: collapse; margin-top: 12px }
          th, td { border: 1px solid #ddd; padding: 8px; text-align: left }
          th { background: #f5f5f5 }
          .summary { margin-top: 16px }
        </style>
      </head>
      <body>
        <h1>Estimasi Harga Pengadaan</h1>
        <p><strong>Produk:</strong> ${escapeHtml(d.productName)}</p>
        <p><strong>Tanggal:</strong> ${new Date(d.tanggal).toLocaleString()}</p>

        <div class="summary">
          <p><strong>Total Estimasi (IDR):</strong> ${formatRupiah(d.estimatedPrice)}</p>
          <p><strong>Perkiraan (USD):</strong> $${Number(d.estimatedPriceUSD).toLocaleString(undefined, {minimumFractionDigits:2, maximumFractionDigits:2})}</p>
          <p><strong>Kurs Sekarang:</strong> Rp ${Number(d.kursSekarang).toLocaleString()}</p>
          <p><strong>Jumlah Riwayat:</strong> ${d.jumlahRiwayat}</p>
        </div>

        <h2>Detail Normalisasi Harga</h2>
        <table>
          <thead>
            <tr>
              <th>Tahun</th>
              <th>Harga Asli</th>
              <th>Kurs Asli</th>
              <th>Kurs Sekarang</th>
              <th>Harga Normalisasi</th>
            </tr>
          </thead>
          <tbody>
            ${d.riwayatPengadaan.map(r => `
              <tr>
                <td>${r.tahun || '-'}</td>
                <td>${formatRupiah(r.hargaAsli)}</td>
                <td>Rp ${Number(r.kursAsli).toLocaleString()}</td>
                <td>Rp ${Number(d.kursSekarang).toLocaleString()}</td>
                <td>${formatRupiah(r.hargaNormalisasi)}</td>
              </tr>
            `).join('')}
          </tbody>
        </table>

        ${Array.isArray(d.componentsDetail) && d.componentsDetail.length > 0 ? `
        <h2>Komponen Produk</h2>
        <table>
          <thead>
            <tr>
              <th>Nama</th>
              <th>Kategori</th>
              <th>Spesifikasi</th>
              <th>Unit</th>
              <th>Harga Satuan</th>
              <th>Total</th>
            </tr>
          </thead>
          <tbody>
            ${d.componentsDetail.map(c => `
              <tr>
                <td>${escapeHtml(c.name || c.nama || '-')}</td>
                <td>${escapeHtml(c.category || c.kategori || '')}</td>
                <td>${escapeHtml(c.specification || c.spesifikasi || c.spec || '')}</td>
                <td>${escapeHtml(String(c.unit || c.qty || c.unit || 1))}</td>
                <td>${formatRupiah(c.price || c.harga || 0)}</td>
                <td>${formatRupiah(c.total || (c.price || c.harga || 0) * (c.unit || c.qty || 1))}</td>
              </tr>
            `).join('')}
          </tbody>
        </table>
        ` : ''}

        ${Array.isArray(d.relatedProducts) && d.relatedProducts.length > 0 ? `
        <h2>Riwayat Pengadaan (Detail Produk)</h2>
        ${d.relatedProducts.map(p => `
          <div style="margin-bottom:12px;border:1px solid #eee;padding:8px;">
            <p><strong>Tanggal Pengadaan:</strong> ${escapeHtml(p.releaseDate ? new Date(p.releaseDate).toLocaleDateString() : '-')} &nbsp; <strong>Vendor:</strong> ${escapeHtml(p.vendorName || p.vendorId || '-')}</p>
            <p><strong>Total Harga:</strong> ${formatRupiah(p.totalPrice || 0)}</p>
            ${Array.isArray(p.componentsDetail) && p.componentsDetail.length > 0 ? `
              <table>
                <thead>
                  <tr>
                    <th>Nama</th>
                    <th>Kategori</th>
                    <th>Spesifikasi</th>
                    <th>Unit</th>
                    <th>Harga Satuan</th>
                    <th>Total</th>
                  </tr>
                </thead>
                <tbody>
                  ${p.componentsDetail.map(c => `
                    <tr>
                      <td>${escapeHtml(c.name || c.nama || '-')}</td>
                      <td>${escapeHtml(c.category || c.kategori || '')}</td>
                      <td>${escapeHtml(c.specification || c.spesifikasi || c.spec || '')}</td>
                      <td>${escapeHtml(String(c.unit || c.qty || 1))}</td>
                      <td>${formatRupiah(c.price || c.harga || 0)}</td>
                      <td>${formatRupiah(c.total || (c.price || c.harga || 0) * (c.unit || c.qty || 1))}</td>
                    </tr>
                  `).join('')}
                </tbody>
              </table>
            ` : ''}
          </div>
        `).join('')}
        ` : ''}

        <script>
          // Auto-print when opened (user may cancel)
          window.onload = function() { setTimeout(()=>{ window.print(); }, 250); };
        </script>
      </body>
      </html>
    `;

    const win = window.open('', '_blank');
    if (!win) throw new Error('Blocked by popup blocker');
    win.document.open();
    win.document.write(html);
    win.document.close();

    return true;
  } catch (error) {
    console.error('Error generateEstimationPdf:', error);
    return false;
  }
};

export const generateEstimationPdfFromData = async (d) => {
  try {
    if (!d) throw new Error('data required');

    const html = `
      <!doctype html>
      <html>
      <head>
        <meta charset="utf-8" />
        <title>Estimasi - ${escapeHtml(d.productName)}</title>
        <style>
          body { font-family: Arial, Helvetica, sans-serif; padding: 24px; color: #222 }
          h1 { margin: 0 0 12px 0 }
          table { width: 100%; border-collapse: collapse; margin-top: 12px }
          th, td { border: 1px solid #ddd; padding: 8px; text-align: left }
          th { background: #f5f5f5 }
          .summary { margin-top: 16px }
        </style>
      </head>
      <body>
        <h1>Estimasi Harga Pengadaan</h1>
        <p><strong>Produk:</strong> ${escapeHtml(d.productName)}</p>
        <p><strong>Tanggal:</strong> ${new Date(d.tanggal).toLocaleString()}</p>

        <div class="summary">
          <p><strong>Total Estimasi (IDR):</strong> ${formatRupiah(d.estimatedPrice)}</p>
          <p><strong>Perkiraan (USD):</strong> $${Number(d.estimatedPriceUSD).toLocaleString(undefined, {minimumFractionDigits:2, maximumFractionDigits:2})}</p>
          <p><strong>Kurs Sekarang:</strong> Rp ${Number(d.kursSekarang).toLocaleString()}</p>
          <p><strong>Jumlah Riwayat:</strong> ${d.jumlahRiwayat}</p>
        </div>

        <h2>Detail Normalisasi Harga</h2>
        <table>
          <thead>
            <tr>
              <th>Tahun</th>
              <th>Harga Asli</th>
              <th>Kurs Asli</th>
              <th>Kurs Sekarang</th>
              <th>Harga Normalisasi</th>
            </tr>
          </thead>
          <tbody>
            ${d.riwayatPengadaan.map(r => `
              <tr>
                <td>${r.tahun || '-'}</td>
                <td>${formatRupiah(r.hargaAsli)}</td>
                <td>Rp ${Number(r.kursAsli).toLocaleString()}</td>
                <td>Rp ${Number(d.kursSekarang).toLocaleString()}</td>
                <td>${formatRupiah(r.hargaNormalisasi)}</td>
              </tr>
            `).join('')}
          </tbody>
        </table>

        ${Array.isArray(d.componentsDetail) && d.componentsDetail.length > 0 ? `
        <h2>Komponen Produk</h2>
        <table>
          <thead>
            <tr>
              <th>Nama</th>
              <th>Kategori</th>
              <th>Spesifikasi</th>
              <th>Unit</th>
              <th>Harga Satuan</th>
              <th>Total</th>
            </tr>
          </thead>
          <tbody>
            ${d.componentsDetail.map(c => `
              <tr>
                <td>${escapeHtml(c.name || c.nama || '-')}</td>
                <td>${escapeHtml(c.category || c.kategori || '')}</td>
                <td>${escapeHtml(c.specification || c.spesifikasi || c.spec || '')}</td>
                <td>${escapeHtml(String(c.unit || c.qty || c.unit || 1))}</td>
                <td>${formatRupiah(c.price || c.harga || 0)}</td>
                <td>${formatRupiah(c.total || (c.price || c.harga || 0) * (c.unit || c.qty || 1))}</td>
              </tr>
            `).join('')}
          </tbody>
        </table>
        ` : ''}

        ${Array.isArray(d.relatedProducts) && d.relatedProducts.length > 0 ? `
        <h2>Riwayat Pengadaan (Detail Produk)</h2>
        ${d.relatedProducts.map(p => `
          <div style="margin-bottom:12px;border:1px solid #eee;padding:8px;">
            <p><strong>Tanggal Pengadaan:</strong> ${escapeHtml(p.releaseDate ? new Date(p.releaseDate).toLocaleDateString() : '-')} &nbsp; <strong>Vendor:</strong> ${escapeHtml(p.vendorName || p.vendorId || '-')}</p>
            <p><strong>Total Harga:</strong> ${formatRupiah(p.totalPrice || 0)}</p>
            ${Array.isArray(p.componentsDetail) && p.componentsDetail.length > 0 ? `
              <table>
                <thead>
                  <tr>
                    <th>Nama</th>
                    <th>Kategori</th>
                    <th>Spesifikasi</th>
                    <th>Unit</th>
                    <th>Harga Satuan</th>
                    <th>Total</th>
                  </tr>
                </thead>
                <tbody>
                  ${p.componentsDetail.map(c => `
                    <tr>
                      <td>${escapeHtml(c.name || c.nama || '-')}</td>
                      <td>${escapeHtml(c.category || c.kategori || '')}</td>
                      <td>${escapeHtml(c.specification || c.spesifikasi || c.spec || '')}</td>
                      <td>${escapeHtml(String(c.unit || c.qty || 1))}</td>
                      <td>${formatRupiah(c.price || c.harga || 0)}</td>
                      <td>${formatRupiah(c.total || (c.price || c.harga || 0) * (c.unit || c.qty || 1))}</td>
                    </tr>
                  `).join('')}
                </tbody>
              </table>
            ` : ''}
          </div>
        `).join('')}
        ` : ''}

        <script>
          // Auto-print when opened (user may cancel)
          window.onload = function() { setTimeout(()=>{ window.print(); }, 250); };
        </script>
      </body>
      </html>
    `;

    const win = window.open('', '_blank');
    if (!win) throw new Error('Blocked by popup blocker');
    win.document.open();
    win.document.write(html);
    win.document.close();

    return true;
  } catch (error) {
    console.error('Error generateEstimationPdfFromData:', error);
    return false;
  }
};

const escapeHtml = (s = '') => String(s).replace(/[&<>"']/g, (c) => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c] || c));
const formatRupiah = (value) => {
  try { return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(value); }
  catch (e) { return 'Rp ' + value; }
};

export const getKurs = async () => {
  try {
    const response = await fetch(`${API_BASE_URL}/kurs`);
    const data = await response.json();

    if (!data.success) throw new Error(data.error);
    return data.data.value;

  } catch (error) {
    console.warn('Error fetching kurs, using default value:', error);
    return 15750;
  }
};

export const getKursByDate = async (dateISO) => {
  try {
    const response = await fetch(`${API_BASE_URL}/kurs/${dateISO}`);
    const data = await response.json();

    if (!data.success) throw new Error(data.error);
    return data.data.value;
  } catch (error) {
    console.warn('Error fetching historical kurs, using default value:', dateISO, error);
    try {
      const current = await getKurs();
      return current;
    } catch (err) {
      return 15750;
    }
  }
};

export const updateKurs = async (newKurs) => {
  try {
    const headers = await getAuthHeaders();

    const response = await fetch(`${API_BASE_URL}/kurs`, {
      method: 'PUT',
      headers,
      body: JSON.stringify({ value: newKurs })
    });

    const data = await response.json();

    if (!data.success) throw new Error(data.error);
    return data.data.value;

  } catch (error) {
    console.error('Error update kurs:', error);
    throw error;
  }
};

export const getVendors = async () => {
  try {
    const response = await fetch(`${API_BASE_URL}/vendors`);
    const data = await response.json();
    if (!data.success) throw new Error(data.error);
    return data.data || [];
  } catch (error) {
    console.error('Error fetching vendors:', error);
    return [];
  }
};

export const getVendorById = async (id) => {
  try {
    const response = await fetch(`${API_BASE_URL}/vendors/${id}`);
    const data = await response.json();
    if (!data.success) throw new Error(data.error);
    return data.data || null;
  } catch (error) {
    console.error('Error fetching vendor:', error);
    return null;
  }
};

export const addVendor = async (vendorData) => {
  try {
    const headers = await getAuthHeaders();
    const response = await fetch(`${API_BASE_URL}/vendors`, {
      method: 'POST',
      headers,
      body: JSON.stringify(vendorData)
    });
    const data = await response.json();
    if (!data.success) throw new Error(data.error);
    return data.data;
  } catch (error) {
    handleApiError(error);
  }
};

export const updateVendor = async (id, vendorData) => {
  try {
    const headers = await getAuthHeaders();
    const response = await fetch(`${API_BASE_URL}/vendors/${id}`, {
      method: 'PUT',
      headers,
      body: JSON.stringify(vendorData)
    });
    const data = await response.json();
    if (!data.success) throw new Error(data.error);
    return data.data;
  } catch (error) {
    handleApiError(error);
  }
};

export const deleteVendor = async (id) => {
  try {
    const headers = await getAuthHeaders();
    const response = await fetch(`${API_BASE_URL}/vendors/${id}`, {
      method: 'DELETE',
      headers
    });
    const data = await response.json();
    if (!data.success) throw new Error(data.error);
    return { success: true };
  } catch (error) {
    console.error('Error deleting vendor:', error);
    return { success: false, message: error.message };
  }
};

export const getAuditLogs = async (filters = {}) => {
  try {
    const params = new URLSearchParams();
    if (filters.userId) params.append('userId', filters.userId);
    if (filters.action) params.append('action', filters.action);
    if (filters.resource) params.append('resource', filters.resource);
    if (filters.resourceId) params.append('resourceId', filters.resourceId);
    if (filters.limit) params.append('limit', filters.limit);

    const url = params.toString() ? `${API_BASE_URL}/audit?${params.toString()}` : `${API_BASE_URL}/audit`;

    const headers = await getAuthHeaders();
    const response = await fetch(url, { method: 'GET', headers, credentials: 'include' });

    if (!response.ok) {
      let bodyText = '';
      try { const body = await response.json(); bodyText = body.error || JSON.stringify(body); } catch (e) { bodyText = await response.text(); }
      throw new Error(`HTTP ${response.status} - ${bodyText || response.statusText}`);
    }

    const data = await response.json();
    if (!data.success) throw new Error(data.error || 'Failed to fetch audit logs');

    return data.data || [];
  } catch (error) {
    console.error('Error fetching audit logs:', error);
    return [];
  }
};
