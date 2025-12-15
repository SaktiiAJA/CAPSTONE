import authService from '../services/auth.js';
import router from '../router/router.js';
import { showToast, showLoading, hideLoading, isValidEmail } from '../services/utils.js';

export const renderRegisterPage = () => {
  const app = document.getElementById('app');
  
  app.innerHTML = `
    <div class="auth-page">
      <div class="auth-card">
        <div class="auth-logo">
          <h2>💻</h2>
          <h1 class="auth-title">Daftar Akun</h1>
          <p class="auth-subtitle">Buat akun baru untuk menggunakan sistem</p>
        </div>
        
        <form id="registerForm" class="auth-form">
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
            <p style="font-size: 0.875rem; color: var(--text-secondary); margin-top: 0.25rem;">
              💡 Gunakan email @admin.com untuk akun admin
            </p>
          </div>
          
          <div class="form-group">
            <label class="form-label">Password</label>
            <input 
              type="password" 
              id="password" 
              class="form-input" 
              placeholder="Minimal 6 karakter"
              required
            >
            <div class="form-error" id="passwordError"></div>
          </div>
          
          <div class="form-group">
            <label class="form-label">Konfirmasi Password</label>
            <input 
              type="password" 
              id="confirmPassword" 
              class="form-input" 
              placeholder="Ketik ulang password"
              required
            >
            <div class="form-error" id="confirmPasswordError"></div>
          </div>
          
          <button type="submit" class="btn btn-primary" style="width: 100%; display: flex; justify-content: center; align-items: center;">
            Daftar
          </button>
        </form>
        
        <div class="auth-footer">
          Sudah punya akun? 
          <a href="/login" id="loginLink">Login di sini</a>
        </div>
      </div>
    </div>
  `;

  setupRegisterListeners();
};

const setupRegisterListeners = () => {
  const registerForm = document.getElementById('registerForm');
  const loginLink = document.getElementById('loginLink');
  
  registerForm.addEventListener('submit', handleRegister);
  
  loginLink.addEventListener('click', (e) => {
    e.preventDefault();
    router.navigate('/login');
  });
  
  ['email', 'password', 'confirmPassword'].forEach(id => {
    document.getElementById(id).addEventListener('input', () => {
      document.getElementById(`${id}Error`).textContent = '';
    });
  });
};

const handleRegister = async (e) => {
  e.preventDefault();
  
  const email = document.getElementById('email').value.trim();
  const password = document.getElementById('password').value;
  const confirmPassword = document.getElementById('confirmPassword').value;
  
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
  } else if (password.length < 6) {
    document.getElementById('passwordError').textContent = 'Password minimal 6 karakter';
    hasError = true;
  }
  
  if (!confirmPassword) {
    document.getElementById('confirmPasswordError').textContent = 'Konfirmasi password harus diisi';
    hasError = true;
  } else if (password !== confirmPassword) {
    document.getElementById('confirmPasswordError').textContent = 'Password tidak cocok';
    hasError = true;
  }
  
  if (hasError) return;
  
  showLoading('Membuat akun...');
  
  const result = await authService.register(email, password);
  
  hideLoading();
  
  if (result.success) {
    const role = result.role === 'admin' ? 'Admin' : 'User';
    showToast(`Akun ${role} berhasil dibuat!`, 'success');
    
    setTimeout(() => {
      if (result.role === 'admin') {
        router.navigate('/admin/dashboard');
      } else {
        router.navigate('/user/dashboard');
      }
    }, 1000);
  } else {
    showToast(result.error, 'error');
  }
};

export default renderRegisterPage;