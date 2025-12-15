import { renderNavbar, setupNavbarListeners } from '../shared/navbar.js';
import { renderSidebar, setupSidebarListeners } from '../shared/sidebar.js';
import { getAuditLogs } from '../../services/api.js';
import { formatDate, showLoading, hideLoading } from '../../services/utils.js';

let allAuditLogs = [];
let currentPage = 1;
const itemsPerPage = 10;

export const renderAdminAuditTrail = async () => {
  const app = document.getElementById('app');
  
  showLoading('Memuat audit logs...');
  allAuditLogs = await getAuditLogs();
  hideLoading();
  
  currentPage = 1;
  
  const totalLogs = allAuditLogs.length;
  const uniqueUsers = [...new Set(allAuditLogs.map(log => log.userId))].length;
  const actionCounts = allAuditLogs.reduce((acc, log) => {
    acc[log.action] = (acc[log.action] || 0) + 1;
    return acc;
  }, {});
  
  const totalPages = Math.ceil(totalLogs / itemsPerPage);
  
  app.innerHTML = `
    ${renderNavbar()}
    
    <div class="layout-with-sidebar">
      ${renderSidebar('admin')}
      
      <main class="main-content">
        <div class="page-header">
          <h1 class="page-title">🕐 Audit Trail</h1>
          <p class="page-subtitle">Monitor aktivitas sistem dan perubahan data</p>
        </div>
        
        <!-- Statistik Cards -->
        <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(250px, 1fr)); gap: 1.5rem; margin-bottom: 2rem;">
          <div class="card" style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white;">
            <div style="display: flex; justify-content: space-between; align-items: flex-start; gap: 1rem;">
              <div style="flex: 1; min-width: 0;">
                <p style="opacity: 0.9; margin-bottom: 0.5rem;">Total Aktivitas</p>
                <h2 style="font-size: 2rem; font-weight: 700; word-break: break-word;">${totalLogs}</h2>
              </div>
              <div style="font-size: 3rem; opacity: 0.5; flex-shrink: 0;">📊</div>
            </div>
          </div>
          
          <div class="card" style="background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%); color: white;">
            <div style="display: flex; justify-content: space-between; align-items: flex-start; gap: 1rem;">
              <div style="flex: 1; min-width: 0;">
                <p style="opacity: 0.9; margin-bottom: 0.5rem;">Total User Aktif</p>
                <h2 style="font-size: 2rem; font-weight: 700; word-break: break-word;">${uniqueUsers}</h2>
              </div>
              <div style="font-size: 3rem; opacity: 0.5; flex-shrink: 0;">👥</div>
            </div>
          </div>
          
          <div class="card" style="background: linear-gradient(135deg, #4facfe 0%, #00f2fe 100%); color: white;">
            <div style="display: flex; justify-content: space-between; align-items: flex-start; gap: 1rem;">
              <div style="flex: 1; min-width: 0;">
                <p style="opacity: 0.9; margin-bottom: 0.5rem;">Update</p>
                <h2 style="font-size: 2rem; font-weight: 700; word-break: break-word;">${actionCounts.UPDATE || 0}</h2>
              </div>
              <div style="font-size: 3rem; opacity: 0.5; flex-shrink: 0;">✏️</div>
            </div>
          </div>
          
          <div class="card" style="background: linear-gradient(135deg, #43e97b 0%, #38f9d7 100%); color: white;">
            <div style="display: flex; justify-content: space-between; align-items: flex-start; gap: 1rem;">
              <div style="flex: 1; min-width: 0;">
                <p style="opacity: 0.9; margin-bottom: 0.5rem;">Create / Delete</p>
                <h2 style="font-size: 2rem; font-weight: 700; word-break: break-word;">${(actionCounts.CREATE || 0) + (actionCounts.DELETE || 0)}</h2>
              </div>
              <div style="font-size: 3rem; opacity: 0.5; flex-shrink: 0;">📄</div>
            </div>
          </div>
        </div>
        
        <!-- Audit Logs Table -->
        <div class="card">
          <div class="card-header">
            <h2 class="card-title">📜 Riwayat Aktivitas</h2>
            <span class="badge badge-primary">${totalLogs} total</span>
          </div>
          
          <div id="auditLogsContainer">
            ${renderAuditLogsTable(getPaginatedLogs(currentPage))}
          </div>
          
          <!-- Pagination -->
          <div style="display: flex; justify-content: center; align-items: center; gap: 1rem; padding: 1.5rem; border-top: 1px solid var(--border-color); flex-wrap: wrap;">
            <button class="btn btn-pagination" id="prevPageBtn" style="display: flex; align-items: center; gap: 0.5rem; padding: 0.65rem 1.2rem; font-weight: 500; transition: all 0.3s ease;">
              <span>←</span> Sebelumnya
            </button>
            
            <div style="display: flex; gap: 0.5rem; align-items: center; flex-wrap: wrap; justify-content: center;">
              ${renderPaginationButtons(totalPages, currentPage)}
            </div>
            
            <button class="btn btn-pagination" id="nextPageBtn" style="display: flex; align-items: center; gap: 0.5rem; padding: 0.65rem 1.2rem; font-weight: 500; transition: all 0.3s ease;">
              Selanjutnya <span>→</span>
            </button>
          </div>
          
          <div style="text-align: center; padding: 0.75rem; border-top: 1px solid var(--border-color); font-size: 0.875rem; color: var(--text-secondary);">
            Halaman <strong id="currentPageInfo">${currentPage}</strong> dari <strong>${totalPages}</strong>
          </div>
        </div>
      </main>
    </div>
    
    <!-- Modal Detail -->
    <div class="modal" id="detailModal">
      <div class="modal-content" style="max-width: 700px;">
        <div class="modal-header">
          <h3 class="modal-title">Detail Audit Log</h3>
          <button class="modal-close" id="closeDetailModal">&times;</button>
        </div>
        <div class="modal-body" id="detailModalBody">
          <!-- Detail will be rendered here -->
        </div>
      </div>
    </div>
    
    <style>
      .btn-pagination {
        background: var(--background);
        border: 1.5px solid var(--border-color);
        color: var(--text-primary);
        border-radius: 6px;
        cursor: pointer;
        font-size: 0.9rem;
        transition: all 0.3s ease;
      }
      
      .btn-pagination:hover:not(:disabled) {
        background: var(--primary);
        color: white;
        border-color: var(--primary);
        transform: translateY(-2px);
        box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
      }
      
      .btn-pagination:disabled {
        opacity: 0.5;
        cursor: not-allowed;
      }
      
      .page-btn {
        min-width: 40px;
        height: 40px;
        padding: 0.5rem 0.75rem;
        border: 1.5px solid var(--border-color);
        background: var(--background);
        border-radius: 6px;
        cursor: pointer;
        font-size: 0.9rem;
        font-weight: 500;
        transition: all 0.3s ease;
        color: var(--text-primary);
      }
      
      .page-btn:hover {
        border-color: var(--primary);
        color: var(--primary);
      }
      
      .page-btn.active {
        background: var(--primary);
        color: white;
        border-color: var(--primary);
        box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
      }
    </style>
  `;
  
  setupNavbarListeners();
  setupSidebarListeners();
  setupAuditTrailListeners();
};

