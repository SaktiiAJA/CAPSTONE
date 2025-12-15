import authService from '../services/auth.js';

class Router {
  constructor() {
    this.routes = {};
    this.currentRoute = null;
    
    window.addEventListener('popstate', () => this.handleRoute());
    
    document.addEventListener('DOMContentLoaded', () => {
      this.handleRoute();
    });
  }

  register(path, handler, requireAuth = false, allowedRoles = []) {
    this.routes[path] = { handler, requireAuth, allowedRoles };
  }

  navigate(path) {
    window.history.pushState({}, '', path);
    this.handleRoute();
  }

  async handleRoute() {
    let path = window.location.pathname;
    
    if (path === '/') {
      const isAuthenticated = authService.isAuthenticated();
      const { role } = authService.getCurrentUser();
      
      if (isAuthenticated) {
        if (role === 'admin') {
          this.navigate('/admin/dashboard');
        } else {
          this.navigate('/user/dashboard');
        }
        return;
      } else {
        this.navigate('/login');
        return;
      }
    }
    
    this.currentRoute = path;

    const { user, role } = authService.getCurrentUser();
    const isAuthenticated = authService.isAuthenticated();

    if (!isAuthenticated && path !== '/login' && path !== '/register') {
      this.navigate('/login');
      return;
    }

    if (isAuthenticated && (path === '/login' || path === '/register')) {
      if (role === 'admin') {
        this.navigate('/admin/dashboard');
      } else {
        this.navigate('/user/dashboard');
      }
      return;
    }

    const route = this.routes[path];

    if (route) {
      if (route.allowedRoles.length > 0 && !route.allowedRoles.includes(role)) {
        this.navigate('/unauthorized');
        return;
      }

      await route.handler();
    } else {
      this.render404();
    }
  }

  render404() {
    const app = document.getElementById('app');
    app.innerHTML = `
      <div class="auth-page">
        <div class="auth-card">
          <h1 class="auth-title">404</h1>
          <p class="auth-subtitle">Halaman tidak ditemukan</p>
          <div class="text-center">
            <button class="btn btn-primary" onclick="history.back()">
              Kembali
            </button>
          </div>
        </div>
      </div>
    `;
  }

  renderUnauthorized() {
    const app = document.getElementById('app');
    app.innerHTML = `
      <div class="auth-page">
        <div class="auth-card">
          <h1 class="auth-title">⛔ Akses Ditolak</h1>
          <p class="auth-subtitle">Anda tidak memiliki izin untuk mengakses halaman ini</p>
          <div class="text-center">
            <button class="btn btn-primary" onclick="history.back()">
              Kembali
            </button>
          </div>
        </div>
      </div>
    `;
  }
}

const router = new Router();
export default router;