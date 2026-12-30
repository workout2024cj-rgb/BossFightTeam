// Volume and screen shake, remembered in this browser when it allows that.

import { CONFIG } from './config.js';

const KEY = 'boss-fight-settings';

export function loadSettings() {
  const settings = { ...CONFIG.settings };
  if (globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches) settings.shake = 2;
  try {
    const saved = JSON.parse(localStorage.getItem(KEY));
    for (const name of Object.keys(settings)) {
      if (Number.isInteger(saved?.[name]) && saved[name] >= 0 && saved[name] <= 10) settings[name] = saved[name];
    }
  } catch { /* storage is blocked: use the defaults */ }
  return settings;
}

export function saveSettings(settings) {
  try {
    localStorage.setItem(KEY, JSON.stringify(settings));
  } catch { /* they just won't be remembered */ }
}
