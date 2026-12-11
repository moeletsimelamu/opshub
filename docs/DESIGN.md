# OpsHub Design System

Every visual and interaction decision in the Angular app traces back to this document. If the app
and this document disagree, one of them is wrong and must be fixed. The brand itself (the mark,
its meaning, clear space and misuse) is in [BRAND.md](BRAND.md).

## 1. Product and audience

OpsHub is the internal service desk of Marula Logistics, a fictional freight and warehousing
company. It is a work tool used all day by some people and occasionally by everyone else.

| User | How often | What they need from the interface |
|---|---|---|
| **Requester** (warehouse, finance, dispatch staff) | A few times a month | Report a problem in under a minute; see at a glance what is happening; know when they must reply. |
| **Support Agent** | All day | Scan a queue quickly; triage (assign, set priority); move tickets through the workflow; talk to the requester or leave internal notes; never lose track of what is theirs. |
| **Administrator** | Weekly | Everything an agent does, plus add, deactivate and re-role users. |

### Primary tasks (in order of frequency)

1. **Agent:** find what needs attention now (unassigned tickets, my active tickets, critical ones).
2. **Agent:** open a ticket, understand it, act (assign, reply, change status) without leaving the page.
3. **Requester:** see my tickets and whether anything is waiting for me.
4. **Requester:** report a new problem.
5. **Admin:** manage user accounts and categories.

## 2. Design principles

1. **Queue first.** The most important screen is a list people scan dozens of times a day. Tables, not
   cards; dense rows; the ticket reference, title, status and priority readable without hovering.
2. **Status is information, not decoration.** Status is always **text plus a shape glyph**, priority
   always **text plus bars**. Colour reinforces meaning but is never the only signal.
3. **One primary action per section.** Each section of a screen has at most one hi-vis (primary) button:
   the most likely next step. Everything else is secondary or a quiet text action. The ticket page has
   two sections, the dispatch bar and the reply box, so it has two.
4. **Show the rules.** Controls appear only when the API says they will work (`permissions` on each ticket).
   When something can't be done, the interface says why instead of hiding the reason.
5. **Honest states.** Loading placeholders match the shape of the content; empty states explain what
   would appear and what to do; errors say what happened and offer a way forward. No fake numbers.
6. **Calm by default, loud only for exceptions.** Neutral surfaces; strong colour is reserved for the
   one action that moves work forward, Critical priority, things waiting on the user, and errors.

## 3. Visual identity: Dispatch

The reference is a **dispatch yard at night**: tarmac, painted road markings, a hi-vis vest under
floodlights, the route board in the depot office. That gives:

- a **tarmac rail** (`#0E141B`) that holds the navigation, the same dark in both themes, so the app
  keeps one recognisable frame;
- **hi-vis lime** (`#C8F031`) as the single signal colour, used for the primary action, the active
  place in the navigation and focus on dark surfaces. It is never text on a light surface (1.3:1);
- cool, neutral working surfaces so the data, not the chrome, carries the colour;
- a **route language** taken from the mark: roads, junctions and a route from a depot to the hub. It
  appears in the sign-in panel, the empty states and the timeline, always as decoration;
- **Archivo**, a grotesque with the plain, slightly industrial shapes of signage, and **IBM Plex Mono**
  for ticket references, like codes printed on a waybill.

What we deliberately avoid: gradients, glassmorphism, stock photos, emoji, purple, big rounded metric
cards with drop shadows, parcel-company arrows, shields or stripes, and any real company's look.

## 4. Tokens

All values live as CSS custom properties in `src/OpsHub.Web/src/styles/tokens.css`. Components use
tokens only, never raw values. Each colour is declared once as `light-dark(light, dark)`: the app
follows the system setting until someone picks a theme with the **Dark theme** switch in the rail,
which is remembered on that device.

Every ratio below was measured with the WCAG relative-luminance formula, not estimated. Text needs
4.5:1, borders and meaningful graphics 3:1.

### Colour

| Token | Light | Dark | Use |
|---|---|---|---|
| `--color-bg` | `#F2F4F7` | `#0A0F15` | Canvas |
| `--color-surface` | `#FFFFFF` | `#111922` | Tables, panels, inputs, dialogs |
| `--color-surface-sunken` | `#E8ECF1` | `#0D141B` | Table header, lane strip, form footers |
| `--color-border` | `#D3DAE3` | `#243040` | Rules and dividers (decoration) |
| `--color-border-strong` | `#758296` | `#5E6D82` | Input borders: 3.9:1 / 3.4:1 |
| `--color-text` | `#101720` | `#E8EDF3` | Primary text: 18.0:1 / 15.0:1 |
| `--color-text-muted` | `#44505F` | `#A6B2C2` | Secondary text: 8.2:1 / 8.2:1 |
| `--color-text-subtle` | `#566272` | `#8E9BAE` | Timestamps, hints: 6.2:1 / 6.3:1 |
| `--color-link` | `#3F6212` | `#C8F031` | Links: 7.1:1 / 13.5:1 |
| `--color-focus` | `#0E141B` | `#C8F031` | Focus ring: 16.8:1 / 13.5:1 |
| `--color-danger` | `#B42318` | `#FF8A80` | Errors, Critical: 6.6:1 / 7.8:1 |
| `--color-warning` | `#8A5300` | `#F2C26B` | "Needs your reply", internal notes |
| `--color-success` | `#166534` | `#8AD9A2` | Resolved, success |

