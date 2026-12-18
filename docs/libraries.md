# Asset libraries

The Builder loads asset libraries from Figma. In the sidebar, **Asset libraries** → pick one to load it;
loaded libraries are listed below with a check mark and can be unloaded (the choice is saved in the browser).
Loaded icon libraries feed the icon picker in component sandboxes and the Icons page; image libraries feed the Images page
(and later every component slot that takes an image).

| Library | Figma file | Kind | Sync |
|---|---|---|---|
| Static — Icons | `J3DHQyf6ARy401o7WywySC` | line icons, SVG in currentColor | `scripts/sync-icons.mjs` → `src/icons/` |
| Dynamic — Icons 2.0 | `xLqv6Ivl9TtRuJYdKRJ502` | 3D raster icons, 32×32, one per brand | `scripts/sync-raster.mjs dynamic-icons` |
| Images — Library | `9Pp8g8zwll0en8ymuogOnH` | illustrations, backgrounds, per brand | `scripts/sync-raster.mjs images` |

Raster libraries are exported from Figma as PNG (2x for assets up to 400 px, 1x above, longest edge capped at 960 px)
and stored as WebP in `public/assets/<library>/<slug>[.<brand>].webp`, with a manifest in `src/libraries/<library>.json`.

**Structure rules** (how the sync reads Figma): a component set with a `Product=MB|SC|BB|XON` property is one asset with a
version per brand; other variant properties make separate assets. Names starting with `.` and usage demos named "EXAMPLE" are skipped.
Dynamic icons: categories are the headings in the "All" frame, plus Graphic icons, Game experience mood for VIP and Support.
Images: one category per Figma page.

**In code**: `<Icon name="gift" />` (Static) or `<Icon name="dynamic-icons:shop" />` (raster, follows the page brand).

**Sync**: GitHub Actions → *Sync asset libraries from Figma* → choose the library → Run. Needs repo secret `FIGMA_TOKEN`.
The result lands on branch `libraries/sync` and goes to main via a PR.

Some Dynamic icons are still grey placeholders in Figma for some brands (e.g. most of XON's Main menu); the Builder shows them as they are.
