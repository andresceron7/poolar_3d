/**
 * Dropdowns of the side panels (Structure, Inspector), all in the design of
 * the person picker list (Issue detail › Assigned to): a list under the field
 * with a 4px inset, rows with a light hover and the chosen row in light brand.
 *
 * - <select class="ds-input-s"> fields: the select stays as the data source
 *   (options filled by code, `value`, the change event); a DS field button
 *   and the list replace the browser's own menu. Setting `select.value` or
 *   replacing its options from code updates the field.
 * - Text fields with suggestions (<input list> + <datalist>): the suggestions
 *   show in the same list, narrowed as you type; choosing one fills the field
 *   (input + change events).
 *
 * Fields added later (issue detail, cloned filter rows and groups) are picked
 * up automatically. Keyboard: arrows open and move, Enter / Space choose,
 * Esc closes, typing a letter jumps to the next option starting with it.
 */
import { iconMarkup } from './icons.js';

const enhanced = new WeakSet();
let uid = 0;
/** The open list, if any: { close(), contains(node) }. */
let openMenu = null;

export function initDropdowns(root = document.body) {
  scan(root);
  new MutationObserver((mutations) => {
    for (const m of mutations) m.addedNodes.forEach((node) => node.nodeType === 1 && scan(node));
  }).observe(root, { childList: true, subtree: true });
  // A press anywhere else closes the open list.
  document.addEventListener(
    'pointerdown',
    (e) => {
      if (openMenu && !openMenu.contains(e.target)) openMenu.close();
    },
    true
  );
}

function scan(node) {
  const all = (selector) => [...(node.matches(selector) ? [node] : []), ...node.querySelectorAll(selector)];
  all('select.ds-input-s').forEach(enhanceSelect);
  all('input[list], input[data-suggest]').forEach(enhanceSuggest);
}

/** Shared list behaviour: rows, active row, open / close. */
function createList(id, { owner, onChoose }) {
  const list = document.createElement('ul');
  list.id = `${id}-list`;
  list.className = 'v2-combobox-list ds-menu-list';
  list.setAttribute('role', 'listbox');
  list.hidden = true;

  let items = [];
  let active = -1;

  function render(next, selectedIndex = -1) {
    items = next;
    list.replaceChildren(
      ...items.map((item, i) => {
        const li = document.createElement('li');
        li.id = `${id}-o${i}`;
        li.setAttribute('role', 'option');
        li.className = 'ds-menu-option';
        li.dataset.index = String(i);
        li.setAttribute('aria-selected', String(i === selectedIndex));
        if (item.disabled) li.setAttribute('aria-disabled', 'true');
        const text = document.createElement('span');
        text.className = 'ds-menu-option-text';
        text.textContent = item.label;
        li.append(text);
        if (item.meta) {
          const meta = document.createElement('span');
          meta.className = 'ds-menu-option-meta';
          meta.textContent = item.meta;
          li.append(meta);
        }
        return li;
      })
    );
    setActive(-1);
  }

  function setActive(i) {
    list.querySelector('.is-active')?.classList.remove('is-active');
    active = i;
    const li = list.children[i];
    if (li) {
      li.classList.add('is-active');
      owner.setAttribute('aria-activedescendant', li.id);
      li.scrollIntoView({ block: 'nearest' });
    } else {
      owner.removeAttribute('aria-activedescendant');
    }
  }

  /** Next enabled row from the active one (step +1 / -1), wrapping round. */
  function move(step) {
    if (!items.length) return;
    let i = active;
    for (let n = 0; n < items.length; n++) {
      i = (i + step + items.length) % items.length;
      if (!items[i].disabled) return setActive(i);
    }
  }

  const menu = {
    list,
    get isOpen() {
      return !list.hidden;
    },
    get active() {
      return active;
    },
    render,
    setActive,
    move,
    open() {
      if (openMenu && openMenu !== menu) openMenu.close();
      list.hidden = false;
      owner.setAttribute('aria-expanded', 'true');
      openMenu = menu;
      // In a scrolling panel, scroll so the whole list is in view.
      list.scrollIntoView({ block: 'nearest' });
      if (active >= 0) list.children[active]?.scrollIntoView({ block: 'nearest' });
    },
    close() {
      list.hidden = true;
      owner.setAttribute('aria-expanded', 'false');
      setActive(-1);
      if (openMenu === menu) openMenu = null;
    },
    contains: (node) => owner.contains(node) || list.contains(node),
  };

  // mousedown keeps the focus in the field, so it does not blur (and close) first;
  // preventing the click also stops a wrapping <label> from re-opening the list.
  list.addEventListener('mousedown', (e) => e.preventDefault());
  list.addEventListener('click', (e) => {
    e.preventDefault();
    const li = e.target.closest('[data-index]');
    if (li && !li.hasAttribute('aria-disabled')) onChoose(Number(li.dataset.index), items[Number(li.dataset.index)]);
  });
  return menu;
}