**The rail** is the same in both themes:

| Token | Value | Use |
|---|---|---|
| `--color-rail` | `#0E141B` | Navigation rail, mobile top bar, dispatch bar, toasts |
| `--color-rail-raised` | `#1F2B38` | Active and hovered navigation item |
| `--color-rail-text` | `#D5DCE5` | Text on the rail: 13.4:1 |
| `--color-rail-muted` | `#9AA7B8` | Secondary text on the rail: 7.6:1 |
| `--color-hivis` | `#C8F031` | The signal colour: 14.1:1 on the rail |

**The primary action** is a hi-vis button with ink text (`#0E141B`, 14.1:1) and an ink border, so its
edge is visible on white, where lime alone is 1.3:1. Danger buttons are `#B42318` with white text (6.6:1).

**Status tags** are pills, text colour on a tinted background, with a glyph for the shape:

| Status | Glyph | Light (text / background) | Dark |
|---|---|---|---|
| Open | hollow circle | 8.8:1 | 9.6:1 |
| In progress | half circle | 7.3:1 | 7.9:1 |
| Waiting for info | pause | 5.8:1 | 8.9:1 |
| Resolved | check | 6.2:1 | 8.5:1 |
| Closed | filled circle | 6.4:1 | 7.5:1 |

**Priority** is a four-bar meter plus the word. Only High (`#9A4A00` / `#F5A25A`, 6.3:1 / 8.6:1) and
Critical (`#B42318` / `#FF8A80`) are coloured; Low and Medium use muted text. The number of filled bars
carries the level for colour-blind readers. Critical tickets that are still active (not Resolved or
Closed) also get a 3px edge on their queue row or phone card in the Critical colour (6.6:1 / 7.8:1
against the row).

**Internal notes** have a warm tint (`#FDF3E1` / `#2A2110`; text on it 16.4:1 / 13.5:1) and a 6px
diagonal hazard stripe on their left edge (`#8A5300` / `#F2C26B`, 5.8:1 / 9.6:1 on the tint). The
stripe is decoration: the lock icon and the words "Internal note: not visible to the requester" say it.

**Charts** use one hue, `--chart-bar` (`#3556B8` / `#7C9CFF`: 6.6:1 / 6.8:1 on the surface, 5.5:1 /
5.8:1 on the track). Every bar has its value printed beside it and a text label.

### Typography

- **Archivo** (variable, self-hosted through `@fontsource-variable/archivo`) for everything;
  **IBM Plex Mono** (`@fontsource/ibm-plex-mono`) for ticket references. No third-party font requests.
- Tabular numerals (`font-variant-numeric: tabular-nums`) in tables, counts and figures.
- Headings use weight 650 and slightly tight tracking (`-0.015em`); sentence case everywhere, no
  uppercase labels.

| Token | Size / line height | Use |
|---|---|---|
| `--text-xs` | 12px / 16px | Tags, table meta |
| `--text-sm` | 13px / 18px | Table cells, labels, buttons |
| `--text-md` | 15px / 24px | Body text, section titles, form inputs |
| `--text-lg` | 18px / 26px | Dialog titles |
| `--text-xl` | 24px / 32px | Page titles |
| `--text-display` | 36px / 40px | Dashboard figures only: the one display size |

Weights: 400 regular, 500 medium, 600 semibold, 650 headings, 700 bold (figures, wordmark). Long-form
text (descriptions, comments) is capped at **72 characters** per line.

### Spacing, shape, elevation, motion

- Spacing scale (4px base): `--space-1` 4, `--space-2` 8, `--space-3` 12, `--space-4` 16, `--space-5` 24,
  `--space-6` 32, `--space-7` 48.
- Radius: `--radius-md` 8px for controls, `--radius-lg` 10px for surfaces, `--radius-pill` for status
  tags; `--radius-sm` 4px for small marks (meter bars, skeleton lines).
- Borders do the separating. **Shadows only for things that float**: dialogs, menus and toasts
  (`--shadow-overlay`). Dialogs and the mobile menu dim the page with `--color-scrim`.
- Motion: 150–200ms, ease-out, and only to confirm an action or a change of state (a dialog opening,
  a toast arriving, a bar growing). Nothing moves on its own. `prefers-reduced-motion` turns it off.

