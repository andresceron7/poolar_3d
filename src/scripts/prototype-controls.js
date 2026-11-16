/**
 * Prototype controls — the "Prototype" chip in the header.
 *
 * Review-only settings that are NOT part of the product UI:
 *   palette  'ds' | 'legacy'          → html[data-palette]
 *   icons    'ds' | 'legacy'          → html[data-icons]
 *   toolbar  'top' | 'bottom' | 'ios' → body[data-toolbar-mode]
 *   role     'admin' | 'author' | 'viewer' (BCF demo role)
 *
 * Each setting can be forced with a URL parameter (?palette=legacy&toolbar=ios)
 * and is remembered per browser in localStorage.
 */
import { renderIcons } from './icons.js';

const STORAGE_PREFIX = 'poolar.prototype.';

export const SETTINGS = {
  palette: { values: ['ds', 'legacy'], default: 'ds' },
  icons: { values: ['ds', 'legacy'], default: 'ds' },
  toolbar: { values: ['top', 'bottom', 'ios'], default: 'top' },
  role: { values: ['admin', 'author', 'viewer'], default: 'admin' },
};

export const ROLE_LABELS = {
  admin: 'BCF: Admin',
  author: 'BCF: Planner / Author',
  viewer: 'BCF: Viewer',
};

const listeners = new Set();
const current = {};

function readStored(key) {
  try {
    return localStorage.getItem(STORAGE_PREFIX + key);
  } catch {
    return null;
  }
}

function writeStored(key, value) {
  try {
    if (value === null) localStorage.removeItem(STORAGE_PREFIX + key);
    else localStorage.setItem(STORAGE_PREFIX + key, value);
  } catch {
    /* storage unavailable (private mode) — settings just won't persist */
  }
}

function applySetting(key, value) {
  current[key] = value;
  const root = document.documentElement;
  if (key === 'palette') root.dataset.palette = value;
  if (key === 'icons') {
    root.dataset.icons = value;
    renderIcons();
  }
  if (key === 'toolbar') {
    document.body.dataset.toolbarMode = value;
    const container = document.getElementById('v2ToolbarContainer');
    if (container) container.className = `toolbar-pos-${value} pointer-events-none`;
  }
  document
    .querySelectorAll(`.proto-panel [data-setting="${key}"] [data-value]`)
    .forEach((btn) => {
      const active = btn.dataset.value === value;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-checked', String(active));
    });
  listeners.forEach((fn) => fn(key, value));
}

/** Change a setting (persisted). */
export function setSetting(key, value) {
  const def = SETTINGS[key];
  if (!def || !def.values.includes(value)) return;
  writeStored(key, value === def.default ? null : value);
  applySetting(key, value);
}

export function getSetting(key) {
  return current[key] ?? SETTINGS[key]?.default;
}

/** Subscribe to setting changes: fn(key, value). */
export function onSettingChange(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

export function getRoleLabel() {
  return ROLE_LABELS[getSetting('role')];
}

export function initPrototypeControls() {
  const params = new URLSearchParams(window.location.search);
  Object.entries(SETTINGS).forEach(([key, def]) => {
    const candidate = params.get(key) || readStored(key);
    applySetting(key, def.values.includes(candidate) ? candidate : def.default);
  });

  const menu = document.getElementById('protoMenu');
  const button = document.getElementById('protoMenuBtn');
  const panel = document.getElementById('protoMenuPanel');
  if (!menu || !button || !panel) return;

  const setOpen = (open) => {
    panel.hidden = !open;
    button.setAttribute('aria-expanded', String(open));
    menu.classList.toggle('is-open', open);
  };

  button.addEventListener('click', (e) => {
    e.stopPropagation();
    setOpen(panel.hidden);
  });

  panel.addEventListener('click', (e) => {
    e.stopPropagation();
    const option = e.target.closest('[data-value]');
    const group = option?.closest('[data-setting]');
    if (option && group) setSetting(group.dataset.setting, option.dataset.value);
  });

  document.getElementById('protoResetBtn')?.addEventListener('click', () => {
    Object.entries(SETTINGS).forEach(([key, def]) => setSetting(key, def.default));
  });

  document.addEventListener('click', () => setOpen(false));
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !panel.hidden) {
      setOpen(false);
      button.focus();
    }
  });
}
