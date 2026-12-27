import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { t } from '../lib/i18n';
import { index } from '../lib/playgrounds';
import { indexRelations, loadTokenSnapshot, setOrder, traceLevels, type RelationToken, type TokenEntry, type TokenSnapshot, type UsageEntry } from '../lib/tokenRelations';
import { BRANDS, type BrandId, type ThemeId } from '../lib/tokens';
import { buttonVariantStyles, searchVariants, variantPaints, type PaintRole, type VariantSelection } from '../lib/variantSearch';
import { TokenVariantResults } from './TokenVariantSearch';
import './token-relations.css';

const componentNames = new Map(index.map(({ id, name }) => [id, name]));
const sourceGroups = groupBy(setOrder, (set) => set.split('/')[0]);
const typeOrder = ['color', 'sizing', 'dimension', 'spacing', 'borderRadius', 'borderWidth', 'border', 'opacity', 'boxShadow', 'typography', 'fontFamilies', 'fontWeights', 'fontSizes', 'lineHeights', 'text', 'number'];
const typeIndex = new Map(typeOrder.map((type, index) => [type, index]));
const byName = (a: string, b: string) => a.localeCompare(b, 'en', { numeric: true });
const figmaLibrary = 'https://www.figma.com/design/3MbdWPLOGBjBj92Y3EnPYN/WandaX';

function groupBy<T>(items: T[], keyFor: (item: T) => string) {
  const groups = new Map<string, T[]>();
  for (const item of items) {
    const key = keyFor(item);
    const group = groups.get(key) ?? [];
    group.push(item);
    groups.set(key, group);
  }
  return groups;
}

function typeLabel(type: string) {
  const labels: Record<string, [string, string]> = {
    color: ['Color', 'Колір'], sizing: ['Sizing', 'Розміри'], dimension: ['Dimension', 'Величини'],
    spacing: ['Spacing', 'Відступи'], borderRadius: ['Border radius', 'Заокруглення'],
    borderWidth: ['Border width', 'Товщина обводки'], border: ['Border', 'Обводка'], opacity: ['Opacity', 'Прозорість'],
    boxShadow: ['Box shadow', 'Тіні'], typography: ['Typography', 'Типографіка'], fontFamilies: ['Font family', 'Шрифти'],
    fontWeights: ['Font weight', 'Насиченість шрифту'], fontSizes: ['Font size', 'Розмір шрифту'],
    lineHeights: ['Line height', 'Висота рядка'], text: ['Text', 'Текст'], number: ['Number', 'Числа'],
  };
  return labels[type] ? t(...labels[type]) : type || t('Other', 'Інше');
}

function Swatch({ token }: { token: RelationToken }) {
  if (token.type !== 'color' || !token.value || !CSS.supports('background', token.value)) return null;
  return <span className="tr-swatch" style={{ background: token.value }} aria-hidden />;
}

function TokenSets({ active, select }: { active: string; select: (set: string) => void }) {
  function group(id: string, title: string) {
    const sets = sourceGroups.get(id);
    if (!sets) return null;
    return <div className="tr-set-group" key={id} role="group" aria-label={title}>
      <span className="tr-set-title">{title}</span>
      <div className="tr-set-items">{sets.map((set) => <button type="button" key={set} aria-pressed={set === active}
        aria-label={set} onClick={() => select(set)}>{set.split('/')[1]}</button>)}</div>
    </div>;
  }
  return <aside className="tr-panel tr-sets" aria-label={t('Token sets', 'Набори токенів')}>
    <h2>{t('Token sets', 'Набори токенів')}</h2>
    <h3>{t('Product', 'Продукт')}</h3>
    {BRANDS.map(({ id, code, name }) => group(id, `${code} · ${name}`))}
    <h3>{t('Theme', 'Тема')}</h3>
    {group('default', 'Default')}
    {group('inverse', 'Inverse')}
  </aside>;
}

