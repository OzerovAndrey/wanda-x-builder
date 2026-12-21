# Home · LogIn

Source [WandaX section 83452:218533](https://www.figma.com/design/3MbdWPLOGBjBj92Y3EnPYN/WandaX?node-id=83452-218533).

| Route | Node | Instance | Width |
| --- | --- | --- | --- |
| #home-mobile | 83452:218654 | Layout/2xs | 360 |
| #home-desktop | 83624:288274 | Layout/3xl | 1920 |

Use the two complete Figma design context JSX responses in mobile, desktop order.
Run `python3 scripts/pack-home.py /path/to/mobile /path/to/desktop` and `node scripts/check-home.mjs`.
Review generated layer trees and scoped CSS and recheck section heights at actual size.
The renderer consumes the assembled Figma instances, including slot overrides.
The editor shares a local draft across same-origin tabs. The expanded views use CSS pixels and allow scrolling on smaller displays.

Only node IDs are bundled for artwork. A browser with Libraries access to WandaX requests PNG renders from Figma in batches as artwork enters view. No credentials or rendered images belong in the repository. Without a connection the artwork slots stay empty. The page is a design preview with no account, game or payment actions.
