import authService from '../../services/auth.js';
import router from '../../router/router.js';
import { showToast, showConfirm } from '../../services/utils.js';

export const renderNavbar = () => {
  const { email, role } = authService.getCurrentUser();
  const initial = email ? email.charAt(0).toUpperCase() : 'U';
  const roleName = role === 'admin' ? 'Administrator' : 'User';

  return `
    <nav class="navbar">
      <div class="navbar-container">
        <a href="/${role}/dashboard" class="navbar-brand" id="navBrand">
          <span>💻</span>
          <span>Procurement System</span>
        </a>
        
        <div class="navbar-menu">
          <div class="navbar-user">
            <div class="navbar-user-info">
              <div class="navbar-user-name">${email}</div>
              <div class="navbar-user-role">${roleName}</div>
            </div>
            <div class="navbar-avatar">${initial}</div>
            <button class="btn-logout" id="logoutBtn">
              Keluar
            </button>
          </div>
        </div>
      </div>
    </nav>
  `;
};

export const setupNavbarListeners = () => {
  const logoutBtn = document.getElementById('logoutBtn');
  const navBrand = document.getElementById('navBrand');
  
  if (logoutBtn) {
    logoutBtn.addEventListener('click', async () => {
      if (showConfirm('Apakah Anda yakin ingin keluar?')) {
        const result = await authService.logout();
        if (result.success) {
          showToast('Berhasil logout', 'success');
          router.navigate('/login');
        }
      }
    });
  }
  
  if (navBrand) {
    navBrand.addEventListener('click', (e) => {
      e.preventDefault();
      const { role } = authService.getCurrentUser();
      router.navigate(`/${role}/dashboard`);
    });
  }
};