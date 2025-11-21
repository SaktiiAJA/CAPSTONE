// src/scripts/route/route.js

import HomePage from '../pages/homepage';
import HistoryPage from '../pages/history';

const routes = {
  '/home': HomePage,
  '/history': HistoryPage,
  '/': HomePage, // default route
};

const App = {
  async init() {
    window.addEventListener('hashchange', () => this.renderPage());
    await this.renderPage();
  },

  async renderPage() {
    const root = document.querySelector('#app');
    if (!root) return;

    // Ambil hash → #/home → '/home'
    const hash = window.location.hash.replace('#', '') || '/home';
    const page = routes[hash] || HomePage;

    // Render HTML
    root.innerHTML = await page.render();

    // After render
    if (page.afterRender) {
      await page.afterRender();
    }
  },
};

export default App;
