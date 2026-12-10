import { Injectable, signal } from '@angular/core';

/*
 * Light or dark theme. By default the app follows the system setting with no script at all
 * (tokens.css: `color-scheme: light dark` plus light-dark() colours). Choosing a theme with
 * the toggle stores it and sets data-theme on <html>, which pins color-scheme.
 *
 * applyStoredTheme() runs in main.ts before Angular starts, so a stored choice is in place
 * before the first screen renders, without an inline script (the CSP forbids those).
 */

export type Theme = 'light' | 'dark';

const STORAGE_KEY = 'opshub-theme';

/** Reads the stored choice; storage can be unavailable or blocked, which means "no choice". */
export function storedTheme(storage: Pick<Storage, 'getItem'> | undefined = globalThis.localStorage): Theme | null {
  try {
    const value = storage?.getItem(STORAGE_KEY);
    return value === 'light' || value === 'dark' ? value : null;
  } catch {
    return null;
  }
}

/** Puts a stored choice on <html> before bootstrap. Does nothing when there is none. */
export function applyStoredTheme(root: HTMLElement = document.documentElement): void {
  const theme = storedTheme();
  if (theme) root.dataset['theme'] = theme;
}

@Injectable({ providedIn: 'root' })
export class ThemeService {
  private readonly root = document.documentElement;
  private readonly systemDark = globalThis.matchMedia?.('(prefers-color-scheme: dark)');

  /** The theme on screen now: the stored choice, otherwise the system's. */
  readonly theme = signal<Theme>(this.current());

  constructor() {
    // While no choice is stored, follow the system if it changes (e.g. at sunset).
    this.systemDark?.addEventListener?.('change', () => {
      if (!this.root.dataset['theme']) this.theme.set(this.current());
    });
  }

  toggle(): void {
    this.set(this.theme() === 'dark' ? 'light' : 'dark');
  }

  set(theme: Theme): void {
    this.root.dataset['theme'] = theme;
    this.theme.set(theme);
    try {
      globalThis.localStorage?.setItem(STORAGE_KEY, theme);
    } catch {
      // Storage blocked (private mode, policy): the choice lasts for this visit only.
    }
  }

  private current(): Theme {
    const chosen = this.root.dataset['theme'];
    if (chosen === 'light' || chosen === 'dark') return chosen;
    return this.systemDark?.matches ? 'dark' : 'light';
  }
}
