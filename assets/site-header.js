(() => {
  const root = document.documentElement;
  const themeKey = 'theme';

  function savedTheme() {
    try {
      return window.localStorage.getItem(themeKey);
    } catch {
      return root.classList.contains('dark') ? 'dark' : 'light';
    }
  }

  function applyTheme(theme) {
    const dark = theme !== 'light';
    root.classList.toggle('dark', dark);
    root.style.colorScheme = dark ? 'dark' : 'light';
    const button = document.querySelector('.hord-theme-toggle');
    if (button) {
      const label = dark ? '切换至日间模式' : '切换至夜间模式';
      button.setAttribute('aria-label', label);
      button.title = label;
    }
  }

  applyTheme(savedTheme());

  window.addEventListener('storage', event => {
    if (event.storageArea === window.localStorage && (event.key === themeKey || event.key === null)) {
      applyTheme(savedTheme());
    }
  });
  window.addEventListener('pageshow', event => {
    if (event.persisted) applyTheme(savedTheme());
  });

  document.addEventListener('DOMContentLoaded', () => {
    const header = document.querySelector('.hord-header');
    if (!header) return;

    applyTheme(savedTheme());
    header.querySelector('.hord-theme-toggle').addEventListener('click', () => {
      const theme = root.classList.contains('dark') ? 'light' : 'dark';
      applyTheme(theme);
      try {
        window.localStorage.setItem(themeKey, theme);
      } catch {
        // The theme can still change on this page when storage is unavailable.
      }
    });

    const menu = header.querySelector('.hord-menu-toggle');
    const panel = document.getElementById(menu.getAttribute('aria-controls'));
    const productsToggle = header.querySelector('.hord-more-products-toggle');
    const productsPanel = productsToggle ? document.getElementById(productsToggle.getAttribute('aria-controls')) : null;
    function setProducts(open) {
      if (!productsToggle || !productsPanel) return;
      productsPanel.hidden = !open;
      productsToggle.setAttribute('aria-expanded', String(open));
    }
    function setMenu(open) {
      header.toggleAttribute('data-menu-open', open);
      menu.setAttribute('aria-expanded', String(open));
      menu.setAttribute('aria-label', open ? '关闭菜单' : '打开菜单');
    }

    menu.addEventListener('click', () => {
      const open = !header.hasAttribute('data-menu-open');
      setMenu(open);
      if (open) panel.querySelector('a').focus();
    });

    if (productsToggle) {
      productsToggle.addEventListener('click', () => {
        setProducts(productsPanel.hidden);
      });
    }

    document.addEventListener('click', event => {
      if (productsPanel && !header.contains(event.target)) setProducts(false);
      if (productsPanel && event.target.closest('a')) setProducts(false);
      if (!header.hasAttribute('data-menu-open')) return;
      if (!header.contains(event.target) || event.target.closest('a')) setMenu(false);
    });

    document.addEventListener('keydown', event => {
      if (event.key === 'Escape' && productsPanel && !productsPanel.hidden) {
        setProducts(false);
        productsToggle.focus();
      }
      if (event.key === 'Escape' && header.hasAttribute('data-menu-open')) {
        setMenu(false);
        menu.focus();
      }
    });

    window.addEventListener('resize', () => {
      if (header.hasAttribute('data-menu-open') && !menu.getClientRects().length) setMenu(false);
    });
  });
})();
