import { TestBed } from '@angular/core/testing';

import { ThemeService, applyStoredTheme, storedTheme } from './theme';

/** Light/dark choice: stored when chosen, otherwise the system's; blocked storage never breaks it. */
describe('theme', () => {
  const root = document.documentElement;

  afterEach(() => {
    delete root.dataset['theme'];
    localStorage.clear();
    vi.restoreAllMocks();
  });

  it('reads a stored choice and ignores anything else', () => {
    expect(storedTheme({ getItem: () => 'dark' })).toBe('dark');
    expect(storedTheme({ getItem: () => 'purple' })).toBeNull();
    expect(storedTheme({ getItem: () => null })).toBeNull();
  });

  it('treats blocked storage as no choice', () => {
    const blocked = {
      getItem: () => {
        throw new DOMException('denied', 'SecurityError');
      },
    };
    expect(storedTheme(blocked)).toBeNull();
  });

  it('applies a stored choice before bootstrap, and leaves the page alone without one', () => {
    applyStoredTheme(root);
    expect(root.dataset['theme']).toBeUndefined();

    localStorage.setItem('opshub-theme', 'dark');
    applyStoredTheme(root);
    expect(root.dataset['theme']).toBe('dark');
  });

  it('toggles, pins the theme on <html> and remembers it', () => {
    const theme = TestBed.inject(ThemeService);
    expect(theme.theme()).toBe('light'); // no choice stored, and the test system isn't dark

    theme.toggle();

    expect(theme.theme()).toBe('dark');
    expect(root.dataset['theme']).toBe('dark');
    expect(localStorage.getItem('opshub-theme')).toBe('dark');
  });

  it('still switches for this visit when storage refuses to save', () => {
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new DOMException('full', 'QuotaExceededError');
    });
    const theme = TestBed.inject(ThemeService);

    theme.set('dark');

    expect(theme.theme()).toBe('dark');
    expect(root.dataset['theme']).toBe('dark');
  });
});