function TokenCatalog({ entries, source, path, search, all, setSearch, setAll, select, resultSwitch, variantResults }: {
  entries: TokenEntry[]; source: string; path: string; search: string; all: boolean;
  setSearch: (query: string) => void; setAll: (all: boolean) => void; select: (path: string) => void;
  resultSwitch: ReactNode; variantResults: ReactNode;
}) {
  const filtering = Boolean(search.trim());
  const types = [...groupBy(entries, ([, token]) => token.type)].sort(([left], [right]) => (typeIndex.get(left) ?? typeOrder.length) - (typeIndex.get(right) ?? typeOrder.length));
  return <div className="tr-panel tr-catalog">
    <div className="tr-catalog-title"><h2>{variantResults ? t('Search by properties', 'Пошук за властивостями') : all ? t('Active sets', 'Активні набори') : source}</h2><span>{!variantResults && `${entries.length} ${t('tokens', 'токенів')}`}</span></div>
    <div className="tr-filters">
      <input type="search" value={search} aria-label={t('Find a token', 'Знайти токен')} placeholder={t('Search tokens or component properties, e.g. btn accent', 'Назва токена або властивості компонента, напр. btn accent')}
        onChange={(event) => setSearch(event.target.value)} />
      {!variantResults && <label><input type="checkbox" checked={all} onChange={(event) => setAll(event.target.checked)} />{t('All active sets', 'Усі активні набори')}</label>}
    </div>
    {resultSwitch}
    <div className="tr-library" key={`${source}:${all}:${filtering}:${Boolean(variantResults)}`}>
      {variantResults ?? <>{types.map(([type, items], position) => <details className="tr-type" key={type} open={filtering || position === 0}>
        <summary><strong>{typeLabel(type)}</strong><span>{items.length}</span></summary>
        <TokenTree entries={items} depth={0} path={path} filtering={filtering} select={select} />
      </details>)}
      {!entries.length && <p className="tr-note">{t('No matching tokens.', 'Токени за запитом не знайдено.')}</p>}</>}
    </div>
  </div>;
}

function TokenTree({ entries, depth, path, filtering, select }: {
  entries: TokenEntry[]; depth: number; path: string; filtering: boolean; select: (path: string) => void;
}) {
  const groups = groupBy(entries, ([name]) => name.split('.')[depth + 1] ? name.split('.')[depth] : '');
  const leaves = groups.get('') ?? [];
  return <>
    {leaves.length > 0 && <ul className="tr-cells">{leaves.map(([name, token]) => <li key={name}>
      <button type="button" className="tr-cell" aria-pressed={name === path} title={name} onClick={() => select(name)}>
        <Swatch token={token} /><span><strong>{name}</strong><small>{token.value ?? t('Value unavailable', 'Значення недоступне')}
          {token.deprecated && <span className="tr-legacy"> · {t('Deprecated', 'Застарілий')}</span>}</small></span>
      </button>
    </li>)}</ul>}
    {[...groups].filter(([name]) => name).map(([name, tokens], groupIndex) => <details className="tr-prefix" key={name}
      open={filtering || (depth === 0 && groupIndex < 2)}>
      <summary>{name}<span>{tokens.length}</span></summary>
      <TokenTree entries={tokens} depth={depth + 1} path={path} filtering={filtering} select={select} />
    </details>)}
  </>;
}

function usageTarget(entry: UsageEntry) {
  return entry.kind === 'layout' ? `home-${entry.device}` : entry.id;
}

function usageName(id: string) {
  if (id === 'home-mobile') return t('Home · Mobile', 'Home · Мобільний');
  if (id === 'home-desktop') return t('Home · Desktop', 'Home · Десктоп');
  return componentNames.get(id) ?? id;
}

