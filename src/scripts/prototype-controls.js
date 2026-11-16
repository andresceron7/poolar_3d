/**
 * Prototype controls — the "Prototype" chip + settings panel in the header.
 *
 * Review-only UI, NOT part of the product. Shared by both pages:
 *   - index.html               (view "redesign")
 *   - compare/lovable-v2.html  (view "lovable": only "Compare version" is active)
 *
 * Mount point in the page header:
 *   <div class="proto-menu" id="protoMenu" data-view="redesign" data-root="./"></div>
 *   data-view  'redesign' | 'lovable'
 *   data-root  relative path from the page to the project root ('./' or '../')
 *
 * Settings (redesign only), forced via URL (?toolbar=ios&role=viewer) and
 * remembered per browser in localStorage:
 *   toolbar  'top' | 'bottom' | 'ios' → body[data-toolbar-mode]
 *   role     'admin' | 'author' | 'viewer' (BCF demo role)
 */
import { renderIcons } from './icons.js';

const STORAGE_PREFIX = 'poolar.prototype.';

export const SETTINGS = {
  toolbar: { values: ['top', 'bottom', 'ios'], default: 'top' },
  role: { values: ['admin', 'author', 'viewer'], default: 'admin' },
};

export const ROLE_LABELS = {
  admin: 'BCF: Admin',
  author: 'BCF: Planner / Author',
  viewer: 'BCF: Viewer',
};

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
  if (key === 'toolbar') {
    document.body.dataset.toolbarMode = value;
    const container = document.getElementById('v2ToolbarContainer');
    if (container) container.className = `toolbar-pos-${value} pointer-events-none`;
  }
  document.querySelectorAll(`.proto-panel [data-setting="${key}"] [data-value]`).forEach((btn) => {
    const active = btn.dataset.value === value;
    btn.classList.toggle('is-active', active);
    btn.setAttribute('aria-checked', String(active));
  });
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

export function getRoleLabel() {
  return ROLE_LABELS[getSetting('role')];
}

// ---------------------------------------------------------------------------
// Markup
// ---------------------------------------------------------------------------
function segmented(setting, labelId, options, disabled) {
  const buttons = options
    .map(
      ([value, label]) =>
        `<button type="button" role="radio" data-value="${value}" aria-checked="false"${disabled ? ' disabled' : ''}>${label}</button>`
    )
    .join('');
  return `<div class="ds-segmented" role="radiogroup" aria-labelledby="${labelId}" data-setting="${setting}"${
    disabled ? ' aria-disabled="true"' : ''
  }>${buttons}</div>`;
}

function menuMarkup(view, root) {
  const isLovable = view === 'lovable';
  const disabledNote = isLovable ? '<span class="proto-field-note">Only available in Redesign.</span>' : '';
  const versionLink = (target, label) => {
    const active = view === target;
    const href = target === 'redesign' ? `${root}index.html` : `${root}compare/lovable-v2.html`;
    return `<a href="${href}"${active ? ' class="is-active" aria-current="page"' : ''}>${label}</a>`;
  };

  return `
    <button type="button" class="proto-chip" id="protoMenuBtn" aria-haspopup="dialog" aria-expanded="false" aria-controls="protoMenuPanel" title="Prototype settings">
      <svg data-icon="sliders" class="icon" width="14" height="14" aria-hidden="true"></svg>
      <span>Prototype</span>
      <svg data-icon="chevron-down" class="icon proto-chip-chevron" width="14" height="14" aria-hidden="true"></svg>
    </button>

    <div class="proto-panel" id="protoMenuPanel" role="dialog" aria-label="Prototype settings" hidden>
      <div class="proto-panel-header">
        <div class="proto-panel-title">Prototype settings</div>
        <div class="proto-panel-hint">For design review only. Not shown in the product.</div>
      </div>

      <div class="proto-field">
        <span class="proto-field-label" id="protoVersionLabel">Compare version</span>
        <div class="ds-segmented" role="group" aria-labelledby="protoVersionLabel">
          ${versionLink('redesign', 'Redesign')}
          ${versionLink('lovable', 'Lovable original')}
        </div>
        <span class="proto-field-note">${
          isLovable
            ? 'You are viewing the original Lovable prototype (German UI, unchanged).'
            : 'Lovable original opens the first prototype for comparison.'
        }</span>
      </div>

      <div class="proto-field${isLovable ? ' is-disabled' : ''}">
        <span class="proto-field-label" id="protoToolbarLabel">Toolbar position</span>
        ${segmented('toolbar', 'protoToolbarLabel', [['top', 'Top'], ['bottom', 'Bottom'], ['ios', 'iOS tab bar']], isLovable)}
        ${disabledNote}
      </div>

      <div class="proto-field${isLovable ? ' is-disabled' : ''}">
        <span class="proto-field-label" id="protoRoleLabel">BCF role (demo)</span>
        ${segmented('role', 'protoRoleLabel', [['admin', 'Admin'], ['author', 'Planner'], ['viewer', 'Viewer']], isLovable)}
        <span class="proto-field-note">${isLovable ? 'Only available in Redesign.' : 'Only changes the comment author label for now.'}</span>
      </div>

      <button type="button" class="proto-reset" id="protoResetBtn"${isLovable ? ' disabled' : ''}>Reset to defaults</button>
    </div>
  `;
}

// ---------------------------------------------------------------------------
// Init
// ---------------------------------------------------------------------------
export function initPrototypeControls() {
  const menu = document.getElementById('protoMenu');
  if (!menu) return;
  const view = menu.dataset.view === 'lovable' ? 'lovable' : 'redesign';
  const root = menu.dataset.root || './';

  menu.innerHTML = menuMarkup(view, root);
  renderIcons(menu);

  if (view === 'redesign') {
    const params = new URLSearchParams(window.location.search);
    Object.entries(SETTINGS).forEach(([key, def]) => {
      const candidate = params.get(key) || readStored(key);
      applySetting(key, def.values.includes(candidate) ? candidate : def.default);
    });
  } else {
    // Show the stored values greyed out, but never touch the Lovable page.
    Object.entries(SETTINGS).forEach(([key, def]) => {
      const stored = readStored(key);
      const value = def.values.includes(stored) ? stored : def.default;
      menu.querySelectorAll(`[data-setting="${key}"] [data-value]`).forEach((btn) => {
        btn.classList.toggle('is-active', btn.dataset.value === value);
        btn.setAttribute('aria-checked', String(btn.dataset.value === value));
      });
    });
  }

  const button = document.getElementById('protoMenuBtn');
  const panel = document.getElementById('protoMenuPanel');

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
    if (view !== 'redesign') return;
    const option = e.target.closest('[data-value]');
    const group = option?.closest('[data-setting]');
    if (option && group) setSetting(group.dataset.setting, option.dataset.value);
  });

  document.getElementById('protoResetBtn')?.addEventListener('click', () => {
    if (view !== 'redesign') return;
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
