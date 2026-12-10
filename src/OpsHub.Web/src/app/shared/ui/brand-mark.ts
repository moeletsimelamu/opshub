import { ChangeDetectionStrategy, Component, input } from '@angular/core';

/**
 * The OpsHub mark (docs/BRAND.md): one dispatch route, from a depot (filled node) along a
 * road to the hub (ring). On light surfaces it sits on a tarmac tile; on the dark rail the
 * route is drawn alone. Decorative: the wordmark next to it carries the name.
 */
@Component({
  selector: 'app-brand-mark',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { 'aria-hidden': 'true' },
  template: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32" [attr.width]="size()" [attr.height]="size()">
    @if (tile()) {
      <rect class="tile" width="32" height="32" rx="7" />
    }
    <circle class="fill" cx="10" cy="22" r="4.5" />
    <path class="line" d="M10 22v-5.5a6.5 6.5 0 0 1 6.5-6.5h1" stroke-width="3.5" stroke-linecap="round" />
    <circle class="line" cx="22" cy="10" r="4" stroke-width="3" />
  </svg>`,
  styles: `
    :host { display: inline-flex; flex: none; }
    .tile { fill: var(--color-rail); }
    .fill { fill: var(--color-hivis); }
    .line { fill: none; stroke: var(--color-hivis); }
  `,
})
export class BrandMark {
  readonly size = input(28);
  /** Draw the tarmac tile behind the route (for light surfaces). */
  readonly tile = input(false);
}