## 5. Components

| Component | Purpose and rules |
|---|---|
| **Button** | `primary` (hi-vis, one per section), `secondary` (bordered), `ghost` (text), `danger`. Height 36px, 44px on phones. Shows a spinner and keeps its width while busy. |
| **Status tag** | Pill: text + shape glyph on a tint; never clickable. |
| **Priority meter** | 4 bars + label; bars only, with an accessible label, in dense layouts. |
| **Field** | Label above input, optional hint, error below with icon; wires `aria-describedby` and `aria-invalid`. Errors appear after the first submit or when a field is left. |
| **Data table** | Sticky header in sentence case; whole row is a link (keyboard focusable, and the focused row is shaded); sortable headers are buttons with `aria-sort`. On phones rows become stacked cards. No horizontal scrolling. |
| **Lanes** | The queue's views as one segmented strip, separated by dashed lane markings (decoration, hidden beside the current lane); the current lane is a raised white segment with `aria-current="page"`. |
| **Toolbar** | Search and filters in one strip, joined to the table below it from 640px up. |
| **Dispatch bar** | The ticket's "Next step": a tarmac bar with the allowed status changes as verbs. The recommended step is the hi-vis button. |
| **Pagination** | "Showing 21–40 of 87", previous/next, page size. Full-width 44px buttons on phones. |
| **Empty state** | One sentence of what would be here, one of what to do, optional action, above a small tarmac tile drawn in the route language: a route that reached the hub (nothing waiting), a magnifier over a junction (nothing matches), a road that stops (page not found). The picture is decoration. |
| **Banner** | Inline messages inside a page: error, warning (conflict), info. |
| **Toast** | Brief confirmation after an action, on the rail colour in both themes, with a hi-vis tick for success. Polite `aria-live`; auto-dismiss; not used for errors that need action. |
| **Dialog** | Angular CDK dialog with a border and the overlay shadow: focus trapped, Esc closes, focus returns to the trigger. Used for status notes and admin forms. |
| **Avatar** | Initials on a neutral circle, the same for everyone; the role is said in words beside the name. Decoration (`aria-hidden`). |
| **Skeleton** | Blocks in the shape of the content that pulse in opacity while loading; announced as "Loading…" to screen readers. |
| **Icon** | Only where it speeds recognition: search, add, close, chevrons, lock (internal note), alert, moon (theme). 16px, `currentColor`, `aria-hidden` unless standalone. |

## 6. Screens and information hierarchy

### Shell and navigation

A 248px tarmac rail on the left holds the lockup, the hi-vis **New ticket** button, the navigation and,
at the bottom, the signed-in person (a link to *Your account*), the **Dark theme** switch and *Sign out*.
The current page is marked with `aria-current="page"`, a raised background, semibold text and a 3px
hi-vis bar. Below 960px the rail becomes a 56px dark top bar with a menu button that opens it as a
drawer; the page behind is dimmed and made inert, and focus returns to the menu button on close.

| Role | Navigation | Landing page |
|---|---|---|
| Requester | My tickets | My tickets |
| Support Agent | Dashboard · Queue | Dashboard |
| Administrator | Dashboard · Queue · Users · Categories | Dashboard |

Filters, search, sort and page live in the **URL**, so views can be bookmarked and the back button works.

### Dashboard (staff)
Answers "what needs attention, and is the desk keeping up?" from live data only.

1. Header: title, a greeting with the person's first name and "Live figures as of 14:05", *Refresh*.
2. **Key figures**: one panel split by thin rules, not separate cards. Open tickets · Needs triage ·
   Waiting for requester · Critical open · Average resolution (30 days), each at the display size. A
   figure links to the queue only where the queue can show exactly that set. *Critical open* gets a
   danger edge, and its number turns red, only while it is above zero; its note says it in words.
3. **Tickets by status** and **Open tickets by priority**, side by side: horizontal bar lists. A label
   (status tag / priority meter), a thin bar and the count; one series each, so one hue and no legend.
   Bars are scaled to the largest value in that list; zero rows stay visible.
4. **Agent workload**: a table (agent, active tickets with an inline bar, of which High/Critical,
   resolved in 30 days), busiest first.
5. **Recently updated**: the six latest tickets, linking to them.

**Not enough data:** the average resolution time is withheld until at least 3 tickets were resolved in
30 days. The figure says so ("Not enough data yet: needs 3 resolved tickets, 1 so far") instead of
showing a number that looks like a trend. The median is shown beside the average because one slow
ticket skews a mean.