function Usage({ entries, downstream = [] }: { entries: UsageEntry[]; downstream?: string[] }) {
  if (!entries.length && !downstream.length) return <span className="tr-note">{t('No indexed bindings', 'Прив’язок в індексі немає')}</span>;
  const byTarget = groupBy(entries, usageTarget);
  return <div className="tr-usage-cell">
    {byTarget.size > 0 && <details className="tr-usage">
      <summary>{[...byTarget.keys()].map(usageName).join(' · ')}</summary>
      {[...byTarget].map(([id, bindings]) => <div className="tr-usage-group" key={id}>
        <a href={`#${id}`}>{usageName(id)}</a>
        <ul>{bindings.map((entry) => {
          if (entry.kind === 'style') return <li key="style">{t('Builder stylesheet', 'Стилі Builder')}</li>;
          if (entry.kind === 'layout') return <li key={entry.title}><strong>{entry.title}</strong> · {entry.properties.join(', ')}</li>;
          const properties = [entry.paint.fill && t('fill', 'заливка'), entry.paint.stroke && t('stroke', 'обводка')].filter(Boolean);
          return <li key={entry.node}><a href={`${figmaLibrary}?node-id=${entry.node.replaceAll(':', '-')}`} target="_blank" rel="noreferrer">{entry.title}</a>
            {' · '}{properties.join(' / ')} · {entry.paint.variants} {t('variants', 'варіантів')}</li>;
        })}</ul>
      </div>)}
    </details>}
    {downstream.length > 0 && <details className="tr-usage tr-indirect">
      <summary>{t('Downstream', 'Далі')} · {downstream.slice(0, 2).map(usageName).join(' · ')}{downstream.length > 2 && ` · +${downstream.length - 2}`}</summary>
      <ul>{downstream.map((id) => <li key={id}><a href={`#${id}`}>{usageName(id)}</a></li>)}</ul>
    </details>}
  </div>;
}

function TokenLink({ path, graph, select }: { path: string; graph: TokenSnapshot['graph']; select: (path: string) => void }) {
  const token = graph[path];
  if (!token) return <span className="tr-link tr-note" title={t('Missing reference', 'Посилання відсутнє')}>{path}</span>;
  return <button type="button" className="tr-link" onClick={() => select(path)}><Swatch token={token} />{path}</button>;
}

function Chain({ path, graph, related, uses, impact, direction, select, expanded = false }: {
  path: string; graph: TokenSnapshot['graph']; related: string[][]; uses: Map<string, UsageEntry[]>;
  impact?: Map<string, string[]>; direction: 'upstream' | 'downstream'; select: (path: string) => void; expanded?: boolean;
}) {
  const upstream = direction === 'upstream';
  const connected = new Set([path, ...related.flat()]);
  const childrenBySource = new Map<string, string[]>();
  if (upstream) {
    for (const child of connected) {
      for (const source of graph[child]?.refs ?? []) {
        const children = childrenBySource.get(source) ?? [];
        children.push(child);
        childrenBySource.set(source, children);
      }
    }
  }
  const [expandAll, setExpandAll] = useState(expanded);
  const count = connected.size - 1;
  const title = upstream ? t('Sources', 'Джерела') : t('Downstream chain', 'Ланцюжок використання');
  return <section id={`tr-${direction}`} tabIndex={-1} className="tr-panel tr-chain" aria-label={title}>
    <div className="tr-catalog-title"><h2>{title} <span className="tr-count">{count}</span></h2>
      {related.length > 2 && <button type="button" className="tr-action" aria-pressed={expandAll} onClick={() => setExpandAll(!expandAll)}>
        {expandAll ? t('Collapse levels', 'Згорнути рівні') : t('Expand all levels', 'Розгорнути всі рівні')}
      </button>}
    </div>
    {!count ? <p className="tr-note">{upstream ? t('This token defines its own value.', 'Цей токен задає власне значення.') : t('No downstream token references.', 'Інші токени не посилаються на цей токен.')}</p> :
      <div key={String(expandAll)} className="tr-levels">{related.map((level, index) => <details key={index} className="tr-step" open={expandAll || index < (upstream ? 1 : 2)}>
        <summary><strong>{index === 0 ? (upstream ? t('Direct sources', 'Прямі джерела') : t('Direct references', 'Прямі посилання')) : `${t('Level', 'Рівень')} ${index + 1}`}</strong><span>{level.length}</span></summary>
        <div className="tr-edge-labels" aria-hidden><span>{t('Source token', 'Токен-джерело')}</span><span />
          <span>{t('Dependent token', 'Залежний токен')}</span><span>{t('Used in', 'Де використовується')}</span></div>
        <ul className="tr-edges">{level.slice().sort(byName).map((id) => {
          const token = graph[id];
          const nodes = upstream
            ? (childrenBySource.get(id) ?? [])
            : (token?.refs ?? []).filter((ref) => connected.has(ref));
          const links = (paths: string[]) => paths.map((ref) => <TokenLink key={ref} path={ref} graph={graph} select={select} />);
          return <li key={id} className="tr-edge">
            <div className="tr-edge-links">{links(upstream ? [id] : nodes)}</div>
            <span className="tr-arrow" aria-hidden>→</span>
            <div className="tr-edge-links">{links(upstream ? nodes : [id])}
              {token && <small className="tr-note">{token.source}</small>}</div>
            <Usage entries={uses.get(id) ?? []} downstream={impact?.get(id)} />
          </li>;
        })}</ul>
      </details>)}</div>}
  </section>;
}

