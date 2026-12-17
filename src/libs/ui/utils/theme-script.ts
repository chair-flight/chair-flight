import {
  LOCAL_STORAGE_USER_DATA_KEY,
  LOCAL_STORAGE_USER_DATA_VERSION,
} from "../../schemas/user/local-storage-user-data";
import { GLOBAL_EVENTS } from "./global-events";

export const THEME_SCRIPT = `
  (() => {
    const root = document.documentElement;
    const systemTheme = matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
    root.dataset.theme = systemTheme;
    try {
      const stored = JSON.parse(localStorage.getItem('${LOCAL_STORAGE_USER_DATA_KEY}') ?? 'null');
      if (stored?.theme === 'light' || stored?.theme === 'dark') root.dataset.theme = stored.theme;
    } catch {}

    window.addEventListener('${GLOBAL_EVENTS.themeToggle}', () => {
      const nextTheme = root.dataset.theme === 'dark' ? 'light' : 'dark';
      const style = document.createElement('style');
      style.textContent = '*,*::before,*::after{transition:none!important}';
      document.head.appendChild(style);
      root.dataset.theme = nextTheme;
      getComputedStyle(root).color;
      requestAnimationFrame(() => style.remove());
      try {
        const stored = JSON.parse(localStorage.getItem('${LOCAL_STORAGE_USER_DATA_KEY}') ?? 'null');
        const next = { version: ${LOCAL_STORAGE_USER_DATA_VERSION}, tests: [], ...stored, theme: nextTheme };
        localStorage.setItem('${LOCAL_STORAGE_USER_DATA_KEY}', JSON.stringify(next));
      } catch {}
    });
  })();
`;