// ---- <select> --------------------------------------------------------------
const SELECT_VALUE = Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, 'value');
const SELECT_INDEX = Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, 'selectedIndex');

function enhanceSelect(select) {
  if (enhanced.has(select)) return;
  enhanced.add(select);
  const id = `v2Dropdown${++uid}`;

  // A cloned filter row brings a copy of the old field: reuse its wrapper.
  let wrap = select.parentElement;
  if (wrap?.classList.contains('ds-select')) {
    wrap.querySelectorAll(':scope > .ds-select-trigger, :scope > .ds-menu-list').forEach((el) => el.remove());
  } else {
    wrap = document.createElement('div');
    // Layout classes (width, flex) move to the wrapper; the look stays on the field.
    wrap.className = ['ds-select', ...[...select.classList].filter((c) => c !== 'ds-input-s' && c !== 'v2-select-compact')].join(' ');
    select.before(wrap);
    wrap.append(select);
  }

  const label = select.getAttribute('aria-label') || select.closest('label')?.querySelector('.v2-filter-label')?.textContent.trim() || '';
  const trigger = document.createElement('button');
  trigger.type = 'button';
  trigger.className = `ds-input-s ds-select-trigger${select.classList.contains('v2-select-compact') ? ' v2-select-compact' : ''}`;
  trigger.setAttribute('role', 'combobox');
  trigger.setAttribute('aria-haspopup', 'listbox');
  trigger.setAttribute('aria-expanded', 'false');
  trigger.setAttribute('aria-controls', `${id}-list`);
  if (label) trigger.setAttribute('aria-label', label);
  trigger.innerHTML = `<span class="ds-select-value"></span>${iconMarkup('chevron-down', { size: 12, className: 'ds-select-chevron' })}`;
  const valueEl = trigger.firstElementChild;

  const menu = createList(id, {
    owner: trigger,
    onChoose: (i) => choose(i),
  });
  menu.list.classList.add('ds-select-list');
  if (label) menu.list.setAttribute('aria-label', label);

  // The field comes first, so a wrapping <label> opens it; the select stays hidden.
  wrap.insertBefore(trigger, select);
  wrap.insertBefore(menu.list, select);
  select.hidden = true;
  select.tabIndex = -1;
  select.setAttribute('aria-hidden', 'true');

  const sync = () => {
    valueEl.textContent = select.selectedOptions[0]?.textContent ?? '';
    trigger.disabled = select.disabled;
    if (menu.isOpen) openList();
  };
  // Code that sets the value or replaces the options updates the field too.
  Object.defineProperty(select, 'value', {
    configurable: true,
    get: () => SELECT_VALUE.get.call(select),
    set: (v) => {
      SELECT_VALUE.set.call(select, v);
      sync();
    },
  });
  Object.defineProperty(select, 'selectedIndex', {
    configurable: true,
    get: () => SELECT_INDEX.get.call(select),
    set: (v) => {
      SELECT_INDEX.set.call(select, v);
      sync();
    },
  });
  new MutationObserver(sync).observe(select, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ['disabled'] });
  select.addEventListener('change', sync);

  function openList() {
    const options = [...select.options];
    menu.render(
      options.map((o) => ({ label: o.textContent, disabled: o.disabled })),
      select.selectedIndex
    );
    menu.setActive(select.selectedIndex);
  }

  function open() {
    if (menu.isOpen) return;
    openList();
    menu.open();
  }

  function choose(i) {
    if (i < 0) return;
    const changed = select.selectedIndex !== i;
    SELECT_INDEX.set.call(select, i);
    menu.close();
    trigger.focus();
    sync();
    if (changed) select.dispatchEvent(new Event('change', { bubbles: true }));
  }

  trigger.addEventListener('click', () => (menu.isOpen ? menu.close() : open()));
  trigger.addEventListener('blur', () => menu.close());
  // Space would click the field again on key up (and re-open it).
  trigger.addEventListener('keyup', (e) => e.key === ' ' && e.preventDefault());
  trigger.addEventListener('keydown', (e) => {
    const { key } = e;
    if (!menu.isOpen) {
      if (['ArrowDown', 'ArrowUp', 'Enter', ' '].includes(key)) {
        e.preventDefault();
        open();
      }
      return;
    }
    if (key === 'ArrowDown' || key === 'ArrowUp') {
      e.preventDefault();
      menu.move(key === 'ArrowDown' ? 1 : -1);
    } else if (key === 'Home' || key === 'End') {
      e.preventDefault();
      menu.setActive(-1);
      menu.move(key === 'Home' ? 1 : -1);
    } else if (key === 'Enter' || key === ' ') {
      e.preventDefault();
      choose(menu.active);
    } else if (key === 'Escape') {
      e.stopPropagation(); // close only the list, not the panel around it
      menu.close();
    } else if (key === 'Tab') {
      menu.close();
    } else if (key.length === 1 && /\S/.test(key)) {
      // Type-ahead: the next option starting with this letter.
      const options = [...select.options];
      const start = menu.active;
      for (let n = 1; n <= options.length; n++) {
        const i = (start + n) % options.length;
        if (!options[i].disabled && options[i].textContent.trim().toLowerCase().startsWith(key.toLowerCase())) {
          menu.setActive(i);
          break;
        }
      }
    }
  });

  sync();
}

