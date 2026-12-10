/* Efecto táctil de presentación. No intercepta acciones ni envía datos. */
(() => {
  'use strict';
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  function ripple(event) {
    if (reduced.matches || (event.type === 'keydown' && !['Enter', ' '].includes(event.key))) return;
    const button = event.target.closest('button, a.btn');
    if (!button || button.disabled || button.getAttribute('aria-disabled') === 'true') return;
    if (button.classList.contains('netx-notif-btn')) return;
    if (!button.matches('.btn, .ref-filter, .board-navigation button, .nav-pills .nav-link')) return;
    const rect = button.getBoundingClientRect();
    const effect = document.createElement('span');
    effect.className = 'netx-ripple';
    effect.setAttribute('aria-hidden', 'true');
    effect.style.setProperty('--ripple-size', `${Math.max(rect.width, rect.height) * 2}px`);
    effect.style.setProperty('--ripple-x', `${event.type === 'pointerdown' ? event.clientX - rect.left : rect.width / 2}px`);
    effect.style.setProperty('--ripple-y', `${event.type === 'pointerdown' ? event.clientY - rect.top : rect.height / 2}px`);
    button.appendChild(effect);
    effect.addEventListener('animationend', () => effect.remove(), { once: true });
    setTimeout(() => effect.remove(), 650);
  }
  document.addEventListener('pointerdown', ripple, { passive: true });
  document.addEventListener('keydown', ripple);
})();