'use strict';

const notificationStack = document.querySelector('#notification-stack');
const notificationStatus = document.querySelector('#notification-status');
const activeNotifications = new Map();
const notificationMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
const notificationTones = {
  success: { title: 'Saved', glyph: 'check', duration: 4800 },
  info: { title: 'Update', glyph: 'alert', duration: 4800 },
  warning: { title: 'Action required', glyph: 'alert', duration: 7200 },
};

function announce(message, { tone = 'info', title, glyph } = {}) {
  const defaults = notificationTones[tone];
  const card = document.createElement('article');
  card.className = `toast toast-${tone}`;
  card.innerHTML = `
    <span class="toast-icon">${icon(glyph ?? defaults.glyph)}</span>
    <div class="toast-copy"><strong></strong><p></p></div>
    <button type="button" class="toast-close" aria-label="Dismiss notification">${icon('close')}</button>`;
  card.querySelector('strong').textContent = title ?? defaults.title;
  card.querySelector('p').textContent = message;
  const close = card.querySelector('button');
  const originalFocus = document.activeElement;
  let timer;
  let removal;

  function dismiss(immediately = false) {
    window.clearTimeout(timer);
    if (immediately) {
      window.clearTimeout(removal);
      card.remove();
      activeNotifications.delete(card);
      return;
    }
    if (card.hasAttribute('data-dismissing')) return;
    if (card.contains(document.activeElement)) {
      const focusTarget = originalFocus?.isConnected && originalFocus !== document.body ? originalFocus : document.querySelector('#main');
      focusTarget.focus();
    }
    if (notificationMotion.matches) return dismiss(true);
    card.setAttribute('data-dismissing', '');
    card.inert = true;
    removal = window.setTimeout(() => dismiss(true), 180);
  }

  function schedule() {
    window.clearTimeout(timer);
    if (!card.matches(':hover, :focus-within') && !card.hasAttribute('data-dismissing')) {
      timer = window.setTimeout(dismiss, defaults.duration);
    }
  }

  close.addEventListener('click', () => dismiss());
  card.addEventListener('pointerenter', () => window.clearTimeout(timer));
  card.addEventListener('focusin', () => window.clearTimeout(timer));
  card.addEventListener('pointerleave', schedule);
  card.addEventListener('focusout', () => window.queueMicrotask(schedule));

  if (activeNotifications.size >= 3) activeNotifications.values().next().value(true);
  activeNotifications.set(card, dismiss);
  notificationStack.prepend(card);
  notificationStatus.replaceChildren(document.createTextNode(message));
  schedule();
}

function clearNotifications() {
  for (const dismiss of activeNotifications.values()) dismiss(true);
  notificationStatus.textContent = '';
}
