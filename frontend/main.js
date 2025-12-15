import 'dotenv/config';

import './assets/css/style.css';
import './assets/css/layout.css';

import authService from './services/auth.js';
import router from './router/router.js';

import renderLoginPage from './pages/login.js';
import renderRegisterPage from './pages/register.js';

import { renderAdminDashboard } from './components/admin/dashboard.js';
import { renderAdminVendor } from './components/admin/vendor.js';
import { renderAdminProduct } from './components/admin/product.js';
import { renderAdminComponents } from './components/admin/components.js';
import { renderAdminEstimation } from './components/admin/estimation.js';
import { renderAdminRiwayat } from './components/admin/riwayat.js';
import { renderAdminAuditTrail } from './components/admin/auditTrail.js';

import { renderUserDashboard } from './components/user/dashboard.js';
import { renderUserEstimation } from './components/user/estimation.js';

const renderTempDashboard = (role) => {
  return async () => {
    const app = document.getElementById('app');
    app.innerHTML = `
      <div class="auth-page">
        <div class="auth-card">
          <h1 class="auth-title">🎉 Login Berhasil!</h1>
          <p class="auth-subtitle">Anda login sebagai: <strong>${role}</strong></p>
          <p style="text-align: center; margin-top: 1rem;">
            Dashboard ${role} sedang dalam tahap pengembangan...
          </p>
          <div class="text-center" style="margin-top: 2rem;">
            <button class="btn btn-danger" id="tempLogout">
              Logout
            </button>
          </div>
        </div>
      </div>
    `;
    
    document.getElementById('tempLogout').addEventListener('click', async () => {
      await authService.logout();
      router.navigate('/login');
    });
  };
};

const registerRoutes = () => {
  router.register('/login', renderLoginPage, false);
  router.register('/register', renderRegisterPage, false);
  
  router.register('/admin/dashboard', renderAdminDashboard, true, ['admin']);
  router.register('/admin/vendor', renderAdminVendor, true, ['admin']);
  router.register('/admin/product', renderAdminProduct, true, ['admin']);
  router.register('/admin/components', renderAdminComponents, true, ['admin']);
  router.register('/admin/estimation', renderAdminEstimation, true, ['admin']);
  router.register('/admin/riwayat', renderAdminRiwayat, true, ['admin']);
  router.register('/admin/audit-trail', renderAdminAuditTrail, true, ['admin']);
  
  router.register('/user/dashboard', renderUserDashboard, true, ['user']);
  router.register('/user/estimation', renderUserEstimation, true, ['user']);
  
  router.register('/unauthorized', () => {
    router.renderUnauthorized();
  });
};

const initApp = () => {
  console.log('🚀 Initializing Procurement System...');
  
  registerRoutes();
  
  authService.checkAuthState((user, role) => {
    if (user) {
      console.log('✅ User authenticated:', role);
    } else {
      console.log('❌ User not authenticated');
      const currentPath = window.location.pathname;
      if (currentPath !== '/login' && currentPath !== '/register') {
        router.navigate('/login');
      }
    }
  });
  
  console.log('✅ App initialized successfully!');
};

initApp();