import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { t } from '../lib/i18n';
import { index } from '../lib/playgrounds';
import { indexRelations, loadTokenSnapshot, setOrder, traceLevels, type RelationToken, type TokenEntry, type TokenSnapshot, type UsageEntry } from '../lib/tokenRelations';
import { BRANDS, type BrandId, type ThemeId } from '../lib/tokens';
import { buttonVariantStyles, variantPaints, type PaintRole, type VariantSelection } from '../lib/variantSearch';
import './token-relations.css';
import './token-variants.css';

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

function TokenCatalog({ entries, source, path, search, all, setSearch, setAll, select }: {
  entries: TokenEntry[]; source: string; path: string; search: string; all: boolean;
  setSearch: (query: string) => void; setAll: (all: boolean) => void; select: (path: string) => void;
}) {
  const filtering = Boolean(search.trim());
  const types = [...groupBy(entries, ([, token]) => token.type)].sort(([left], [right]) => (typeIndex.get(left) ?? typeOrder.length) - (typeIndex.get(right) ?? typeOrder.length));
  return <div className="tr-panel tr-catalog">
    <div className="tr-catalog-title"><h2>{all ? t('Active sets', 'Активні набори') : source}</h2><span>{entries.length} {t('tokens', 'токенів')}</span></div>
    <div className="tr-filters">
      <input type="search" value={search} aria-label={t('Find a token', 'Знайти токен')} placeholder={t('Search by name or value', 'Пошук за назвою або значенням')}
        onChange={(event) => setSearch(event.target.value)} />
      <label><input type="checkbox" checked={all} onChange={(event) => setAll(event.target.checked)} />{t('All active sets', 'Усі активні набори')}</label>
    </div>
    <div className="tr-library" key={`${source}:${all}:${filtering}`}>
      {types.map(([type, items], position) => <details className="tr-type" key={type} open={filtering || position === 0}>
        <summary><strong>{typeLabel(type)}</strong><span>{items.length}</span></summary>
        <TokenTree entries={items} depth={0} path={path} filtering={filtering} select={select} />
      </details>)}
      {!entries.length && <p className="tr-note">{t('No matching tokens.', 'Токени за запитом не знайдено.')}</p>}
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

function VariantTokenList({ bindings, data, bindingPath, tracePath, select, selectSource }: {
  bindings: ReturnType<typeof bindingsFor>; data: TokenSnapshot; bindingPath: string; tracePath: string;
  select: (path: string) => void; selectSource: (path: string) => void;
}) {
  const trail = linearSources(bindingPath, data.graph);
  const currentSource = tracePath !== bindingPath ? data.graph[tracePath] : undefined;
  return <section className="tr-panel tr-variant-detail" aria-label={t('Selected variant tokens', 'Токени вибраного варіанта')}>
    <h2>{t('Tokens', 'Токени')}</h2>
    {bindings.length ? <ul className="tr-variant-tokens">{bindings.map((binding) => {
      const token = data.graph[binding.path];
      const roles = [
        ...binding.paints.map((role) => `${t(...paintLabels[role])} · Figma`),
        ...(binding.properties.length ? [`${binding.properties.join(', ')} · Builder`] : []),
      ].join(' / ');
      const label = <span><strong>{binding.path}</strong><small>{roles}</small><small>{token?.value ?? t('Unavailable in snapshot', 'Відсутній у знімку')}</small></span>;
      return <li key={binding.path}>{token ? <button type="button" className="tr-cell" aria-pressed={binding.path === bindingPath} onClick={() => select(binding.path)}>
        <Swatch token={token} />{label}
      </button> : <span className="tr-cell">{label}</span>}</li>;
    })}</ul> : <p className="tr-note">{t('No indexed bindings for this variant.', 'Для цього варіанта прив’язок в індексі немає.')}</p>}
    {trail.length > 1 && <ol className="tr-variant-path" aria-label={t('Value source path', 'Шлях до джерела значення')}>
      {trail.map((step, i) => <li key={step}>
        {i > 0 && <span className="tr-arrow" aria-hidden>→</span>}
        <span className="tr-variant-step" data-current={step === tracePath}><TokenLink path={step} graph={data.graph} select={selectSource} /></span>
        <small>{data.graph[step].source}</small>
      </li>)}
    </ol>}
    {currentSource && <p className="tr-note"><strong>{tracePath}</strong> · {currentSource.source}
      {currentSource.value && ` · ${currentSource.value}`}</p>}
  </section>;
}

function useRelations(brand: BrandId, theme: ThemeId) {
  const mode = `${brand}-${theme}`;
  const [loaded, setLoaded] = useState<{ mode: string; data: TokenSnapshot | null }>();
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
  return { mode, data, relations };
}

type Relations = ReturnType<typeof indexRelations>;

function indirectUsage(path: string, downstream: string[][], relations: Relations) {
  const result = new Map<string, string[]>();
  for (const root of [path, ...downstream.flat()]) {
    const reached = root === path ? downstream : traceLevels(root, (id) => relations.downstream.get(id) ?? []);
    const indirect = new Set(reached.flat().flatMap((id) => (relations.uses.get(id) ?? []).map(usageTarget)));
    for (const entry of relations.uses.get(root) ?? []) indirect.delete(usageTarget(entry));
    result.set(root, [...indirect]);
  }
  return result;
}

function LoadingTokens({ failed }: { failed: boolean }) {
  return <p className="tr-note" role="status">{failed ? t('The token index could not load. Reload the page to retry.', 'Не вдалося завантажити індекс токенів. Оновіть сторінку, щоб повторити спробу.') : t('Loading tokens…', 'Завантаження токенів…')}</p>;
}

export function ComponentTokens({ variant, brand, theme }: { variant: VariantSelection; brand: BrandId; theme: ThemeId }) {
  const { mode, data, relations } = useRelations(brand, theme);
  const [selected, setSelected] = useState<{ variantId: string; binding: string; source: string }>();
  const current = selected?.variantId === variant.choice.id ? selected : undefined;
  const select = (binding: string, source = '') => setSelected({ variantId: variant.choice.id, binding, source });
  return <div className="tr component-token-trace">
    {data && relations ? <VariantTrace mode={mode} data={data} relations={relations} variant={variant}
      selectedBinding={current?.binding ?? ''} selectedSource={current?.source ?? ''} select={select} /> :
      <section className="tr-panel"><h2>{t('Tokens', 'Токени')}</h2><LoadingTokens failed={data === null} /></section>}
  </div>;
}

function VariantTrace({ mode, data, relations, variant, selectedBinding, selectedSource, select }: {
  mode: string; data: TokenSnapshot; relations: Relations; variant: VariantSelection;
  selectedBinding: string; selectedSource: string; select: (binding: string, source?: string) => void;
}) {
  const bindings = useMemo(() => bindingsFor(variant, relations), [variant, relations]);
  const bindingPath = data.graph[selectedBinding] ? selectedBinding : bindings.find(({ path }) => data.graph[path])?.path ?? '';
  const path = data.graph[selectedSource] ? selectedSource : bindingPath;
  const selectSource = (source: string) => select(bindingPath, source);
  const upstream = useMemo(() => traceLevels(path, (id) => data.graph[id]?.refs ?? []), [path, data]);
  const downstream = useMemo(() => traceLevels(path, (id) => relations.downstream.get(id) ?? []), [path, relations]);
  const impact = useMemo(() => indirectUsage(path, downstream, relations), [path, downstream, relations]);
  const currentUsage = relations.uses.get(path) ?? [];
  const upstreamCount = upstream.flat().length;
  const usageCount = downstream.flat().length;
  return <>
    <VariantTokenList bindings={bindings} data={data} bindingPath={bindingPath} tracePath={path}
      select={select} selectSource={selectSource} />
    {upstreamCount > 0 && <details className="tr-panel tr-guide tr-disclosure" key={`${mode}:${path}:sources`}
      open={upstreamCount >= linearSources(bindingPath, data.graph).length}>
      <summary>{t('All sources', 'Усі джерела')} · {upstreamCount}</summary>
      <Chain key={path} path={path} graph={data.graph} related={upstream} uses={relations.uses} direction="upstream" select={selectSource} expanded />
    </details>}
    {(usageCount > 0 || currentUsage.length > 0) && <details className="tr-panel tr-guide tr-disclosure" key={`${mode}:${path}:usage`}>
      <summary>{t('Where this token is used', 'Де використовується токен')}</summary>
      <Usage entries={currentUsage} downstream={impact.get(path)} />
      {usageCount > 0 && <Chain path={path} graph={data.graph} related={downstream} uses={relations.uses} impact={impact} direction="downstream" select={selectSource} />}
    </details>}
  </>;
}

export function TokenSetsBrowser({ brand, theme, setBrand, setTheme }: {
  brand: BrandId; theme: ThemeId; setBrand: (brand: BrandId) => void; setTheme: (theme: ThemeId) => void;
}) {
  const { mode, data, relations } = useRelations(brand, theme);
  const [setChoice, setSetChoice] = useState('core');
  const [query, setQuery] = useState('');
  const [all, setAll] = useState(false);
  const [selection, setSelection] = useState('');
  const source = ['alias', 'component'].includes(setChoice) ? `${theme}/${setChoice}` : `${brand}/${setChoice}`;
  const filter = query.trim().toLowerCase();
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
  const downstream = useMemo(() => path && relations ? traceLevels(path, (id) => relations.downstream.get(id) ?? []) : [], [path, relations]);
  const upstream = useMemo(() => path && data ? traceLevels(path, (id) => data.graph[id]?.refs ?? []) : [], [path, data]);
  const impact = useMemo(() => path && relations ? indirectUsage(path, downstream, relations) : new Map<string, string[]>(), [path, relations, downstream]);
  const focusNode = useRef<HTMLElement>(null);

  function selectSet(set: string) {
    const [group, kind] = set.split('/');
    const product = BRANDS.find(({ id }) => id === group);
    if (product) setBrand(product.id);
    else if (group === 'default' || group === 'inverse') setTheme(group);
    setSetChoice(kind);
    setSelection('');
    setQuery('');
    setAll(false);
  }

  function selectToken(next: string) {
    setSelection(next);
    if (focusNode.current) jumpTo('tr-selected-token');
  }

  return <div className="tr tr-sets-browser">
    <Guide>{data?.revision && <p className="tr-note">{t('GitLab snapshot', 'Знімок GitLab')} · <a href={`https://git.slygods.com/ys/design/wanda-x/-/commit/${data.revision}`}>{data.revision}</a></p>}</Guide>
    <div id="tr-token-sets" tabIndex={-1} className="tr-browser">
      <TokenSets active={source} select={selectSet} />
      {data ? <TokenCatalog entries={entries} source={source} path={path || ''} search={query} all={all} setSearch={setQuery} setAll={setAll} select={selectToken} /> :
        <div className="tr-panel"><LoadingTokens failed={data === null} /></div>}
    </div>
    {path && token && relations && data && <>
      <section ref={focusNode} id="tr-selected-token" tabIndex={-1} className="tr-panel tr-focus" aria-label={t('Selected token', 'Вибраний токен')}>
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
      </section>
      <Chain key={`${mode}:${path}:out`} path={path} graph={data.graph} related={downstream} uses={relations.uses} impact={impact} direction="downstream" select={selectToken} />
      <Chain key={`${mode}:${path}:in`} path={path} graph={data.graph} related={upstream} uses={relations.uses} direction="upstream" select={selectToken} />
    </>}
  </div>;
}
