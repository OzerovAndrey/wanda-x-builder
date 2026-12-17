import catalogJson from '../generated/catalog.json';

export interface TokenInfo {
  name: string; // CSS variable name without leading --
  path: string; // Tokens Studio path, e.g. btn.accent.bg.default
  layer: 'map' | 'custom' | 'alias' | 'component' | string;
  type: string;
  ref: string | null; // original reference, e.g. {accent1.default.300}
  viaDeprecated: boolean;
}

export const catalog = catalogJson as Record<string, TokenInfo[]>;

export const BRANDS = [
  { id: 'mb', code: 'MB', name: 'Mr.Bet', site: 'mr.bet' },
  { id: 'sc', code: 'SC', name: 'SpinCity', site: '6spincity.global' },
  { id: 'bb', code: 'BB', name: 'Bruce Bet', site: '4brucebet.club' },
  { id: 'xon', code: 'XON', name: 'Xon', site: 'xon.bet' },
] as const;
export type BrandId = (typeof BRANDS)[number]['id'];
export type ThemeId = 'default' | 'inverse';

export const tokensOf = (...groups: string[]) => groups.flatMap((g) => catalog[g] ?? []);

/** Reads the resolved value of a token for the brand/theme active on `el` (default <html>). */
export function readVar(name: string, el: Element = document.documentElement) {
  return getComputedStyle(el).getPropertyValue(`--${name}`).trim();
}

/** `{accent1.default.300}` → `accent1.default.300` */
export const prettyRef = (ref: string | null) => (ref ? ref.replace(/[{}]/g, '') : '');
