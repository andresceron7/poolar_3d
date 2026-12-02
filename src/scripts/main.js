/**
 * Entry point for the 3D Viewer V2 prototype.
 */
import { initDropdowns } from './dropdowns.js';
import { renderIcons, renderIcon } from './icons.js';
import { initTopActions } from './top-actions.js';
import { initTooltips } from './tooltip.js';
import { initViewer } from './viewer.js';

function start() {
  renderIcons();

  // Icons injected later via innerHTML (inspector, BCF list…) are filled automatically.
  new MutationObserver((mutations) => {
    for (const m of mutations) {
      m.addedNodes.forEach((node) => {
        if (node.nodeType !== 1) return;
        if (node.matches?.('svg[data-icon]')) renderIcon(node);
        node.querySelectorAll?.('svg[data-icon]').forEach(renderIcon);
      });
    }
  }).observe(document.body, { childList: true, subtree: true });

  // Review aid: open the page with ?ds-gaps to outline every icon that is not
  // in the DS yet (Lucide fallbacks, svg[data-ds-gap]).
  if (new URLSearchParams(window.location.search).has('ds-gaps')) {
    document.documentElement.classList.add('show-ds-gaps');
  }

  initTooltips();
  const viewer = initViewer();
  initTopActions({ grid: viewer?.grid });
  // Every dropdown of the side panels in the design of the Assigned to list.
  initDropdowns();
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', start);
} else {
  start();
}
