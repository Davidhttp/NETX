/* Preferencia visual local, compartida entre páginas y la vista de celular. */
(() => {
  'use strict';
  const key = 'netx_color_mode';
  const read = () => { try { return localStorage.getItem(key) === 'dark' ? 'dark' : 'light'; } catch { return 'light'; } };
  function apply(mode) {
    document.documentElement.dataset.netxMode = mode;
    document.documentElement.dataset.bsTheme = mode;
    document.documentElement.style.colorScheme = mode;
    document.documentElement.style.backgroundColor = mode === 'dark' ? '#14171c' : '#aeb0b1';
    document.querySelectorAll('[data-netx-mode-choice]').forEach(button => {
      button.setAttribute('aria-pressed', String(button.dataset.netxModeChoice === mode));
    });
    window.dispatchEvent(new CustomEvent('netx:theme-changed', { detail: { mode } }));
  }
  window.NetxTheme = {
    get: () => document.documentElement.dataset.netxMode || 'light',
    set(mode) {
      if (!['light', 'dark'].includes(mode)) return;
      try { localStorage.setItem(key, mode); } catch { /* La selección funciona durante esta sesión. */ }
      apply(mode);
    }
  };
  apply(read());
  window.addEventListener('storage', event => { if (event.key === key || event.key === null) apply(read()); });
  window.addEventListener('pageshow', () => apply(read()));
})();