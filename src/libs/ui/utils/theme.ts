import { GLOBAL_EVENTS } from "./global-events";

const THEME_KEY = "chair-flight-theme";

export const THEME_SCRIPT = `
  (() => {
    const root = document.documentElement;
    const systemTheme = matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
    root.dataset.theme = systemTheme;
    try {
      const stored = localStorage.getItem('${THEME_KEY}');
      if (stored === 'light' || stored === 'dark') root.dataset.theme = stored;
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
        localStorage.setItem('${THEME_KEY}', nextTheme);
      } catch {}
    });
  })();
`;
