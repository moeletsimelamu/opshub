import { bootstrapApplication } from '@angular/platform-browser';
import { appConfig } from './app/app.config';
import { App } from './app/app';
import { applyStoredTheme } from './app/core/theme';

// Before the first render, so a stored light/dark choice never flashes the other theme.
applyStoredTheme();

bootstrapApplication(App, appConfig)
  .catch((err) => console.error(err));
