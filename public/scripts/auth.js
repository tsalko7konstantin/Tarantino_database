// Auth page script
import { api, isLoggedIn, isAdmin } from './api.js';

document.addEventListener('DOMContentLoaded', () => {
  // Redirect if already logged in
  if (isLoggedIn()) {
    window.location.href = isAdmin() ? './admin.html' : './index.html';
    return;
  }
  
  const loginForm = document.getElementById('login-form');
  const authError = document.getElementById('auth-error');
  
  loginForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const username = document.getElementById('username').value;
    const password = document.getElementById('password').value;
    
    authError.classList.remove('active');
    
    try {
      const result = await api.login(username, password);
      
      localStorage.setItem('token', result.token);
      localStorage.setItem('user', JSON.stringify(result.user));
      
      // Redirect
      if (result.user.role === 'admin') {
        window.location.href = './admin.html';
      } else {
        window.location.href = './index.html';
      }
    } catch (err) {
      authError.textContent = err.message || 'Ошибка входа';
      authError.classList.add('active');
    }
  });
});