const getPaginatedLogs = (page) => {
  const start = (page - 1) * itemsPerPage;
  const end = start + itemsPerPage;
  return allAuditLogs.slice(start, end);
};

const renderPaginationButtons = (totalPages, current) => {
  let buttons = '';
  const maxVisible = 5;
  let startPage = Math.max(1, current - Math.floor(maxVisible / 2));
  let endPage = Math.min(totalPages, startPage + maxVisible - 1);
  
  if (endPage - startPage < maxVisible - 1) {
    startPage = Math.max(1, endPage - maxVisible + 1);
  }
  
  if (startPage > 1) {
    buttons += `<button class="page-btn" data-page="1">1</button>`;
    if (startPage > 2) {
      buttons += `<span style="padding: 0 0.5rem; color: var(--text-secondary);">...</span>`;
    }
  }
  
  for (let i = startPage; i <= endPage; i++) {
    buttons += `
      <button class="page-btn ${i === current ? 'active' : ''}" data-page="${i}">
        ${i}
      </button>
    `;
  }
  
  if (endPage < totalPages) {
    if (endPage < totalPages - 1) {
      buttons += `<span style="padding: 0 0.5rem; color: var(--text-secondary);">...</span>`;
    }
    buttons += `<button class="page-btn" data-page="${totalPages}">${totalPages}</button>`;
  }
  
  return buttons;
};