function jumpTo(id: string) {
  const section = document.getElementById(id);
  section?.focus({ preventScroll: true });
  section?.scrollIntoView({ block: 'start' });
}

function Guide({ children }: { children: ReactNode }) {
  return <details className="tr-panel tr-guide">
    <summary>{t('How to read this map', 'Як читати карту')}</summary>
    <dl>
      <div><dt>Core</dt><dd>{t('Brand primitives. Start here to see the full impact of a brand colour change.', 'Базові значення бренду. Звідси видно весь вплив зміни кольору бренду.')}</dd></div>
      <div><dt>Map</dt><dd>{t('Scales, including tints, shades, opacity and type sizes.', 'Шкали відтінків, прозорості та розмірів шрифту.')}</dd></div>
      <div><dt>Custom</dt><dd>{t('Brand-specific values and overrides, such as independent card gradients.', 'Значення й перевизначення окремого бренду, зокрема незалежні градієнти карток.')}</dd></div>
      <div><dt>Alias → Component</dt><dd>{t('Theme roles feed component properties. Inverse overrides individual Default definitions.', 'Ролі теми живлять властивості компонентів. Inverse перевизначає окремі токени Default.')}</dd></div>
    </dl>
    <p className="tr-note">{t('Arrows point from a source to a token that references it. “Used in” lists direct bindings from the component export, Builder styles and Home. Expand a binding for variant counts or layer properties, or open the indirect usage list to see downstream targets.', 'Стрілки ведуть від джерела до токена, який на нього посилається. «Де використовується» показує прямі прив’язки з експорту компонентів, стилів Builder і Home. Розгорніть прив’язку, щоб побачити кількість варіантів або властивості шару. Список «Далі в ланцюжку» показує непряме використання.')}</p>
    {children}
  </details>;
}

const paintLabels: Record<PaintRole, [string, string]> = {
  fill: ['Fill', 'Заливка'], stroke: ['Stroke', 'Обводка'], text: ['Text', 'Текст'], icon: ['Icon', 'Іконка'],
};

function bindingsFor(variant: VariantSelection, relations: ReturnType<typeof indexRelations>) {
  const entries = new Map<string, { path: string; paints: PaintRole[]; properties: string[] }>();
  for (const [name, paints] of variantPaints(variant.choice.id)) {
    const path = relations.figmaNames.get(name) ?? name;
    entries.set(path, { path, paints, properties: [] });
  }
  if (variant.component === 'button') {
    for (const [name, properties] of buttonVariantStyles(variant.choice)) {
      const path = relations.names.get(name);
      if (!path) continue;
      const entry = entries.get(path) ?? { path, paints: [], properties: [] };
      entry.properties = [...properties];
      entries.set(path, entry);
    }
  }
  return [...entries.values()];
}

function linearSources(path: string, graph: TokenSnapshot['graph']) {
  const trail = [];
  const seen = new Set<string>();
  while (graph[path] && !seen.has(path)) {
    seen.add(path);
    trail.push(path);
    const refs = graph[path].refs;
    if (refs.length !== 1) break;
    path = refs[0];
  }
  return trail;
}

