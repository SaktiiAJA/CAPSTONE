import { 
  createUserWithEmailAndPassword, 
  signInWithEmailAndPassword, 
  signOut,
  onAuthStateChanged 
} from 'firebase/auth';
import { auth } from '../firebase/firebase-app.js';

class AuthService {
  constructor() {
    this.currentUser = null;
    this.userRole = null;
  }

  getUserRole(email) {
    if (email.endsWith('@admin.com')) {
      return 'admin';
    }
    return 'user';
  }

  async register(email, password) {
    try {
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      this.currentUser = userCredential.user;
      this.userRole = this.getUserRole(email);
      
      return {
        success: true,
        user: this.currentUser,
        role: this.userRole
      };
    } catch (error) {
      return {
        success: false,
        error: error.message
      };
    }
  }

  async login(email, password) {
    try {
      const userCredential = await signInWithEmailAndPassword(auth, email, password);
      this.currentUser = userCredential.user;
      this.userRole = this.getUserRole(email);
      
      localStorage.setItem('userRole', this.userRole);
      localStorage.setItem('userEmail', email);
      try {
        const idToken = await this.currentUser.getIdToken();
        await fetch('http://localhost:8000/api/auth/sessionLogin', {
          method: 'POST',
          credentials: 'include',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ idToken })
        });
      } catch (err) {
        console.warn('Failed to create backend session cookie:', err);
      }
      
      return {
        success: true,
        user: this.currentUser,
        role: this.userRole
      };
    } catch (error) {
      console.error('Firebase login error:', error);
      return {
        success: false,
        error: this.getErrorMessage(error.code) || error.message || 'Terjadi kesalahan saat login'
      };
    }
  }

  async logout() {
    try {
      await signOut(auth);
      this.currentUser = null;
      this.userRole = null;
      localStorage.removeItem('userRole');
      localStorage.removeItem('userEmail');
      try {
        await fetch('http://localhost:8000/api/auth/sessionLogout', {
          method: 'POST',
          credentials: 'include'
        });
      } catch (err) {
        console.warn('Failed to clear backend session cookie:', err);
      }
      return { success: true };
    } catch (error) {
      return {
        success: false,
        error: error.message
      };
    }
  }

  checkAuthState(callback) {
    onAuthStateChanged(auth, (user) => {
      if (user) {
        this.currentUser = user;
        this.userRole = this.getUserRole(user.email);
        localStorage.setItem('userRole', this.userRole);
        localStorage.setItem('userEmail', user.email);
      } else {
        this.currentUser = null;
        this.userRole = null;
        localStorage.removeItem('userRole');
        localStorage.removeItem('userEmail');
      }
      callback(user, this.userRole);
    });
  }

  getCurrentUser() {
    return {
      user: this.currentUser,
      role: this.userRole || localStorage.getItem('userRole'),
      email: localStorage.getItem('userEmail')
    };
  }

  async getServerRole() {
    try {
      const resp = await fetch('http://localhost:8000/api/auth/me', {
        method: 'GET',
        credentials: 'include'
      });
      const body = await resp.json();
      if (!body.success) return null;
      this.userRole = body.data.role;
      localStorage.setItem('userRole', this.userRole);
      return this.userRole;
    } catch (err) {
      console.warn('getServerRole failed', err);
      return null;
    }
  }

  isAuthenticated() {
    return this.currentUser !== null || localStorage.getItem('userRole') !== null;
  }

  getErrorMessage(errorCode) {
    const errorMessages = {
      'auth/email-already-in-use': 'Email sudah terdaftar',
      'auth/invalid-email': 'Format email tidak valid',
      'auth/weak-password': 'Password minimal 6 karakter',
      'auth/user-not-found': 'Email tidak terdaftar',
      'auth/wrong-password': 'Password salah',
      'auth/invalid-credential': 'Email atau password salah',
      'auth/too-many-requests': 'Terlalu banyak percobaan, coba lagi nanti'
    };
    
    return errorMessages[errorCode] || 'Terjadi kesalahan, coba lagi';
  }
}

const authService = new AuthService();
export default authService;