const renderAuditLogsTable = (logs) => {
  if (logs.length === 0) {
    return `
      <div style="text-align: center; padding: 3rem; color: var(--text-secondary);">
        <div style="font-size: 3rem; margin-bottom: 1rem;">📭</div>
        <p>Tidak ada audit log yang ditemukan</p>
      </div>
    `;
  }
  
  return `
    <div class="table-container">
      <table>
        <thead>
          <tr>
            <th>Timestamp</th>
            <th>Action</th>
            <th>Resource</th>
            <th>Method</th>
            <th>Status</th>
            <th>User ID</th>
            <th>Aksi</th>
          </tr>
        </thead>
        <tbody>
          ${logs.map(log => {
            const actionColor = {
              'CREATE': 'success',
              'UPDATE': 'primary',
              'DELETE': 'danger',
              'READ': 'secondary'
            }[log.action] || 'secondary';
            
            const statusVal = log.statusCode || log.changes?.statusCode || null;
            const statusColor = statusVal && statusVal >= 200 && statusVal < 300 ? 'success' : 
                               statusVal && statusVal >= 400 ? 'danger' : 'secondary';
            
            return `
              <tr>
                <td style="font-size: 0.875rem;">
                  ${formatDate(log.timestamp)}
                  <br>
                  <small style="color: var(--text-secondary);">
                    ${new Date(log.timestamp).toLocaleTimeString('id-ID')}
                  </small>
                </td>
                <td>
                  <span class="badge badge-${actionColor}">
                    ${log.action || 'UNKNOWN'}
                  </span>
                </td>
                <td>
                  <strong>${log.resource || '-'}</strong>
                  ${log.resourceId ? `<br><small style="color: var(--text-secondary);">#${log.resourceId}</small>` : ''}
                </td>
                <td>
                  <code style="background: var(--background); padding: 0.25rem 0.5rem; border-radius: 4px; font-size: 0.875rem;">
                    ${log.method || log.changes?.method || 'UNKNOWN'}
                  </code>
                </td>
                <td>
                    <span class="badge badge-${statusColor}">
                    ${statusVal || 'N/A'}
                    </span>
                </td>
                <td style="font-size: 0.75rem; font-family: monospace; color: var(--text-secondary);">
                  ${log.userId ? log.userId.substring(0, 12) + '...' : 'Unknown'}
                </td>
                <td>
                  <button class="btn btn-sm btn-primary" onclick="showLogDetail('${log.id || log._id}')">
                    Detail
                  </button>
                </td>
              </tr>
            `;
          }).join('')}
        </tbody>
      </table>
    </div>
  `;
};

const setupAuditTrailListeners = () => {
  const totalPages = Math.ceil(allAuditLogs.length / itemsPerPage);
  
  const prevBtn = document.getElementById('prevPageBtn');
  if (prevBtn) {
    prevBtn.disabled = currentPage === 1;
    prevBtn.addEventListener('click', () => {
      if (currentPage > 1) {
        currentPage--;
        updateDisplay();
      }
    });
  }
  
  const nextBtn = document.getElementById('nextPageBtn');
  if (nextBtn) {
    nextBtn.disabled = currentPage === totalPages;
    nextBtn.addEventListener('click', () => {
      if (currentPage < totalPages) {
        currentPage++;
        updateDisplay();
      }
    });
  }
  
  document.querySelectorAll('.page-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
      currentPage = parseInt(e.target.dataset.page);
      updateDisplay();
    });
  });
  
  window.showLogDetail = showLogDetail;
};

