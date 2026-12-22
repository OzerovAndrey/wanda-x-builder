# Asset libraries

Sidebar → **Asset libraries** → *Connect a library…*. Connected libraries are listed below with a check mark;
hover one to refresh it from Figma or disconnect it. The choice is saved in the browser.

- **Static — Icons** is built into the Builder (components use it): SVG in `src/icons/`, synced by
  `scripts/sync-icons.mjs` / the *Sync asset libraries from Figma* workflow.
- **Every other library is connected live from Figma** — nothing is copied to the site. The Builder reads the file's
  published components in the browser through the Figma REST API with the user's own Figma personal access token
  (Settings → Security, scope *File content: read*), stored only in that browser. Offered by default:
  Dynamic — Icons 2.0 (`xLqv6Ivl9TtRuJYdKRJ502`) and Images — Library (`9Pp8g8zwll0en8ymuogOnH`);
  any other library can be connected by its Figma link.

How a live library is read:
- `GET /v1/files/:key/components` (published components only, so the file must be published as a library).
- A component set with `Product=MB|SC|BB|XON` becomes one asset with a version per brand; other variant properties make
  separate assets. Names starting with `.` and usage demos named "EXAMPLE" are skipped.
- Category = the text heading above the asset inside a frame (Dynamic: Navbar, Main menu…), otherwise the page name.
- Previews use Figma's component thumbnails; inside components an asset is rendered at 2x via `GET /v1/images`
  on demand (batched, URLs cached in the browser for 6 days).

In code: `<Icon name="gift" />` (Static) or `<Icon name="<fileKey>:<slug>" />` (live; follows the page brand).

## Builder Home

Home uses the same read-only connection for WandaX, Images — Library and Dynamic — Icons 2.0.
The account must be able to view all three files. The panel does not require manually adding libraries.
The Home mapping in `src/figma/home-artwork.json` links layout slots to source component IDs
in each library by Product. Match the remote component key to the source file component key
when updating IDs. Shared artwork such as game covers stays on the Home nodes.
Run `node scripts/check-home.mjs` to validate the layout references and all four variant IDs.
