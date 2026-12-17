# Icons

Source: Figma **Static — Icons** (file `J3DHQyf6ARy401o7WywySC`, page `3. Separation`, node `5369:38956`).
~660 icons, 24×24, one neutral grey fill (#808080) that the Builder turns into `currentColor`.

## Structure in Figma
- Top-level frames = groups: General, Sport, Different, Social, Game themes, Specials, Currency.
- A text heading placed directly in a frame starts a category: System, Decor, Casino, Prize,
  Files & Documents, Functions, Arrows (General); Sport, Cyber Sport; Different, Text edition;
  Social, Social colorful; Themes; Specials; Currency.
- Each icon is a component, usually in pairs `name` / `name-filled`.
- Currency `bucks` / `bucks-filled` are component sets with `Product=MB|SC|BB|XON`: a different glyph per brand.
- Names starting with `.` are private and skipped. "Curacao Gaming Control Board" holds instances only.
- Duplicate names in Figma (sync adds `-2`): `bell-on-filled` (second one sits next to `bell-off`),
  `wallet-success`, `wallet-success-filled`, `pineapple-filled`, `Barrel`, `shop`. Worth renaming in Figma.

## In code
- `src/icons/svg/<slug>.svg`, brand variants `<slug>.<brand>.svg`; `src/icons/manifest.json` lists slug, Figma name, group, category.
- `<Icon name="gift" />` renders inline SVG in currentColor (size from the container, 1em by default).
  Brand-specific icons follow the page's `data-brand`.
- Builder: Foundations → Icons page (search, click to copy), and an icon picker in component sandboxes.

## Sync
`npm run icons:sync` (needs `FIGMA_TOKEN`) or GitHub Actions → **Sync icons from Figma** → Run workflow
(needs repository secret `FIGMA_TOKEN`, a Figma personal access token with `file_content:read`). It pushes the result to branch `icons/sync`, which then goes to main via a PR.
Until the first sync the repo holds a starter subset (41 icons) exported by hand.