### Sign in, forgot and reset password
A split layout: on the left a tarmac panel with the lockup, a route map of depots (decoration) and the
line "IT and facilities support for every depot, warehouse and office."; on the right the form. Below
960px the panel shrinks to a header bar. Errors appear as one banner above the form (the API
deliberately doesn't say which field was wrong). The footnote "Portfolio demo with fictional data" stays
on the sign-in page. *Reset your password* always shows one neutral confirmation, never whether an
address is known; an expired or used link is explained in plain words with a link to ask for a new one.

### Ticket list (Queue / My tickets)
1. Page title and count.
2. **Lanes** (agents): *Needs triage* · *Assigned to me* · *All active* · *All*. Requesters: *Active* · *All*.
3. Toolbar: search (title, description or `OPS-…`), status, priority and category filters, "Clear filters".
4. Table: Reference (mono) · Title (+ category under it) · Status · Priority · Assignee (agents) /
   Updated. Active Critical tickets carry a red edge. Default sort: recently updated.
5. Pagination.

Requesters see a **"Needs your reply"** pill on tickets that are *Waiting for information*, and a
confirmation prompt on resolved ones: the things they must act on.

### Ticket detail
Two columns on wide screens:
- **Main (left):** reference and title, then the **dispatch bar** ("Next step", or "Your next step" for
  the requester) with the allowed status changes as verbs (*Start work*, *Ask requester for info*,
  *Resolve*, *Close*, *Reopen*, *Confirm fixed and close*). Then the description, a **timeline** that
  merges comments, status changes (ring markers) and assignment changes (filled dots) along one line,
  starting with the ticket being reported, and the reply box. Staff also get **Send and resolve**.

  *Change from user testing:* the first version was an unlabelled row of buttons. A tester scrolled
  to the reply box and couldn't find *Resolve*, so the bar was labelled and given its own background, and
  *Send and resolve* was added where agents finish their work.
- **Side panel (right, 300px):** properties as a definition list (status, priority, category, requester,
  assignee, created, updated, resolved) and, for staff, the assignment picker with each agent's workload.

The staff composer has a two-option switch: *Reply to requester* / *Internal note*. The chosen option
has an ink outline; while writing an internal note the box takes the note's warm tint, so it is clear
before sending who will see it.

On a 409 conflict the page shows a warning banner: "This ticket was changed by someone else", with a
*Reload* button. Nothing is silently overwritten.

### New / edit ticket
Single column, max 640px: title, category, priority (with a hint per level), description (with a
character count near the limit). The actions sit in a sunken footer: *Cancel* and *Submit ticket* /
*Save changes*. Leaving with unsaved changes asks first.

### Your account
Profile (name, email, role; read-only, changed by an administrator) and *Change password*: current
password, new password, repeat. A mismatch is reported on the repeat field. The page explains that
other devices are signed out.

### Users (admin)
Toolbar with search, role and status filters joined to the table: avatar, name and email · role ·
status · added · *Edit*. *Add user* opens a dialog; *Edit* opens the same dialog (display name, role,
active). The dialog explains the effects of deactivation.

### Categories (admin)
Same table style: name · status · number of tickets · *Edit*. *Add category* and *Edit* open a dialog.
There is no delete: deactivating hides a category from the ticket forms while tickets filed under it
keep it, which the page and the dialog both say.

## 7. Responsive behaviour

| Width | Layout |
|---|---|
| ≥ 1100px | Rail 248px; content up to 1200px; ticket detail = main + 300px side panel. |
| 960–1099px | Rail 248px; side panel 280px; the queue drops its requester column. |
| 640–959px | The rail becomes a top bar with a drawer; sign-in panel becomes a header bar; ticket detail becomes one column with properties above the timeline. |
| < 640px | Table rows become stacked cards; toolbar and table separate; buttons and inputs 44px high; 16px side gutters. |

Nothing scrolls sideways at any width down to 320px, and the layout holds at 200% zoom.

## 8. Accessibility checklist

- WCAG 2.2 AA contrast for text and essential UI in both themes (values above are measured).
- Visible focus ring on every interactive element: 2px `--color-focus`, 2px offset; hi-vis on the rail
  and the dispatch bar.
- "Skip to content" link; landmarks (`header`, `nav`, `main`); one `h1` per page.
- Every form control has a label; errors are linked with `aria-describedby`.
- Status changes and saves are announced through a polite live region (toasts).
- Tables use real `<table>` markup with `scope` on headers; sortable headers expose `aria-sort`.
- Full keyboard use: rows are links; dialogs trap focus; the open drawer makes the page behind it
  inert; both close with Esc and return focus to what opened them.
- Touch targets at least 24px, and 44px for buttons and inputs on phones.
- `prefers-reduced-motion` disables transitions.
- `scripts/a11y-check.mjs` runs axe-core over every screen in CI; `A11Y_COLOR_SCHEME=dark` runs the
  same check against the dark theme. The manual NVDA test is in
  [SCREEN-READER-TEST.md](SCREEN-READER-TEST.md).
