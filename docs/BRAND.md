# OpsHub brand: Dispatch

OpsHub is the service desk of Marula Logistics, a fictional freight and warehousing company. The
company, its people and every ticket are invented for this portfolio project. The brand is OpsHub's
own and copies no real company's name, logo or look.

How the brand becomes an interface (tokens, components, screens) is in [DESIGN.md](DESIGN.md).

## The idea

A service desk does what a dispatch office does: work comes in from depots, warehouses and offices,
someone routes it, and it travels until it reaches the place where it is resolved. The identity is
built from that yard at night: dark tarmac, painted road lines, and one hi-vis colour that you notice
first because it is the only bright thing there.

## The mark

<img src="../src/OpsHub.Web/public/brand/opshub-mark.svg" alt="The OpsHub mark" width="64">

One dispatch route on a tarmac tile:

- the **filled node** (bottom left) is a depot, where a problem is reported;
- the **road** turns once, as real routes do, and runs up to
- the **ring** (top right): the hub, where the work is resolved.

It reads as a route rather than a letter or an arrow, so it carries no parcel-company echoes. The
same language (roads, junctions, a route that reaches a ring) draws the sign-in panel, the empty
states and the social preview.

### Files

All in `src/OpsHub.Web/public/brand/` (SVG, so they stay sharp at any size):

| File | Use |
|---|---|
| `opshub-mark.svg` | Mark on its tarmac tile, for light surfaces; also `favicon.svg` |
| `opshub-mark-on-dark.svg` | The route alone, for dark surfaces such as the app's rail |
| `opshub-lockup.svg` | Mark, wordmark and descriptor, for light surfaces |
| `opshub-lockup-on-dark.svg` | The same on tarmac |
| `social-preview.svg` | 1280×640 card for link previews; exported to `docs/brand/social-preview.png` |

The app draws the mark inline (`app-brand-mark`) with the same geometry, coloured by tokens.

## Colour

| Name | Hex | Role |
|---|---|---|
| Tarmac | `#0E141B` | The mark's tile, the navigation rail, the brand's ground |
| Hi-vis | `#C8F031` | The route, the primary action, the current place. The one signal colour |
| Road line | `#2B3A4A` | Roads in illustrations, dividers on tarmac. Decoration only |
| Kerb | `#9AA7B8` | Junctions, secondary text on tarmac (7.6:1) |
| Floodlight | `#D5DCE5` | Text on tarmac (13.4:1) |
| Ink | `#101720` | The wordmark and text on light surfaces (18.0:1 on white) |

Measured with the WCAG formula: hi-vis on tarmac is **14.1:1**, white on tarmac 18.5:1, the tarmac
tile against white 18.5:1. Hi-vis on white is only **1.3:1**, which is why hi-vis is never text, a
thin line or an unbordered shape on a light surface. On light surfaces it appears only on a tarmac
tile or as a filled button with an ink border and ink text (14.1:1). The tile against the dark
theme's canvas is 1.04:1, so on dark surfaces the route is drawn alone (`-on-dark` files).

The interface's full palette, with every pair measured in both themes, is in DESIGN.md §4.

## Type

- **Archivo** for the wordmark and the whole interface. The wordmark is Archivo Bold with tracking
  tightened slightly (−0.4 at 28px); the descriptor "Marula Logistics service desk" is Archivo Medium.
- **IBM Plex Mono** for ticket references (`OPS-000042`), like a code printed on a waybill.

Both are self-hosted from npm packages; the app makes no third-party font requests. Archivo is by
the Archivo Project Authors (Omnibus-Type) and IBM Plex Mono by IBM; both are licensed under the
SIL Open Font License 1.1.

## Clear space and size

- **Clear space:** keep a margin of at least **a quarter of the mark's width** free on every side of
  the mark or the lockup. In the lockup files that is the 12px around a 48px mark.
- **Minimum size:** the mark at 16px (favicon); the lockup at 250px wide, where the descriptor is
  about 9px tall. Smaller than that, use the mark and the word "OpsHub" without the descriptor.
- The mark and the wordmark keep their proportions; scale the lockup as one piece.

## Misuse

Don't:

- recolour the route, use a second accent colour, or put the mark on a gradient or a photo;
- set hi-vis text, thin hi-vis lines or the bare route on a light background;
- put the tarmac tile on a dark background (it disappears); use the on-dark version;
- rotate, mirror, stretch or outline the mark, or add a shadow or glow;
- turn the route into an arrow, a shield or stripes, or add a parcel or a truck;
- set the wordmark in another typeface, in capitals, or with the mark on its right;
- use the brand for anything that suggests Marula Logistics is a real company.
