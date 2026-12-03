/**
 * Issue detail (Inspector › BCF › an issue), laid out as the issue detail
 * reference and built with the DS:
 *
 *   toolbar   Back · previous / next issue · Save · copy link · delete
 *   banner    #id · title (brand orange)
 *   fields    title, description, "Created by …", Priority / Status / Type,
 *             Labels, Assigned to, Phase / Due date
 *   sections  Viewpoints (saved camera views), Comments, Links
 *
 * Field edits are a draft: Save applies them; Back or moving to another issue
 * drops unsaved edits. Viewpoints, comments and links change at once (in BCF
 * they are records of their own, not fields of the issue).
 *
 * A new issue (BCF › New issue, `issue.isNew`) uses the same form with only
 * Back in the toolbar and "Save issue" at the end; it is saved (and numbered)
 * only then, and needs a title (it starts as the issue number) and an
 * assignee.
 *
 * Titles are unique (another issue's title or number is taken):
 * - leaving the title field checks it: the field turns red with
 *   "*Issue name already exists" below (it clears once the title is free);
 * - while the field shows that error, Save / Save issue stays off;
 * - pressing Save / Save issue with a taken title (still in the field) also
 *   shows the DS error alert above the title; after that Save stays off until
 *   any field of the form changes.
 */
import { userById } from './data/users.js';
import { escapeHtml as esc, formatDate } from './format.js';
import { iconMarkup } from './icons.js';
import { createPersonPicker, personPickerMarkup } from './person-picker.js';

const EDITABLE = ['title', 'description', 'priority', 'status', 'type', 'labels', 'assignee', 'phase', 'due'];
const COPIED_FEEDBACK_MS = 1500;
const DELETE_CONFIRM_MS = 3000;
const LINK_HINT_MS = 3000;

/**
 * @param {HTMLElement} container
 * @param {object} issue  live issue object (saved edits are written into it)
 * @param {object} ctx
 * @param {{priority: string[], status: Object<string,string>, type: string[], phase: string[], labels: string[]}} ctx.options
 * @param {(id: string) => {prev: ?string, next: ?string}} ctx.neighbors
 * @param {(id: string) => void} ctx.open
 * @param {() => void} ctx.back
 * @param {(issue: object, draft: object) => void} ctx.save
 * @param {(issue: object, draft: object) => void} ctx.create  Save issue (new issue)
 * @param {(issue: object) => void} ctx.remove
 * @param {(issue: object) => void} ctx.viewpointsChanged
 * @param {(title: string, issue: object) => ?{issue: object, byNumber: boolean}} ctx.findTitleConflict
 * @param {(id: string) => Promise<boolean>} ctx.copyLink
 * @param {() => object} ctx.captureView  current camera as a viewpoint
 * @param {(viewpoint: object) => void} ctx.goToView
 * @param {(elementId: string) => ?{ifcClass, name, storey}} ctx.element
 * @param {(elementId: string) => void} ctx.selectElement
 * @param {() => ?string} ctx.selectedElementId
 * @param {string} ctx.commentAuthor
 */
