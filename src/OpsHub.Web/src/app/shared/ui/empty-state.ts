import { ChangeDetectionStrategy, Component, input } from '@angular/core';

/** Which picture sits above the words. All three are decoration; the heading says it. */
export type EmptyStateArt = 'clear' | 'search' | 'lost' | 'none';

/**
 * What would be here, and what to do about it (DESIGN.md §5), with a small tarmac tile in
 * the mark's route language: a route that reached the hub ("clear": nothing waiting), a
 * magnifier over an empty junction ("search": nothing matches), a road that stops ("lost":
 * no such page). Put an optional action button inside the element.
 */
@Component({
  selector: 'app-empty-state',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (art() !== 'none') {
      <svg class="art" viewBox="0 0 168 104" width="168" height="104" aria-hidden="true" focusable="false">
        <rect class="tile" x="0.5" y="0.5" width="167" height="103" rx="10" />
        @switch (art()) {
          @case ('search') {
            <path class="road" d="M0 48h168M84 0v104M0 86h168M136 0v104M32 0v48" />
            <rect class="junction" x="79" y="43" width="10" height="10" rx="2" />
            <circle class="route" cx="84" cy="48" r="18" />
            <path class="route" d="M97 61l14 14" />
          }
          @case ('lost') {
            <path class="road" d="M0 84h168M60 0v84" />
            <path class="road dashed" d="M128 50h40" />
            <path class="route" d="M28 50h76" />
            <path class="barrier" d="M116 36v28" />
            <circle class="origin" cx="28" cy="50" r="6" />
          }
          @default {
            <path class="road" d="M0 72h168M92 0v104M60 32h108M140 72v32" />
            <path class="route" d="M28 72h64V32h31" />
            <circle class="origin" cx="28" cy="72" r="6" />
            <circle class="hub" cx="132" cy="32" r="8" />
          }
        }
      </svg>
    }
    <p class="title">{{ heading() }}</p>
    @if (description()) {
      <p class="description">{{ description() }}</p>
    }
    <div class="actions"><ng-content /></div>
  `,
  styles: `
    :host {
      display: grid;
      justify-items: center;
      gap: var(--space-2);
      padding: var(--space-7) var(--space-5);
      text-align: center;
    }
    .art {
      max-width: 100%;
      height: auto;
      margin-bottom: var(--space-3);
    }
    .tile { fill: var(--color-rail); stroke: var(--color-rail-line); }
    .road { fill: none; stroke: var(--color-rail-line); stroke-width: 3; stroke-linecap: round; }
    .dashed { stroke-dasharray: 6 6; }
    .junction { fill: var(--color-rail); stroke: var(--color-rail-muted); stroke-width: 2; }
    .route { fill: none; stroke: var(--color-hivis); stroke-width: 5; stroke-linecap: round; stroke-linejoin: round; }
    .origin { fill: var(--color-hivis); }
    .hub { fill: var(--color-rail); stroke: var(--color-hivis); stroke-width: 5; }
    .barrier { stroke: var(--color-rail-text); stroke-width: 5; stroke-linecap: round; }
    .title {
      font-size: var(--text-lg);
      font-weight: var(--weight-heading);
      letter-spacing: var(--tracking-heading);
    }
    .description {
      max-width: 48ch;
      color: var(--color-text-muted);
      font-size: var(--text-sm);
      line-height: var(--leading-sm);
    }
    .actions:empty {
      display: none;
    }
    .actions {
      margin-top: var(--space-2);
    }
  `,
})
export class EmptyState {
  readonly heading = input.required<string>();
  readonly description = input<string>();
  readonly art = input<EmptyStateArt>('clear');
}
