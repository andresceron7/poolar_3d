/**
 * Entry point for the 3D Viewer V2 prototype.
 */
import { renderIcons, renderIcon } from './icons.js';
import { initPrototypeControls } from './prototype-controls.js';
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

  initPrototypeControls();
  initViewer();
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', start);
} else {
  start();
}
