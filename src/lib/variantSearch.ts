import { catalog, scenePaints, type Choice, type SetData } from '../figma/Scene';
import buttonCss from '../components/Button/Button.css?inline';
import { index } from './playgrounds';

export type VariantSet = { component: string; set: SetData; choices: Choice[] };
export type VariantSelection = { component: string; set: SetData; choice: Choice };
export type PaintRole = 'fill' | 'stroke' | 'text' | 'icon';

const words = (text: string) => text.replace(/([a-z])([A-Z])/g, '$1 $2').toLowerCase().match(/[\p{L}\p{N}]+/gu) ?? [];
let searchCatalog: typeof catalog | undefined;
let searchIndex: ReturnType<typeof buildSearch>;
function buildSearch() {
  const names = new Map(index.map(({ id, name }) => [id, name]));
  return Object.entries(catalog).flatMap(([component, sets]) => sets.map((set) => {
    const family = new Set(words(`${component} ${names.get(component) ?? ''} ${set.title} ${component === 'button' ? 'btn' : ''}`));
    return {
      component, set, family,
      choices: set.options.map((choice) => ({
        choice,
        keys: new Set([...family, ...Object.entries(choice.props).flatMap(([key, value]) => words(`${key} ${value}`))]),
      })),
    };
  }));
}

export function searchVariants(query: string): VariantSet[] {
  const terms = words(query);
  if (!terms.length) return [];
  if (searchCatalog !== catalog) { searchIndex = buildSearch(); searchCatalog = catalog; }
  return searchIndex.flatMap(({ component, set, family, choices }) => {
    const matches = choices.filter(({ keys }) => terms.every((term) => keys.has(term)));
    return matches.length ? [{ component, set, choices: matches.map(({ choice }) => choice),
      score: terms.filter((term) => family.has(term)).length }] : [];
  }).sort((a, b) => b.score - a.score);
}

export function variantPaints(choice: Choice) {
  return scenePaints(choice.root);
}

let buttonRules: CSSStyleRule[] | undefined;

/** Read the declarations of the real Button for these Figma properties. */
export function buttonVariantStyles(choice: Choice) {
  if (!buttonRules) {
    const sheet = new CSSStyleSheet();
    sheet.replaceSync(buttonCss);
    buttonRules = Array.from(sheet.cssRules).filter((rule): rule is CSSStyleRule => rule instanceof CSSStyleRule);
  }
  const { Variant, Size, State, 'Only Icon': iconOnly } = choice.props;
  if (!Variant || !Size || !State) return new Map<string, Set<string>>();
  const button = document.createElement('button');
  button.className = `wx-btn wx-btn--${Variant.toLowerCase()} wx-btn--${Size}${iconOnly === 'True' ? ' wx-btn--icon-only' : ''}`;
  button.dataset.state = State.toLowerCase();
  button.disabled = State === 'Disabled';
  const content = document.createElement('span');
  content.className = iconOnly === 'True' ? 'wx-btn__icon' : 'wx-btn__wrap';
  button.append(content);

  const declarationsFor = (el: HTMLElement) => {
    const result = new Map<string, string>();
    for (const { selectorText, style } of buttonRules ?? []) {
      if (!el.matches(selectorText)) continue;
      // CSSOM exposes unresolved shorthands as longhands with empty values.
      for (const [, name, value] of style.cssText.matchAll(/(?:^|;)\s*([\w-]+)\s*:\s*([^;]+)/g)) result.set(name, value);
    }
    return result;
  };
  const root = declarationsFor(button);
  const child = declarationsFor(content);
  const result = new Map<string, Set<string>>();
  function collect(value: string, property: string) {
    for (const [, name] of value.matchAll(/var\(--([\w-]+)/g)) {
      if (name.startsWith('_')) {
        collect(root.get(`--${name}`) ?? '', property);
      } else {
        const properties = result.get(name) ?? new Set<string>();
        properties.add(property);
        result.set(name, properties);
      }
    }
  }
  for (const declarations of [root, child]) {
    for (const [property, value] of declarations) if (!property.startsWith('--')) collect(value, property);
  }
  return result;
}
