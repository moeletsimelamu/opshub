import { ChangeDetectionStrategy, Component, input } from '@angular/core';

/**
 * The OpsHub mark (docs/BRAND.md): one dispatch route, from a depot (filled node) along a
 * road to the hub (ring). On light surfaces it sits on a tarmac tile; on the dark rail the
 * route is drawn alone. Decorative: the wordmark next to it carries the name.
 */
@Component({
  selector: 'app-brand-mark',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { 'aria-hidden': 'true', style: 'display: inline-flex; flex: none;' },
  template: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32" [attr.width]="size()" [attr.height]="size()">
    @if (tile()) {
      <rect width="32" height="32" rx="7" fill="var(--color-rail)" />
    }
    <circle cx="10" cy="22" r="4.5" fill="var(--color-hivis)" />
    <path d="M10 22v-5.5a6.5 6.5 0 0 1 6.5-6.5h1" fill="none" stroke="var(--color-hivis)" stroke-width="3.5" stroke-linecap="round" />
    <circle cx="22" cy="10" r="4" fill="none" stroke="var(--color-hivis)" stroke-width="3" />
  </svg>`,
})
export class BrandMark {
  readonly size = input(28);
  /** Draw the tarmac tile behind the route (for light surfaces). */
  readonly tile = input(false);
}
