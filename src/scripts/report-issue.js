/**
 * Report issue panel (top right › Report issue).
 *
 * Top to bottom: search; Status and Priority; Assigned to and Reporter
 * (person pickers fed by the mock user database, data/users.js); Category,
 * Phase and Label; Due date and Created (a checkbox turns each date range
 * on); then the issue list, which scrolls with the panel. Every field
 * narrows the list; empty fields ("All") do not filter. Clicking an issue
 * opens it in Inspector › BCF.
 *
 * Opening and closing (button, Esc, click outside) is handled with the other
 * top-right menus in top-actions.js.
 */
import { userById } from './data/users.js';
import { escapeHtml as esc, formatDate } from './format.js';
import { iconMarkup } from './icons.js';
import { createPersonPicker } from './person-picker.js';

const EMPTY_FILTERS = {
  search: '',
  status: '',
  priority: '',
  assignee: '',
  reporter: '',
  category: '',
  phase: '',
  label: '',
  due: false,
  dueFrom: '',
  dueTo: '',
  created: false,
  createdFrom: '',
  createdTo: '',
};

/**
 * @param {object} opts
 * @param {HTMLElement} opts.panel
 * @param {HTMLElement} opts.trigger  the Report issue button
 * @param {object[]} opts.issues  BCF issues (live objects: status changes show up)
 * @param {{status: {value,label}[], priority: string[], category: string[], phase: string[], label: string[]}} opts.options
 * @param {(status: string) => string} opts.statusLabel
 * @param {(status: string) => string} opts.statusBadgeClass
 * @param {(issueId: string) => void} opts.openIssue
 */
export function initReportIssuePanel({ panel, trigger, issues, options, statusLabel, statusBadgeClass, openIssue }) {
  if (!panel || !trigger) return;
  const filters = { ...EMPTY_FILTERS };
  const field = (name) => panel.querySelector(`[data-rp="${name}"]`);
  const list = field('list');
  const count = field('count');
  const clearBtn = field('clear');

  // ---- Fields --------------------------------------------------------------
  panel.querySelectorAll('select[data-rp]').forEach((select) => {
    const key = select.dataset.rp;
    const values = options[key].map((o) => (typeof o === 'string' ? { value: o, label: o } : o));
    select.insertAdjacentHTML('beforeend', values.map((o) => `<option value="${esc(o.value)}">${esc(o.label)}</option>`).join(''));
    select.addEventListener('change', () => {
      filters[key] = select.value;
      render();
    });
  });

  field('search')?.addEventListener('input', (e) => {
    filters.search = e.target.value.trim().toLowerCase();
    render();
  });

  panel.querySelectorAll('[data-rp-range]').forEach((checkbox) => {
    const range = checkbox.dataset.rpRange;
    checkbox.addEventListener('change', () => {
      filters[range] = checkbox.checked;
      panel.querySelector(`[data-rp-range-fields="${range}"]`).hidden = !checkbox.checked;
      render();
    });
  });

  panel.querySelectorAll('[data-rp-date]').forEach((input) => {
    input.addEventListener('change', () => {
      filters[input.dataset.rpDate] = input.value;
      render();
    });
  });

  const pickers = [...panel.querySelectorAll('[data-rp-person]')].map((root) =>
    createPersonPicker(root, {
      onChange: (userId) => {
        filters[root.dataset.rpPerson] = userId;
        render();
      },
    })
  );

  clearBtn?.addEventListener('click', () => {
    Object.assign(filters, EMPTY_FILTERS);
    panel.querySelectorAll('select[data-rp]').forEach((select) => (select.value = ''));
    panel.querySelectorAll('[data-rp-date]').forEach((input) => (input.value = ''));
    panel.querySelectorAll('[data-rp-range]').forEach((checkbox) => {
      checkbox.checked = false;
      panel.querySelector(`[data-rp-range-fields="${checkbox.dataset.rpRange}"]`).hidden = true;
    });
    const search = field('search');
    if (search) search.value = '';
    pickers.forEach((picker) => picker.reset());
    render();
  });

  // ---- Filtering -----------------------------------------------------------
  const inRange = (date, from, to) => (!from || date >= from) && (!to || date <= to); // YYYY-MM-DD

  function matches(iss) {
    const f = filters;
    if (f.search) {
      const people = [userById(iss.assignee)?.name, userById(iss.reporter)?.name];
      const haystack = [iss.id, iss.title, iss.discipline, iss.company, ...people, ...iss.labels].filter(Boolean);
      if (!haystack.some((text) => text.toLowerCase().includes(f.search))) return false;
    }
    return (
      (!f.status || iss.status === f.status) &&
      (!f.priority || iss.priority === f.priority) &&
      (!f.assignee || iss.assignee === f.assignee) &&
      (!f.reporter || iss.reporter === f.reporter) &&
      (!f.category || iss.category === f.category) &&
      (!f.phase || iss.phase === f.phase) &&
      (!f.label || iss.labels.includes(f.label)) &&
      (!f.due || inRange(iss.due, f.dueFrom, f.dueTo)) &&
      (!f.created || inRange(iss.created, f.createdFrom, f.createdTo))
    );
  }

  function isFiltering() {
    return Object.keys(EMPTY_FILTERS).some((key) => filters[key] !== EMPTY_FILTERS[key]);
  }

  function render() {
    const shown = issues.filter(matches);
    if (count) count.textContent = String(shown.length);
    if (clearBtn) clearBtn.disabled = !isFiltering();
    list.innerHTML = shown.length
      ? shown
          .map(
            (iss) => `
        <button type="button" data-issue-id="${esc(iss.id)}" class="v2-report-issue">
          <span class="flex items-center gap-2">
            <span class="tabular-nums text-[12px] ds-text-secondary">#${esc(iss.id)}</span>
            <span class="ds-badge ${statusBadgeClass(iss.status)}">${esc(statusLabel(iss.status))}</span>
            ${iconMarkup('chevron-right', { className: 'ml-auto ds-text-muted' })}
          </span>
          <span class="mt-2 block truncate text-[14px] font-semibold ds-text-primary">${esc(iss.title)}</span>
          <span class="mt-1 block truncate text-[12px] ds-text-secondary">${esc(userById(iss.assignee)?.name || 'Not assigned')} · Due ${esc(formatDate(iss.due) || '—')}</span>
        </button>`
          )
          .join('')
      : '<div class="v2-report-empty">No issues match these filters.</div>';
  }

  list.addEventListener('click', (e) => {
    const card = e.target.closest('[data-issue-id]');
    if (!card) return;
    panel.hidden = true;
    trigger.setAttribute('aria-expanded', 'false');
    openIssue(card.dataset.issueId);
  });

  // Fresh list on every open (an issue status may have changed meanwhile),
  // starting at the top. This runs before top-actions.js shows the panel, and
  // a hidden element cannot scroll: reset on the next frame.
  trigger.addEventListener('click', () => {
    if (panel.hidden) {
      requestAnimationFrame(() => {
        panel.querySelector('.v2-report-body').scrollTop = 0;
      });
    }
    render();
  });
  render();
}