function VariantDetails({ variant, bindings, data, path, select }: {
  variant: VariantSelection; bindings: ReturnType<typeof bindingsFor>; data: TokenSnapshot;
  path: string; select: (path: string) => void;
}) {
  const trail = linearSources(path, data.graph);
  return <section id="tr-selected-variant" tabIndex={-1} className="tr-panel tr-variant-detail" aria-label={t('Selected variant tokens', 'Токени вибраного варіанта')}>
    <div className="tr-catalog-title">
      <h2>{variant.set.title} · {t('Variant tokens', 'Токени варіанта')}</h2>
      <div className="tr-variant-links">
        <button type="button" className="tr-action" onClick={() => jumpTo('tr-token-sets')}>{t('Variants ↑', 'До варіантів ↑')}</button>
        {data.graph[path] && <button type="button" className="tr-action" onClick={() => jumpTo('tr-upstream')}>{t('View sources ↓', 'До джерел ↓')}</button>}
        <a href={`${figmaLibrary}?node-id=${variant.choice.id.replaceAll(':', '-')}`} target="_blank" rel="noreferrer">Figma ↗</a>
      </div>
    </div>
    <dl className="tr-variant-properties">{Object.entries(variant.choice.props).map(([key, value]) => <div key={key}><dt>{key}</dt><dd>{value}</dd></div>)}</dl>
    {bindings.length ? <ul className="tr-variant-tokens">{bindings.map((binding) => {
      const token = data.graph[binding.path];
      const roles = [
        ...binding.paints.map((role) => `${t(...paintLabels[role])} · Figma`),
        ...(binding.properties.length ? [`${binding.properties.join(', ')} · Builder`] : []),
      ].join(' / ');
      const label = <span><strong>{binding.path}</strong><small>{roles}</small><small>{token?.value ?? t('Unavailable in snapshot', 'Відсутній у знімку')}</small></span>;
      return <li key={binding.path}>{token ? <button type="button" className="tr-cell" aria-pressed={binding.path === path} onClick={() => select(binding.path)}>
        <Swatch token={token} />{label}
      </button> : <span className="tr-cell">{label}</span>}</li>;
    })}</ul> : <p className="tr-note">{t('No indexed bindings for this variant.', 'Для цього варіанта прив’язок в індексі немає.')}</p>}
    {trail.length > 1 && <ol className="tr-variant-path" aria-label={t('Value source path', 'Шлях до джерела значення')}>
      {trail.map((step, i) => <li key={step}>
        {i > 0 && <span className="tr-arrow" aria-hidden>→</span>}
        <TokenLink path={step} graph={data.graph} select={select} />
        <small>{data.graph[step].source}</small>
      </li>)}
    </ol>}
  </section>;
}

