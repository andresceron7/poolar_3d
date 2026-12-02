/**
 * Project users with their roles — a mock of the user database.
 *
 * The prototype has no backend: fetchUsers() stands in for an API call
 * (GET /api/projects/:projectId/users) and answers after a short delay, so
 * the person pickers show a loading state as they would in production.
 * All people are fictional.
 */

/** @typedef {{ id: string, name: string, role: string, company: string }} ProjectUser */

/** @type {ProjectUser[]} */
const USERS_TABLE = [
  { id: 'u01', name: 'Anna Becker', role: 'BIM Manager', company: 'Poolarserver GmbH' },
  { id: 'u02', name: 'Jonas Weber', role: 'Project Manager', company: 'Poolarserver GmbH' },
  { id: 'u03', name: 'Lena Hoffmann', role: 'Architect', company: 'Architekt GmbH' },
  { id: 'u04', name: 'Felix Wagner', role: 'Architect', company: 'Architekt GmbH' },
  { id: 'u05', name: 'Miriam Schulz', role: 'Structural Engineer', company: 'Tragwerksplaner GmbH' },
  { id: 'u06', name: 'Tobias Klein', role: 'Structural Engineer', company: 'Tragwerksplaner GmbH' },
  { id: 'u07', name: 'Sara Neumann', role: 'HVAC Engineer', company: 'HKLS Planungsbüro GmbH' },
  { id: 'u08', name: 'David Braun', role: 'Plumbing Engineer', company: 'HKLS Planungsbüro GmbH' },
  { id: 'u09', name: 'Clara Richter', role: 'Electrical Engineer', company: 'Elektroplanung GmbH' },
  { id: 'u10', name: 'Paul Zimmermann', role: 'Site Manager', company: 'Bau AG' },
  { id: 'u11', name: 'Nina Krüger', role: 'Fire Protection Consultant', company: 'Brandschutz GmbH' },
];

/**
 * The signed-in demo account (top right › Profile): the reporter of the
 * issues it creates. Not a project user, so the person pickers do not list it.
 * @type {ProjectUser}
 */
export const CURRENT_USER = { id: 'me', name: 'intern-selfservice-demo', role: 'Admin', company: 'Poolarserver GmbH' };

const MOCK_LATENCY_MS = 400;

/** Mock API call: resolves with a copy of the project users. */
export function fetchUsers() {
  return new Promise((resolve) => {
    setTimeout(() => resolve(USERS_TABLE.map((u) => ({ ...u }))), MOCK_LATENCY_MS);
  });
}

/** Synchronous lookup for display (an issue shows its assignee / reporter name). */
export function userById(id) {
  if (id === CURRENT_USER.id) return CURRENT_USER;
  return USERS_TABLE.find((u) => u.id === id) || null;
}

/** Initials for the avatar in person lists ("Anna Becker" → "AB"). */
export function initials(name) {
  return name
    .split(/\s+/)
    .map((part) => part[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();
}