export function renderIssueDetail(container, issue, ctx) {
  const draft = Object.fromEntries(EDITABLE.map((key) => [key, key === 'labels' ? [...(issue.labels || [])] : issue[key] ?? '']));
  const savedState = JSON.stringify(draft);
  const isNew = !!issue.isNew;
  const uid = `v2Issue${issue.id || 'New'}`;
  const { prev, next } = isNew ? {} : ctx.neighbors(issue.id);
  const reporter = userById(issue.reporter);

  const select = (field, label, entries) => `
    <label class="v2-filter-group">
      <span class="v2-filter-label">${label}</span>
      <select class="ds-input-s v2-select-compact w-full" data-field="${field}">
        ${entries.map(([value, text]) => `<option value="${esc(value)}"${value === draft[field] ? ' selected' : ''}>${esc(text)}</option>`).join('')}
      </select>
    </label>`;
  const toolButton = (role, icon, label, disabled = false) =>
    `<button type="button" data-role="${role}" class="ds-icon-btn-s v2-issue-tool" aria-label="${label}" title="${label}"${disabled ? ' disabled' : ''}>${iconMarkup(icon)}</button>`;

  container.innerHTML = `
    <div class="v2-issue-toolbar">
      <button type="button" data-role="back" class="ds-btn-s ds-btn-s-secondary v2-issue-back">${iconMarkup('chevron-left')}<span>Back</span></button>
      ${
        isNew
          ? ''
          : `${toolButton('prev', 'chevron-up', 'Previous issue', !prev)}
      ${toolButton('next', 'chevron-down', 'Next issue', !next)}
      <button type="button" data-role="save" class="ds-btn-s ds-btn-s-primary v2-issue-save" disabled>${iconMarkup('save')}<span>Save</span></button>
      ${toolButton('link', 'link', 'Copy link to this issue')}
      ${toolButton('delete', 'trash', 'Delete issue')}`
      }
    </div>
    <div class="v2-issue-scroll">
      <div class="v2-issue-banner">${isNew ? 'New issue' : `<span class="tabular-nums">#${esc(issue.id)}</span> · ${esc(issue.title)}`}</div>
      <div data-role="title-alert" hidden></div>
      <div class="v2-field">
        <input type="text" data-field="title" class="ds-input-s v2-issue-title" aria-label="Title" placeholder="Title" aria-describedby="${uid}-title-error" value="${esc(draft.title)}" />
        <p id="${uid}-title-error" class="v2-field-error" data-role="title-error" hidden>*Issue name already exists</p>
      </div>
      <textarea data-field="description" class="ds-input-s v2-issue-description" aria-label="Description" placeholder="Description" rows="4">${esc(draft.description)}</textarea>
      <p class="v2-issue-meta">Created by <span class="ds-text-primary">${esc(reporter?.name || 'Unknown')}</span>${
        reporter ? ` | ${esc(reporter.company)} | ${esc(reporter.role)}` : ''
      } on <span class="tabular-nums">${esc(formatDate(issue.created))}</span></p>
      <div class="v2-issue-row3">
        ${select('priority', 'Priority', [['', 'None'], ...ctx.options.priority.map((p) => [p, p])])}
        ${select('status', 'Status', [['', 'None'], ...Object.entries(ctx.options.status)])}
        ${select('type', 'Type', [['', 'None'], ...ctx.options.type.map((t) => [t, t])])}
      </div>
      <div class="v2-filter-group">
        <span id="${uid}-labels" class="v2-filter-label">Labels</span>
        <div class="v2-tag-field" data-role="labels"></div>
      </div>
      <div class="v2-filter-group">
        <span id="${uid}-assignee-lbl" class="v2-filter-label">Assigned to</span>
        ${personPickerMarkup({ id: `${uid}-assignee`, labelId: `${uid}-assignee-lbl`, placeholder: 'Not assigned', clearLabel: 'Remove assignee' })}
      </div>
      <div class="v2-filter-pair">
        ${select('phase', 'Phase', [['', 'No phase'], ...ctx.options.phase.map((p) => [p, p])])}
        <label class="v2-filter-group">
          <span class="v2-filter-label">Due date</span>
          <input type="date" data-field="due" class="ds-input-s w-full tabular-nums" value="${esc(draft.due)}" />
        </label>
      </div>
      <section class="v2-issue-section" data-section="viewpoints"></section>
      <section class="v2-issue-section" data-section="comments"></section>
      <section class="v2-issue-section" data-section="links"></section>
    </div>
    ${
      isNew
        ? `<div class="v2-issue-footer">
      <p class="v2-issue-hint" data-role="create-hint"></p>
      <button type="button" data-role="create" class="ds-btn-m ds-btn-m-primary w-full" disabled>${iconMarkup('save')}<span>Save issue</span></button>
    </div>`
        : ''
    }`;

  const q = (selector) => container.querySelector(selector);

  // ---- Draft + Save ----------------------------------------------------------
  // An issue: Save once something changed (the title stays required).
  // A new issue: Save issue once it has a title and an assignee.
  // Both stay off while the title shows its error, and after a Save refused
  // for a taken title until a field changes.
  const saveBtn = q('[data-role="save"]');
  const createBtn = q('[data-role="create"]');
  const createHint = q('[data-role="create-hint"]');
  let refusedState = null; // the draft when Save was refused
  const syncSave = () => {
    const current = JSON.stringify(draft);
    if (refusedState !== null && current !== refusedState) {
      refusedState = null;
      hideTitleAlert();
    }
    const refused = refusedState !== null;
    const titleTaken = titleInput.classList.contains('is-invalid'); // first called once the form is built
    if (isNew) {
      const needs = [
        !draft.title.trim() && 'add a title',
        titleTaken && 'enter a different title',
        !draft.assignee && 'choose who it is assigned to',
      ].filter(Boolean);
      createBtn.disabled = needs.length > 0 || refused;
      createHint.hidden = !needs.length;
      createHint.textContent = needs.length ? `To save, ${needs.join(' and ')}.` : '';
    } else {
      saveBtn.disabled = current === savedState || !draft.title.trim() || titleTaken || refused;
    }
  };
  container.querySelectorAll('[data-field]').forEach((field) => {
    const event = field.tagName === 'SELECT' || field.type === 'date' ? 'change' : 'input';
    field.addEventListener(event, () => {
      draft[field.dataset.field] = field.value;
      // A title error clears as soon as the title is free again.
      if (field.dataset.field === 'title' && titleInput.classList.contains('is-invalid') && !titleConflict()) markTitle(false);
      syncSave();
    });
  });

  // ---- Unique title ----------------------------------------------------------
  const titleInput = q('[data-field="title"]');
  const titleError = q('[data-role="title-error"]');
  const titleAlert = q('[data-role="title-alert"]');

  /** Another issue with this title or number, if any. */
  const titleConflict = () => (draft.title.trim() ? ctx.findTitleConflict(draft.title, issue) : null);

  /** Field error: red field, "*Issue name already exists" below it (Save off meanwhile). */
  function markTitle(invalid) {
    titleError.hidden = !invalid;
    titleInput.classList.toggle('is-invalid', invalid);
    if (invalid) titleInput.setAttribute('aria-invalid', 'true');
    else titleInput.removeAttribute('aria-invalid');
    syncSave();
  }

  // Checked when the field is left.
  titleInput.addEventListener('blur', () => markTitle(!!titleConflict()));

  function hideTitleAlert() {
    titleAlert.hidden = true;
    titleAlert.innerHTML = '';
  }

  /** Save / Save issue: false, with the field error and the alert, when the title is taken. */
  function titleIsFree() {
    if (!titleConflict()) return true;
    markTitle(true);
    titleAlert.innerHTML = `
      <div class="ds-alert ds-alert-error ds-alert-compact" role="alert">
        ${iconMarkup('alert', { className: 'ds-alert-icon' })}
        <div class="ds-alert-text">
          <span class="ds-alert-title">Error, issue name already exists</span>
          <span class="ds-alert-message">Enter a different title to save</span>
        </div>
        <button type="button" class="ds-alert-close" data-role="alert-close" aria-label="Close alert">${iconMarkup('close')}</button>
      </div>`;
    titleAlert.hidden = false;
    refusedState = JSON.stringify(draft);
    syncSave();
    titleAlert.scrollIntoView({ block: 'nearest' });
    titleInput.focus();
    return false;
  }

  titleAlert.addEventListener('click', (e) => {
    if (e.target.closest('[data-role="alert-close"]')) {
      hideTitleAlert();
      titleInput.focus();
    }
  });

  // Pressing Save while the field still holds a taken title: leaving the field
  // would turn Save off before the click lands, so refuse it here (the alert
  // shows, focus stays in the field) instead of letting the click through.
  [saveBtn, createBtn].forEach((btn) =>
    btn?.addEventListener('pointerdown', (e) => {
      if (btn.disabled || !titleConflict()) return;
      e.preventDefault();
      titleIsFree();
    })
  );
  createPersonPicker(q('.v2-combobox'), {
    value: draft.assignee,
    onChange: (userId) => {
      draft.assignee = userId;
      syncSave();
    },
  });

  // ---- Labels: chips + "Add label" (known labels, suggested by a datalist) ----
  const labelsField = q('[data-role="labels"]');
  function renderLabels(focus = false) {
    const available = ctx.options.labels.filter((label) => !draft.labels.includes(label));
    labelsField.innerHTML = `
      ${draft.labels
        .map(
          (label) =>
            `<span class="v2-tag">${esc(label)}<button type="button" class="v2-tag-remove" data-label="${esc(label)}" aria-label="Remove label ${esc(label)}">${iconMarkup('close', { size: 12 })}</button></span>`
        )
        .join('')}
      <input type="text" class="v2-tag-input" list="${uid}-label-options" placeholder="${draft.labels.length ? '' : 'Add label'}" aria-labelledby="${uid}-labels"${available.length ? '' : ' disabled'} />
      <datalist id="${uid}-label-options">${available.map((label) => `<option value="${esc(label)}"></option>`).join('')}</datalist>`;
    if (focus) labelsField.querySelector('input')?.focus();
  }
  function addLabel(text) {
    const match = ctx.options.labels.find((label) => label.toLowerCase() === text.trim().toLowerCase());
    if (!match || draft.labels.includes(match)) return false;
    draft.labels.push(match);
    renderLabels(true);
    syncSave();
    return true;
  }
  labelsField.addEventListener('click', (e) => {
    const remove = e.target.closest('[data-label]');
    if (remove) {
      draft.labels = draft.labels.filter((label) => label !== remove.dataset.label);
      renderLabels(true);
      syncSave();
    } else {
      labelsField.querySelector('input')?.focus();
    }
  });
  labelsField.addEventListener('keydown', (e) => {
    const input = e.target.closest('.v2-tag-input');
    if (!input) return;
    if (e.key === 'Enter') {
      e.preventDefault();
      addLabel(input.value);
    } else if (e.key === 'Backspace' && !input.value && draft.labels.length) {
      draft.labels.pop();
      renderLabels(true);
      syncSave();
    }
  });
  // Choosing a suggestion fills the field with a whole label: add it at once.
  labelsField.addEventListener('input', (e) => {
    const input = e.target.closest('.v2-tag-input');
    if (input && ctx.options.labels.includes(input.value)) addLabel(input.value);
  });
  renderLabels();

  // ---- Toolbar ---------------------------------------------------------------
  q('[data-role="back"]').addEventListener('click', ctx.back);
  if (isNew) {
    createBtn.addEventListener('click', () => {
      draft.title = draft.title.trim();
      if (titleIsFree()) ctx.create(issue, draft);
    });
  } else {
    wireIssueTools();
  }

  /** Previous / next, Save, copy link and delete (saved issues only). */
  function wireIssueTools() {
    q('[data-role="prev"]').addEventListener('click', () => prev && ctx.open(prev));
    q('[data-role="next"]').addEventListener('click', () => next && ctx.open(next));
    saveBtn.addEventListener('click', () => {
      draft.title = draft.title.trim();
      if (titleIsFree()) ctx.save(issue, draft);
    });

    const linkBtn = q('[data-role="link"]');
    linkBtn.addEventListener('click', async () => {
      const ok = await ctx.copyLink(issue.id);
      linkBtn.innerHTML = iconMarkup(ok ? 'check' : 'link');
      linkBtn.title = ok ? 'Link copied' : 'Could not copy the link';
      setTimeout(() => {
        linkBtn.innerHTML = iconMarkup('link');
        linkBtn.title = 'Copy link to this issue';
      }, COPIED_FEEDBACK_MS);
    });

    // Delete asks for a second click (no browser dialog).
    const deleteBtn = q('[data-role="delete"]');
    let confirmTimer = null;
    const resetDelete = () => {
      clearTimeout(confirmTimer);
      deleteBtn.classList.remove('is-confirming');
      deleteBtn.title = 'Delete issue';
      deleteBtn.setAttribute('aria-label', 'Delete issue');
    };
    deleteBtn.addEventListener('click', () => {
      if (deleteBtn.classList.contains('is-confirming')) {
        resetDelete();
        ctx.remove(issue);
        return;
      }
      deleteBtn.classList.add('is-confirming');
      deleteBtn.title = 'Click again to delete this issue';
      deleteBtn.setAttribute('aria-label', 'Click again to delete this issue');
      confirmTimer = setTimeout(resetDelete, DELETE_CONFIRM_MS);
    });
    deleteBtn.addEventListener('blur', resetDelete);
  }

  // ---- Sections --------------------------------------------------------------
  const sectionHead = (title, count, action) => `
    <div class="v2-issue-section-head">
      <span class="v2-issue-section-title">${title}</span>
      <span class="ds-badge ds-badge-neutral tabular-nums">${count}</span>
      ${action ? toolButton(action.role, 'plus', action.label).replace('v2-issue-tool"', 'v2-issue-tool ml-auto"') : ''}
    </div>`;
  const activateOnKey = (section) =>
    section.addEventListener('keydown', (e) => {
      if ((e.key === 'Enter' || e.key === ' ') && e.target.matches('[role="button"]')) {
        e.preventDefault();
        e.target.click();
      }
    });

  // Viewpoints: saved camera views of this issue.
  const viewpoints = q('[data-section="viewpoints"]');
  function renderViewpoints() {
    const list = issue.viewpoints;
    viewpoints.innerHTML = `
      ${sectionHead('Viewpoints', list.length, { role: 'vp-add', label: 'Save the current view as a viewpoint' })}
      ${
        list.length
          ? `<div class="v2-issue-list">${list
              .map(
                (vp, i) => `
          <div class="v2-issue-item" role="button" tabindex="0" data-vp="${i}" title="Go to this viewpoint">
            ${iconMarkup('camera', { className: 'ds-text-secondary' })}
            <span class="v2-issue-item-name">${esc(vp.name)}</span>
            <button type="button" class="ds-icon-btn-s v2-issue-item-delete" data-vp-delete="${i}" aria-label="Delete ${esc(vp.name)}" title="Delete viewpoint">${iconMarkup('trash')}</button>
          </div>`
              )
              .join('')}</div>`
          : `<button type="button" class="v2-issue-empty" data-role="vp-add">${iconMarkup('camera')}<span>Save current view</span></button>`
      }`;
  }
  viewpoints.addEventListener('click', (e) => {
    if (e.target.closest('[data-role="vp-add"]')) {
      issue.viewpointCount = (issue.viewpointCount ?? issue.viewpoints.length) + 1;
      issue.viewpoints.push({ name: `Viewpoint ${issue.viewpointCount}`, ...ctx.captureView() });
      renderViewpoints();
      ctx.viewpointsChanged(issue);
      return;
    }
    const remove = e.target.closest('[data-vp-delete]');
    if (remove) {
      issue.viewpoints.splice(Number(remove.dataset.vpDelete), 1);
      renderViewpoints();
      ctx.viewpointsChanged(issue);
      return;
    }
    const row = e.target.closest('[data-vp]');
    if (row) ctx.goToView(issue.viewpoints[Number(row.dataset.vp)]);
  });
  activateOnKey(viewpoints);

  // Comments: list, then "Write a comment…" + Send.
  const comments = q('[data-section="comments"]');
  function renderComments(focus = false) {
    comments.innerHTML = `
      ${sectionHead('Comments', issue.comments.length)}
      ${issue.comments
        .map(
          (c) => `
        <div class="v2-issue-comment">
          <div class="v2-issue-comment-head"><span class="v2-issue-comment-author">${esc(c.author)}</span><span class="tabular-nums">${esc(c.date)}</span></div>
          <p>${esc(c.text)}</p>
        </div>`
        )
        .join('')}
      <div class="v2-issue-comment-form">
        <input type="text" data-role="comment-input" class="ds-input-s min-w-0 flex-1" placeholder="Write a comment…" aria-label="Write a comment" />
        <button type="button" data-role="comment-send" class="ds-btn-s ds-btn-s-primary" disabled>Send</button>
      </div>`;
    if (focus) comments.querySelector('[data-role="comment-input"]').focus();
  }
  const sendComment = () => {
    const input = comments.querySelector('[data-role="comment-input"]');
    const text = input.value.trim();
    if (!text) return;
    const now = new Date(); // local date and time (toISOString would be UTC)
    const day = now.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
    const time = now.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });
    issue.comments.push({ author: ctx.commentAuthor, date: `${day} · ${time}`, text });
    renderComments(true);
  };
  comments.addEventListener('input', (e) => {
    if (e.target.matches('[data-role="comment-input"]')) {
      comments.querySelector('[data-role="comment-send"]').disabled = !e.target.value.trim();
    }
  });
  comments.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && e.target.matches('[data-role="comment-input"]')) sendComment();
  });
  comments.addEventListener('click', (e) => {
    if (e.target.closest('[data-role="comment-send"]')) sendComment();
  });

  // Links: the linked model element and items in other modules.
  const links = q('[data-section="links"]');
  let hintTimer = null;
  function linkCard(link, i) {
    const remove = `<button type="button" class="ds-icon-btn-s v2-issue-link-remove" data-link-remove="${i}" aria-label="Remove link" title="Remove link">${iconMarkup('close')}</button>`;
    if (link.elementId) {
      const el = ctx.element(link.elementId);
      return `
        <div class="v2-issue-link is-element" role="button" tabindex="0" data-link="${i}" title="Select this element in the model">
          <div class="v2-issue-link-source">${iconMarkup('model')}<span>Model element</span></div>
          <div class="v2-issue-link-title">${esc(el?.ifcClass || 'Element')} · ${esc(el?.name || link.elementId)}</div>
          ${el?.storey ? `<div class="v2-issue-link-text">${esc(el.storey)}</div>` : ''}
          ${remove}
        </div>`;
    }
    return `
      <div class="v2-issue-link">
        <div class="v2-issue-link-source">${iconMarkup('link')}<span>${esc(link.source)}</span></div>
        <div class="v2-issue-link-title"><span class="tabular-nums">${esc(link.ref)}</span> ${esc(link.title)}</div>
        <div class="v2-issue-link-text">${esc(link.text)}</div>
        ${remove}
      </div>`;
  }
  function renderLinks() {
    links.innerHTML = `
      ${sectionHead('Links', issue.links.length, { role: 'link-add', label: 'Link the element selected in the model' })}
      <p class="v2-issue-hint" data-role="link-hint" hidden></p>
      ${issue.links.map(linkCard).join('')}`;
  }
  function showLinkHint(text) {
    const hint = links.querySelector('[data-role="link-hint"]');
    hint.textContent = text;
    hint.hidden = false;
    clearTimeout(hintTimer);
    hintTimer = setTimeout(() => (hint.hidden = true), LINK_HINT_MS);
  }
  links.addEventListener('click', (e) => {
    if (e.target.closest('[data-role="link-add"]')) {
      const elementId = ctx.selectedElementId();
      if (!elementId) return showLinkHint('Select an element in the model first, then add it here.');
      if (issue.links.some((link) => link.elementId === elementId)) return showLinkHint('That element is already linked.');
      issue.links.unshift({ elementId });
      renderLinks();
      return;
    }
    const remove = e.target.closest('[data-link-remove]');
    if (remove) {
      issue.links.splice(Number(remove.dataset.linkRemove), 1);
      renderLinks();
      return;
    }
    const card = e.target.closest('[data-link]');
    if (card) ctx.selectElement(issue.links[Number(card.dataset.link)].elementId);
  });
  activateOnKey(links);

  renderViewpoints();
  renderComments();
  renderLinks();
  syncSave();
  // New issue: the title starts as the issue number; the cursor goes after it.
  if (isNew) {
    titleInput.focus();
    titleInput.setSelectionRange(titleInput.value.length, titleInput.value.length);
  }
}
