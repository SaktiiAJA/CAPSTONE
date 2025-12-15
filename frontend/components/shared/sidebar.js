import router from '../../router/router.js';

const adminMenu = [
  { path: '/admin/dashboard', label: 'Dashboard', icon: '🏠' },
  { path: '/admin/vendor', label: 'Vendor', icon: '🏢' },
  { path: '/admin/product', label: 'Produk', icon: '📦' },
  { path: '/admin/components', label: 'Komponen', icon: '🔧' },
  { path: '/admin/estimation', label: 'Estimasi', icon: '💰' },
  { path: '/admin/riwayat', label: 'Riwayat', icon: '📋' },
  { path: '/admin/audit-trail', label: 'Audit Trail', icon: '🕒' }
];

const userMenu = [
  { path: '/user/dashboard', label: 'Dashboard', icon: '🏠' },
  { path: '/user/estimation', label: 'Estimasi', icon: '💰' }
];

export const renderSidebar = (role) => {
  const menu = role === 'admin' ? adminMenu : userMenu;
  const currentPath = window.location.pathname;

  const menuItems = menu.map(item => `
    <li class="sidebar-item">
      <a href="${item.path}" class="sidebar-link ${currentPath === item.path ? 'active' : ''}" data-path="${item.path}">
        <span class="sidebar-icon">${item.icon}</span>
        <span>${item.label}</span>
      </a>
    </li>
  `).join('');

  return `
    <aside class="sidebar">
      <ul class="sidebar-menu">
        ${menuItems}
      </ul>
    </aside>
  `;
};

export const setupSidebarListeners = () => {
  const sidebarLinks = document.querySelectorAll('.sidebar-link');
  
  sidebarLinks.forEach(link => {
    link.addEventListener('click', (e) => {
      e.preventDefault();
      const path = e.currentTarget.getAttribute('data-path');
      router.navigate(path);
    });
  });
};