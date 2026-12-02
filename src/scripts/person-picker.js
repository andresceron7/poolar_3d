/**
 * Person picker (combobox) — prototype component on the DS select field:
 * value, clear ×, chevron, and a list of project users (24px initials
 * avatar, name, role · company). Click or type to list people; arrows +
 * Enter or a click choose one; × clears the choice. The first open shows
 * "Loading users…" while the mock user API answers (data/users.js).
 *
 * Used by the issue detail (Assigned to).
 */
import { fetchUsers, userById, initials } from './data/users.js';
import { escapeHtml as esc } from './format.js';
import { iconMarkup } from './icons.js';

let usersRequest = null;
/** Users are requested once (mock API) and shared by every picker. */
const loadUsers = () => (usersRequest ||= fetchUsers());

/** Markup of a picker; `id` must be unique on the page. */
export function personPickerMarkup({ id, labelId, placeholder, clearLabel }) {
  return `
    <div class="v2-combobox">
      <input type="text" role="combobox" aria-labelledby="${labelId}" aria-autocomplete="list" aria-expanded="false" aria-controls="${id}-list" autocomplete="off" placeholder="${esc(placeholder)}" class="ds-input-s w-full" />
      <button type="button" class="v2-combobox-clear" aria-label="${esc(clearLabel)}" hidden>${iconMarkup('close', { size: 12 })}</button>
      ${iconMarkup('chevron-down', { size: 12, className: 'v2-combobox-chevron' })}
      <ul id="${id}-list" class="v2-combobox-list" role="listbox" aria-labelledby="${labelId}" hidden></ul>
    </div>`;
}

/**
 * Wires a picker. `root` is the .v2-combobox element.
 * @param {HTMLElement} root
 * @param {{ onChange: (userId: string) => void, value?: string }} opts
 * @returns {{ reset: () => void }}
 */
export function createPersonPicker(root, { onChange, value = '' }) {
  const input = root.querySelector('input');
  const listbox = root.querySelector('[role="listbox"]');
  const clearBtn = root.querySelector('.v2-combobox-clear');
  let users = null;
  let selected = value ? userById(value) : null;
  let shown = [];
  let active = -1;

  function open() {
    if (!listbox.hidden && users) return renderOptions();
    listbox.hidden = false;
    input.setAttribute('aria-expanded', 'true');
    if (users) {
      renderOptions();
      return reveal();
    }
    listbox.innerHTML = '<li class="v2-combobox-status" role="presentation">Loading users…</li>';
    reveal();
    loadUsers().then((result) => {
      users = result;
      if (!listbox.hidden) {
        renderOptions();
        reveal();
      }
    });
  }

  /** In a scrolling panel, scroll so the whole list is in view. */
  function reveal() {
    listbox.scrollIntoView({ block: 'nearest' });
  }

  function close() {
    listbox.hidden = true;
    input.setAttribute('aria-expanded', 'false');
    input.removeAttribute('aria-activedescendant');
    active = -1;
  }

  function renderOptions() {
    // While the field shows the current choice, list everyone.
    const term = selected && input.value === selected.name ? '' : input.value.trim().toLowerCase();
    shown = users.filter((u) => !term || [u.name, u.role, u.company].some((text) => text.toLowerCase().includes(term)));
    if (active >= shown.length) active = shown.length - 1;
    listbox.innerHTML = shown.length
      ? shown
          .map(
            (u, i) => `
        <li id="${listbox.id}-${u.id}" role="option" data-user-id="${u.id}" aria-selected="${selected?.id === u.id}" class="v2-person${i === active ? ' is-active' : ''}">
          <span class="v2-person-avatar" aria-hidden="true">${esc(initials(u.name))}</span>
          <span class="v2-person-text">
            <span class="v2-person-name">${esc(u.name)}</span>
            <span class="v2-person-role">${esc(u.role)} · ${esc(u.company)}</span>
          </span>
        </li>`
          )
          .join('')
      : '<li class="v2-combobox-status" role="presentation">No matching people</li>';
    if (active >= 0) {
      input.setAttribute('aria-activedescendant', `${listbox.id}-${shown[active].id}`);
      listbox.children[active]?.scrollIntoView({ block: 'nearest' });
    } else {
      input.removeAttribute('aria-activedescendant');
    }
  }

  function show(user) {
    selected = user;
    input.value = user ? user.name : '';
    clearBtn.hidden = !user;
  }

  function choose(user, notify = true) {
    show(user);
    close();
    if (notify) onChange(user ? user.id : '');
  }

  input.addEventListener('focus', open);
  input.addEventListener('click', open);
  input.addEventListener('input', () => {
    // Typing starts a new search: the previous choice no longer applies.
    if (selected) {
      selected = null;
      clearBtn.hidden = true;
      onChange('');
    }
    active = -1;
    open();
  });
  input.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      if (listbox.hidden || !users) return open();
      if (!shown.length) return;
      const step = e.key === 'ArrowDown' ? 1 : -1;
      active = (active + step + shown.length) % shown.length;
      renderOptions();
    } else if (e.key === 'Enter' && !listbox.hidden && active >= 0) {
      e.preventDefault();
      choose(shown[active]);
    } else if (e.key === 'Escape' && !listbox.hidden) {
      e.stopPropagation(); // close only the list, not the panel around it
      close();
    }
  });
  input.addEventListener('blur', () => {
    close();
    // Half-typed text that matches no choice is dropped.
    if (!selected) input.value = '';
  });

  // mousedown keeps the focus in the field, so blur does not close the list first.
  listbox.addEventListener('mousedown', (e) => e.preventDefault());
  listbox.addEventListener('click', (e) => {
    const option = e.target.closest('[data-user-id]');
    if (option) choose(users.find((u) => u.id === option.dataset.userId));
  });

  clearBtn.addEventListener('click', () => {
    choose(null);
    input.focus();
  });

  show(selected);
  return { reset: () => choose(null, false) };
}