export function TokenRelations({ brand, theme, setBrand, setTheme }: {
  brand: BrandId; theme: ThemeId; setBrand: (brand: BrandId) => void; setTheme: (theme: ThemeId) => void;
}) {
  const mode = `${brand}-${theme}`;
  const [loaded, setLoaded] = useState<{ mode: string; data: TokenSnapshot | null }>();
  const [setChoice, setSetChoice] = useState('core');
  const [query, setQuery] = useState('');
  const [resultView, setResultView] = useState<'variants' | 'tokens'>('variants');
  const [variant, setVariant] = useState<VariantSelection>();
  const shouldFocusVariant = useRef(false);
  const [all, setAll] = useState(false);
  const [selection, setSelection] = useState('');
  const focusNode = useRef<HTMLElement>(null);
  const shouldFocus = useRef(false);
  const source = ['alias', 'component'].includes(setChoice) ? `${theme}/${setChoice}` : `${brand}/${setChoice}`;

  useEffect(() => {
    let current = true;
    loadTokenSnapshot(mode).then(
      (data) => { if (current) setLoaded({ mode, data }); },
      () => { if (current) setLoaded({ mode, data: null }); },
    );
    return () => { current = false; };
  }, [mode]);

  const data = loaded?.mode === mode ? loaded.data : undefined;
  const relations = useMemo(() => data && indexRelations(data, brand), [data, brand]);
  const filter = query.trim().toLowerCase();
  const results = useMemo(() => searchVariants(filter), [filter]);
  const showVariants = results.length > 0 && resultView === 'variants';
  const activeVariant = showVariants ? variant : undefined;
  const entries = useMemo(() => {
    const words = filter.split(/\s+/);
    return relations?.tokens.filter(([path, token]) => {
      if (!all && token.source !== source) return false;
      const name = path.toLowerCase();
      return !filter || name.includes(filter) || token.css?.includes(filter) || token.value?.toLowerCase().includes(filter) ||
        (words.length > 1 && words.every((word) => name.split('.').includes(word)));
    }) ?? [];
  }, [relations, all, source, filter]);

  const preferredCoreToken = source.endsWith('/core') ? `${theme}.accent2` : '';
  const firstInSet = relations?.tokens.find(([, token]) => token.source === source)?.[0];
  const path = data && (data.graph[selection] ? selection : data.graph[preferredCoreToken] ? preferredCoreToken : firstInSet);
  const token = path ? data?.graph[path] : undefined;
  const variantTokens = useMemo(() => activeVariant && relations ? bindingsFor(activeVariant, relations) : [], [activeVariant, relations]);
  const showGraph = !showVariants || Boolean(activeVariant && variantTokens.some(({ path }) => data?.graph[path]));
  const downstream = useMemo(() => path && relations ? traceLevels(path, (id) => relations.downstream.get(id) ?? []) : [], [path, relations]);
  const upstream = useMemo(() => path && data ? traceLevels(path, (id) => data.graph[id]?.refs ?? []) : [], [path, data]);

  const impact = useMemo(() => {
    const result = new Map<string, string[]>();
    if (!path || !relations) return result;
    for (const root of [path, ...downstream.flat()]) {
      const reached = root === path ? downstream : traceLevels(root, (id) => relations.downstream.get(id) ?? []);
      const indirect = new Set(reached.flat().flatMap((id) => (relations.uses.get(id) ?? []).map(usageTarget)));
      for (const entry of relations.uses.get(root) ?? []) indirect.delete(usageTarget(entry));
      result.set(root, [...indirect]);
    }
    return result;
  }, [path, relations, downstream]);

  useEffect(() => {
    if (shouldFocus.current && focusNode.current) {
      shouldFocus.current = false;
      focusNode.current.focus({ preventScroll: true });
      focusNode.current.scrollIntoView({ block: 'start' });
    }
  }, [path]);

  useEffect(() => {
    if (shouldFocusVariant.current && activeVariant) {
      shouldFocusVariant.current = false;
      jumpTo('tr-selected-variant');
    }
  }, [activeVariant]);

  function changeSearch(value: string) {
    setQuery(value);
    setResultView('variants');
    setVariant(undefined);
  }

  function selectVariant(next: VariantSelection) {
    if (!relations || !data) return;
    if (next.choice.id === activeVariant?.choice.id) {
      jumpTo('tr-selected-variant');
      return;
    }
    const first = bindingsFor(next, relations).find(({ path }) => data.graph[path]);
    shouldFocusVariant.current = true;
    setVariant(next);
    setSelection(first?.path ?? '');
  }

  function selectSet(set: string) {
    const [group, kind] = set.split('/');
    const product = BRANDS.find(({ id }) => id === group);
    if (product) setBrand(product.id);
    else if (group === 'default' || group === 'inverse') setTheme(group);
    setSetChoice(kind);
    setSelection('');
    changeSearch('');
    setAll(false);
  }

  function selectToken(next: string) {
    if (activeVariant) {
      setSelection(next);
      return;
    }
    if (next === path) {
      focusNode.current?.focus({ preventScroll: true });
      focusNode.current?.scrollIntoView({ block: 'start' });
      return;
    }
    shouldFocus.current = true;
    setSelection(next);
  }

  function selectChainToken(next: string) {
    selectToken(next);
    if (activeVariant) jumpTo('tr-selected-variant');
  }

  return <article className="tr">
    <header className="tr-heading"><h1>{t('Tokens', 'Токени')}</h1>
      <p className="lead">{t('Browse the product and theme sets, then select a token to trace its sources and usage.', 'Відкрийте набір продукту чи теми, потім виберіть токен, щоб простежити його джерела й використання.')}</p>
    </header>
    <Guide>{data?.revision && <p className="tr-note">{t('GitLab snapshot', 'Знімок GitLab')} · <a href={`https://git.slygods.com/ys/design/wanda-x/-/commit/${data.revision}`}>{data.revision}</a></p>}</Guide>
    <div id="tr-token-sets" tabIndex={-1} className="tr-browser">
      <TokenSets active={source} select={selectSet} />
      {data ? <TokenCatalog entries={entries} source={source} path={path || ''} search={query} all={all} setSearch={changeSearch} setAll={setAll} select={selectToken}
        resultSwitch={results.length > 0 && <div className="tr-search-mode" role="group" aria-label={t('Search results', 'Результати пошуку')}>
          <button type="button" className="tr-action" aria-pressed={showVariants} onClick={() => setResultView('variants')}>
            {t('Component variants', 'Варіанти компонентів')} · {results.reduce((sum, result) => sum + result.choices.length, 0)}
          </button>
          <button type="button" className="tr-action" aria-pressed={!showVariants} onClick={() => { setResultView('tokens'); setAll(true); }}>{t('Tokens', 'Токени')}</button>
        </div>}
        variantResults={showVariants ? <TokenVariantResults key={filter} results={results} selected={activeVariant?.choice.id} select={selectVariant} /> : null} /> :
        <div className="tr-panel"><p role="status">{data === null ? t('The token index could not load. Reload the page to retry.', 'Не вдалося завантажити індекс токенів. Оновіть сторінку, щоб повторити спробу.') : t('Loading tokens…', 'Завантаження токенів…')}</p></div>}
    </div>
    {activeVariant && data && <VariantDetails variant={activeVariant} bindings={variantTokens} data={data} path={path || ''} select={selectToken} />}
    {showGraph && path && token && relations && data && <>
      {!activeVariant && <section ref={focusNode} tabIndex={-1} className="tr-panel tr-focus" aria-label={t('Selected token', 'Вибраний токен')}>
        <div className="tr-focus-main"><div className="tr-focus-token"><Swatch token={token} /><div>
          <span className="tr-note">{token.source} · {typeLabel(token.type)}{token.deprecated && ` · ${t('Deprecated', 'Застарілий')}`}</span>
          <h2>{path}</h2><span className="tr-value">{token.value ?? t('Value unavailable', 'Значення недоступне')}</span>
        </div></div>
          <div className="tr-direct"><h3>{t('Usage of this token', 'Використання токена')}</h3><Usage entries={relations.uses.get(path) ?? []} downstream={impact.get(path)} /></div>
        </div>
        <div className="tr-jumps">
          <button type="button" className="tr-action" onClick={() => jumpTo('tr-token-sets')}>{t('Browse sets ↑', 'До наборів ↑')}</button>
          <button type="button" className="tr-action" onClick={() => jumpTo('tr-downstream')}>{t('Downstream ↓', 'Ланцюжок ↓')} · {downstream.flat().length}</button>
          <button type="button" className="tr-action" onClick={() => jumpTo('tr-upstream')}>{t('Sources', 'Джерела')} · {upstream.flat().length}</button>
        </div>
        <details className="tr-definition" key={path}><summary>{t('Source definition', 'Визначення в джерелі')}</summary>
          <pre>{JSON.stringify({ value: token.definition, ...(token.modifier && { modifier: token.modifier }) }, null, 2)}</pre>
        </details>
      </section>}
      {activeVariant && <Chain key={`${mode}:${path}:variant-in`} path={path} graph={data.graph} related={upstream} uses={relations.uses} direction="upstream" select={selectChainToken} expanded />}
      <Chain key={`${mode}:${path}:out`} path={path} graph={data.graph} related={downstream} uses={relations.uses} impact={impact} direction="downstream" select={selectChainToken} />
      {!activeVariant && <Chain key={`${mode}:${path}:in`} path={path} graph={data.graph} related={upstream} uses={relations.uses} direction="upstream" select={selectToken} />}
    </>}
  </article>;
}
