/**
 * Tooltips for elements with [data-tooltip] (tool menus).
 *
 * Descriptions stay off screen until the pointer rests on an option (or it
 * gets keyboard focus), like the DS tooltip: dark ink surface, 12px text.
 * Placement: centred below the element, kept inside the viewport.
 *
 * Markup: one shared <div id="v2Tooltip" role="tooltip" hidden></div>.
 */
const SHOW_DELAY_MS = 400;
const GAP = 8;
const VIEWPORT_MARGIN = 8;

export function initTooltips() {
  const tip = document.getElementById('v2Tooltip');
  if (!tip) return;
  let target = null;
  let timer = null;

  function place() {
    const r = target.getBoundingClientRect();
    let left = r.left + r.width / 2 - tip.offsetWidth / 2;
    let top = r.bottom + GAP;
    left = Math.min(Math.max(VIEWPORT_MARGIN, left), window.innerWidth - tip.offsetWidth - VIEWPORT_MARGIN);
    top = Math.min(Math.max(VIEWPORT_MARGIN, top), window.innerHeight - tip.offsetHeight - VIEWPORT_MARGIN);
    tip.style.transform = `translate(${Math.round(left)}px, ${Math.round(top)}px)`;
  }

  function show(el) {
    target = el;
    tip.textContent = el.dataset.tooltip;
    tip.hidden = false;
    el.setAttribute('aria-describedby', tip.id);
    place();
  }

  function hide() {
    clearTimeout(timer);
    if (target) target.removeAttribute('aria-describedby');
    target = null;
    tip.hidden = true;
  }

  document.addEventListener('mouseover', (e) => {
    const el = e.target.closest('[data-tooltip]');
    if (el === target) return;
    hide();
    if (el) timer = setTimeout(() => el.isConnected && el.offsetParent && show(el), SHOW_DELAY_MS);
  });
  document.addEventListener('focusin', (e) => {
    const el = e.target.closest?.('[data-tooltip]');
    if (el && el.matches(':focus-visible')) show(el);
  });
  document.addEventListener('focusout', hide);
  document.addEventListener('pointerdown', hide);
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') hide();
  });
}
