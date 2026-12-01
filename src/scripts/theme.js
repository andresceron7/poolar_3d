/**
 * Light / dark theme (Settings › Appearance).
 *
 * The theme is <html data-theme="light|dark">; tokens.css defines the dark
 * values. The choice is remembered per browser. An inline script in
 * index.html applies a saved dark theme before the first paint (no flash).
 */
const STORAGE_KEY = 'poolar.theme';
export const THEMES = ['light', 'dark'];

export function getTheme() {
  return document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light';
}

export function setTheme(theme) {
  if (!THEMES.includes(theme)) return;
  document.documentElement.dataset.theme = theme;
  try {
    if (theme === 'light') localStorage.removeItem(STORAGE_KEY);
    else localStorage.setItem(STORAGE_KEY, theme);
  } catch {
    /* storage unavailable (private mode): the theme just won't persist */
  }
}
