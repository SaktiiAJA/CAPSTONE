import authService from '../services/auth.js';
import router from '../router/router.js';
import { showToast, showLoading, hideLoading, isValidEmail } from '../services/utils.js';

export const renderLoginPage = () => {
  const app = document.getElementById('app');
  
  app.innerHTML = `
    <div class="auth-page">
      <div class="auth-card">
        <div class="auth-logo">
          <h2>💻</h2>
          <h1 class="auth-title">Procurement System</h1>
          <p class="auth-subtitle">Sistem Estimasi Pengadaan Laptop</p>
        </div>
        
        <form id="loginForm" class="auth-form">
          <div class="form-group">
            <label class="form-label">Email</label>
            <input 
              type="email" 
              id="email" 
              class="form-input" 
              placeholder="contoh@email.com"
              required
            >
            <div class="form-error" id="emailError"></div>
          </div>
          
          <div class="form-group">
            <label class="form-label">Password</label>
            <input 
              type="password" 
              id="password" 
              class="form-input" 
              placeholder="Masukkan password"
              required
            >
            <div class="form-error" id="passwordError"></div>
          </div>
          
          <button type="submit" class="btn btn-primary" style="width: 100%; display: flex; justify-content: center; align-items: center;">
            Masuk
          </button>
        </form>
        
        <div class="auth-footer">
          Belum punya akun? 
          <a href="/register" id="registerLink">Daftar di sini</a>
        </div>
      </div>
    </div>
  `;

  setupLoginListeners();
};

const setupLoginListeners = () => {
  const loginForm = document.getElementById('loginForm');
  const registerLink = document.getElementById('registerLink');
  
  loginForm.addEventListener('submit', handleLogin);
  
  registerLink.addEventListener('click', (e) => {
    e.preventDefault();
    router.navigate('/register');
  });
  
  document.getElementById('email').addEventListener('input', () => {
    document.getElementById('emailError').textContent = '';
  });
  
  document.getElementById('password').addEventListener('input', () => {
    document.getElementById('passwordError').textContent = '';
  });
};

const handleLogin = async (e) => {
  e.preventDefault();
  
  const email = document.getElementById('email').value.trim();
  const password = document.getElementById('password').value;
  
  let hasError = false;
  
  if (!email) {
    document.getElementById('emailError').textContent = 'Email harus diisi';
    hasError = true;
  } else if (!isValidEmail(email)) {
    document.getElementById('emailError').textContent = 'Format email tidak valid';
    hasError = true;
  }
  
  if (!password) {
    document.getElementById('passwordError').textContent = 'Password harus diisi';
    hasError = true;
  }
  
  if (hasError) return;
  
  showLoading('Memproses login...');
  
  const result = await authService.login(email, password);
  
  hideLoading();
  
  if (result.success) {
    showToast(`Selamat datang, ${result.role === 'admin' ? 'Admin' : 'User'}!`, 'success');
    
    setTimeout(() => {
      if (result.role === 'admin') {
        router.navigate('/admin/dashboard');
      } else {
        router.navigate('/user/dashboard');
      }
    }, 500);
  } else {
    showToast(result.error, 'error');
  }
};

export default renderLoginPage;