const updateDisplay = () => {
  const container = document.getElementById('auditLogsContainer');
  container.innerHTML = renderAuditLogsTable(getPaginatedLogs(currentPage));
  
  const totalPages = Math.ceil(allAuditLogs.length / itemsPerPage);
  document.getElementById('currentPageInfo').textContent = currentPage;
  
  const prevBtn = document.getElementById('prevPageBtn');
  const nextBtn = document.getElementById('nextPageBtn');
  
  if (prevBtn) prevBtn.disabled = currentPage === 1;
  if (nextBtn) nextBtn.disabled = currentPage === totalPages;
  
  const paginationContainer = document.querySelector('div[style*="display: flex"][style*="justify-content: center"]');
  if (paginationContainer) {
    const buttonContainer = paginationContainer.querySelector('div[style*="display: flex"][style*="gap: 0.5rem"]');
    if (buttonContainer) {
      buttonContainer.innerHTML = renderPaginationButtons(totalPages, currentPage);
      
      buttonContainer.querySelectorAll('.page-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
          currentPage = parseInt(e.target.dataset.page);
          updateDisplay();
        });
      });
    }
  }
  
  setupAuditTrailListeners();
};

const showLogDetail = (logId) => {
  const log = allAuditLogs.find(l => (l.id || l._id) === logId);
  
  if (!log) return;
  
  const modal = document.getElementById('detailModal');
  const modalBody = document.getElementById('detailModalBody');
  const statusVal = log.statusCode || log.changes?.statusCode || null;
  
  const changesHtml = log.changes ? `
    <div class="form-group">
      <label class="form-label">Changes</label>
      <pre style="background: var(--background); padding: 1rem; border-radius: 6px; overflow-x: auto; font-size: 0.875rem;">${JSON.stringify(log.changes, null, 2)}</pre>
    </div>
  ` : '';
  
  modalBody.innerHTML = `
    <div style="display: grid; gap: 1rem;">
      <div class="form-group">
        <label class="form-label">Timestamp</label>
        <p style="margin: 0; font-weight: 600;">
          ${formatDate(log.timestamp)} - ${new Date(log.timestamp).toLocaleTimeString('id-ID')}
        </p>
      </div>
      
      <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 1rem;">
        <div class="form-group">
          <label class="form-label">Action</label>
          <p style="margin: 0;">
            <span class="badge badge-${log.action === 'CREATE' ? 'success' : log.action === 'UPDATE' ? 'primary' : log.action === 'DELETE' ? 'danger' : 'secondary'}">
              ${log.action || 'UNKNOWN'}
            </span>
          </p>
        </div>
        
        <div class="form-group">
            <label class="form-label">Method</label>
            <p style="margin: 0;">
              <code style="background: var(--background); padding: 0.25rem 0.75rem; border-radius: 4px;">
                ${log.method || log.changes?.method || 'UNKNOWN'}
              </code>
            </p>
          </div>
      </div>
      
      <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 1rem;">
        <div class="form-group">
          <label class="form-label">Resource</label>
          <p style="margin: 0; font-weight: 600;">${log.resource || '-'}</p>
        </div>
        
        <div class="form-group">
          <label class="form-label">Resource ID</label>
          <p style="margin: 0; font-family: monospace; font-size: 0.875rem;">${log.resourceId || '-'}</p>
        </div>
      </div>
      
      <div class="form-group">
        <label class="form-label">Path</label>
        <p style="margin: 0; font-family: monospace; font-size: 0.875rem; background: var(--background); padding: 0.5rem; border-radius: 4px;">
          ${log.path || log.changes?.path || '-'}
        </p>
      </div>
      
      <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 1rem;">
        <div class="form-group">
          <label class="form-label">Status Code</label>
          <p style="margin: 0;">
            <span class="badge badge-${statusVal && statusVal >= 200 && statusVal < 300 ? 'success' : statusVal && statusVal >= 400 ? 'danger' : 'secondary'}">
              ${statusVal || 'N/A'}
            </span>
          </p>
        </div>
        
        <div class="form-group">
          <label class="form-label">Duration</label>
          <p style="margin: 0;">${log.durationMs || log.changes?.durationMs || '-'} ms</p>
        </div>
      </div>
      
      <div class="form-group">
        <label class="form-label">User ID</label>
        <p style="margin: 0; font-family: monospace; font-size: 0.875rem; word-break: break-all;">
          ${log.userId || 'Unknown'}
        </p>
      </div>
      
      <div class="form-group">
        <label class="form-label">IP Address</label>
        <p style="margin: 0; font-family: monospace; font-size: 0.875rem;">
          ${log.ipAddress || 'Unknown'}
        </p>
      </div>
      
      ${changesHtml}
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