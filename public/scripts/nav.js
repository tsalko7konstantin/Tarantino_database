// Navigation auth state
import { isLoggedIn, isAdmin, logout } from './api.js';

export function initNav() {
  const navAuth = document.getElementById('nav-auth');
  if (!navAuth) return;
  
  if (isLoggedIn()) {
    if (isAdmin()) {
      navAuth.innerHTML = `
        <a href="./admin.html" class="nav__link">Админ</a>
        <button class="btn btn--ghost" id="logout-btn" style="margin-left: 10px; padding: 8px 16px;">Выйти</button>
      `;
    } else {
      navAuth.innerHTML = `
        <button class="btn btn--ghost" id="logout-btn">Выйти</button>
      `;
    }
    
    document.getElementById('logout-btn')?.addEventListener('click', () => {
      logout();
      window.location.href = './index.html';
    });
  } else {
    navAuth.innerHTML = `
      <a href="./login.html" class="nav__link">Вход</a>
    `;
  }
}
