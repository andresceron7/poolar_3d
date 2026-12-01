/**
 * Top-right actions: Report issue, Settings and Profile, with their menus.
 *
 * - Report issue opens the issue panel (content in report-issue.js).
 * - Settings (gear) opens a dialog with the app settings, each one a DS
 *   Segmented Switcher with its icon: Appearance › Light / Dark (see
 *   theme.js), View cube › Show / Hide and Grid › Show / Hide.
 * - Profile (initials) opens the account menu: user, company and the
 *   account actions (demo only, no real session).
 *
 * Only one menu is open at a time. Esc or a click outside closes it.
 */
import { getTheme, setTheme } from './theme.js';

/** @param {{ grid?: { get: () => string, set: (value: string) => void } }} viewer  settings owned by the 3D viewer */
export function initTopActions(viewer = {}) {
  const popovers = [
    { button: document.getElementById('v2ReportIssueBtn'), panel: document.getElementById('v2ReportPanel') },
    { button: document.getElementById('v2SettingsBtn'), panel: document.getElementById('v2SettingsMenu') },
    { button: document.getElementById('v2AccountBtn'), panel: document.getElementById('v2AccountMenu') },
  ].filter((p) => p.button && p.panel);

  const setOpen = (target, open) => {
    popovers.forEach((p) => {
      const isTarget = p === target && open;
      p.panel.hidden = !isTarget;
      p.button.setAttribute('aria-expanded', String(isTarget));
    });
  };

  const focusables = (panel) =>
    [...panel.querySelectorAll('[role="menuitem"], [role="radio"][tabindex="0"], [role="radio"]:not([tabindex]), input, select')];

  popovers.forEach((p) => {
    p.button.addEventListener('click', (e) => {
      e.stopPropagation();
      setOpen(p, p.panel.hidden);
    });
    p.button.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        setOpen(p, true);
        focusables(p.panel)[0]?.focus();
      }
    });
    p.panel.addEventListener('click', (e) => e.stopPropagation());
  });

  document.addEventListener('click', () => setOpen(null, false));
  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return;
    const open = popovers.find((p) => !p.panel.hidden);
    if (!open) return;
    setOpen(null, false);
    open.button.focus();
  });

  initAccountMenu(popovers.find((p) => p.panel.id === 'v2AccountMenu'), setOpen);
  initSegmented(document.querySelector('#v2SettingsMenu [aria-labelledby="v2ThemeLabel"]'), {
    get: getTheme,
    set: setTheme,
  });
  const viewCube = document.getElementById('v2ViewCube');
  initSegmented(document.querySelector('#v2SettingsMenu [data-setting="view-cube"]'), {
    get: () => (viewCube?.style.display === 'none' ? 'hide' : 'show'),
    set: (value) => {
      if (viewCube) viewCube.style.display = value === 'hide' ? 'none' : '';
    },
  });
  if (viewer.grid) initSegmented(document.querySelector('#v2SettingsMenu [data-setting="grid"]'), viewer.grid);
}

/** Account menu: arrow keys move between items; an item closes the menu (demo). */
function initAccountMenu(popover, setOpen) {
  if (!popover) return;
  const items = () => [...popover.panel.querySelectorAll('[role="menuitem"]')];
  popover.panel.addEventListener('keydown', (e) => {
    if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return;
    e.preventDefault();
    const list = items();
    const i = list.indexOf(document.activeElement);
    const next = e.key === 'ArrowDown' ? (i + 1) % list.length : (i - 1 + list.length) % list.length;
    list[next].focus();
  });
  popover.panel.addEventListener('click', (e) => {
    if (!e.target.closest('[role="menuitem"]')) return;
    setOpen(null, false);
    popover.button.focus();
  });
}

/**
 * Segmented switcher (radio group): click or arrow keys select an option.
 * Options carry data-option (or data-theme-option); get/set read and apply the value.
 */
function initSegmented(group, { get, set }) {
  if (!group) return;
  const options = [...group.querySelectorAll('[role="radio"]')];
  const valueOf = (btn) => btn.dataset.option ?? btn.dataset.themeOption;

  const sync = () => {
    const current = get();
    options.forEach((btn) => {
      const active = valueOf(btn) === current;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-checked', String(active));
      btn.tabIndex = active ? 0 : -1;
    });
  };

  group.addEventListener('click', (e) => {
    const btn = e.target.closest('[role="radio"]');
    if (!btn) return;
    set(valueOf(btn));
    sync();
  });

  group.addEventListener('keydown', (e) => {
    if (!['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(e.key)) return;
    e.preventDefault();
    const i = options.findIndex((b) => valueOf(b) === get());
    const step = e.key === 'ArrowLeft' || e.key === 'ArrowUp' ? -1 : 1;
    const next = options[(i + step + options.length) % options.length];
    set(valueOf(next));
    sync();
    next.focus();
  });

  sync();
}