// ---- <input list> (suggestions) --------------------------------------------
function enhanceSuggest(input) {
  if (enhanced.has(input)) return;
  const listId = input.getAttribute('list') || input.dataset.suggest;
  if (!listId) return;
  enhanced.add(input);
  const id = `v2Dropdown${++uid}`;

  // The browser's own suggestion menu is replaced: the datalist only holds the data.
  input.dataset.suggest = listId;
  input.removeAttribute('list');
  input.setAttribute('role', 'combobox');
  input.setAttribute('aria-autocomplete', 'list');
  input.setAttribute('aria-expanded', 'false');
  input.setAttribute('aria-controls', `${id}-list`);
  input.autocomplete = 'off';

  // The list opens under the whole field (a tag field, or the row of the filter).
  const anchor = input.closest('.v2-tag-field') || input.parentElement;
  if (getComputedStyle(anchor).position === 'static') anchor.style.position = 'relative';
  anchor.querySelectorAll(':scope > .ds-suggest-list').forEach((el) => el.remove()); // copy from a cloned row

  const menu = createList(id, {
    owner: input,
    onChoose: (i, item) => choose(item),
  });
  menu.list.classList.add('ds-suggest-list');
  anchor.append(menu.list);

  const datalist = () => anchor.querySelector(`datalist[id="${CSS.escape(listId)}"]`) || document.getElementById(listId);

  /** Datalist options that match the typed text; "IfcWindow (131)" shows 131 as a muted count. */
  function suggestions() {
    const term = input.value.trim().toLowerCase();
    return [...(datalist()?.options || [])]
      .map((o) => {
        const text = o.textContent.trim();
        const extra = text.startsWith(o.value) ? text.slice(o.value.length).trim().replace(/^\((.*)\)$/, '$1') : '';
        return { value: o.value, label: o.value, meta: extra };
      })
      .filter((s) => !term || s.value.toLowerCase().includes(term));
  }

  function refresh() {
    if (input.disabled) return menu.close();
    const items = suggestions();
    if (!items.length) return menu.close();
    menu.render(items);
    if (!menu.isOpen) menu.open();
  }

  function choose(item) {
    input.value = item.value;
    menu.close();
    input.dispatchEvent(new Event('input', { bubbles: true }));
    input.dispatchEvent(new Event('change', { bubbles: true }));
  }

  input.addEventListener('click', refresh);
  input.addEventListener('input', (e) => {
    if (e.isTrusted) refresh();
  });
  input.addEventListener('blur', () => menu.close());
  input.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      if (!menu.isOpen) return refresh();
      menu.move(e.key === 'ArrowDown' ? 1 : -1);
    } else if (e.key === 'Enter' && menu.isOpen && menu.active >= 0) {
      e.preventDefault();
      e.stopPropagation();
      choose(suggestions()[menu.active]);
    } else if (e.key === 'Escape' && menu.isOpen) {
      e.stopPropagation();
      menu.close();
    }
  });
}
