import { useEffect, useMemo, useRef, useState } from 'react';
import { t } from '../lib/i18n';
import { index } from '../lib/playgrounds';
import { indexRelations, loadTokenSnapshot, traceDependents, type RelationToken, type TokenSnapshot } from '../lib/tokenRelations';
import type { BrandId, ThemeId } from '../lib/tokens';
import { DocPage } from './DocPage';
import './token-relations.css';

const defaultPath = 'btn.accent.bg.start.default';
const initialResults = 4;
const pageSize = 8;
const componentNames = new Map(index.map(({ id, name }) => [id, name]));
const byName = (a: string, b: string) => a.localeCompare(b, 'en', { numeric: true });

function layerName(source: string) {
  switch (source.split('/').at(-1)) {
    case 'core': return t('Brand primitive', 'Примітив бренду');
    case 'map': return t('Brand scale', 'Шкала бренду');
    case 'custom': return t('Brand custom', 'Кастомний токен бренду');
    case 'alias': return t('Semantic token', 'Семантичний токен');
    case 'component': return t('Component token', 'Токен компонента');
    default: return source;
  }
}

function TokenValue({ token }: { token: RelationToken }) {
  return <span className="tr-value">
    {token.value && token.type === 'color' && CSS.supports('background', token.value) &&
      <span className="tr-swatch" style={{ background: token.value }} aria-hidden />}
    <span>{token.value ?? t('Value unavailable', 'Значення недоступне')}</span>
  </span>;
}

function Arrow() {
  return <span className="tr-arrow" aria-hidden>→</span>;
}

function RelatedTokens({ paths, graph, onSelect, empty }: {
  paths: string[];
  graph: TokenSnapshot['graph'];
  onSelect: (path: string) => void;
  empty: string;
}) {
  const [limit, setLimit] = useState(4);
  if (!paths.length) return <p className="tr-note">{empty}</p>;
  return <ul className="tr-nodes">
    {paths.slice(0, limit).map((path) => {
      const token = graph[path];
      return <li key={path}>{token ? <button type="button" className="tr-node" onClick={() => onSelect(path)}>
        <strong>{path}</strong>
        <TokenValue token={token} />
      </button> : <div className="tr-node"><strong>{path}</strong><span>{t('Missing reference', 'Відсутнє посилання')}</span></div>}</li>;
    })}
    {paths.length > limit && <li><button type="button" className="tr-action" onClick={() => setLimit(limit + pageSize)}>
      {t('Show more', 'Показати ще')} ({paths.length - limit})
    </button></li>}
  </ul>;
}

export function TokenRelations({ brand, theme }: { brand: BrandId; theme: ThemeId }) {
  const mode = `${brand}-${theme}`;
  const [loaded, setLoaded] = useState<{ mode: string; data: TokenSnapshot | null }>();
  const [query, setQuery] = useState('');
  const [scope, setScope] = useState('');
  const [limit, setLimit] = useState(initialResults);
  const focusNode = useRef<HTMLDivElement>(null);
  const [selection, setSelection] = useState(defaultPath);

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
  const choices = useMemo(() => {
    if (!relations) return [];
    const scopePaths = relations.components.find(({ id }) => id === scope)?.paths
      ?? relations.layouts.find(({ device }) => `home-${device}` === scope)?.paths;
    return relations.tokens.filter(([path, token]) => {
      if (scopePaths && !scopePaths.has(path)) return false;
      if (filter) return path.toLowerCase().includes(filter) || token.css?.includes(filter) || token.value?.toLowerCase() === filter;
      return !token.deprecated && Boolean(token.css || token.source.endsWith('/core'));
    }).sort(([a], [b]) => a === defaultPath ? -1 : b === defaultPath ? 1 : byName(a, b));
  }, [relations, scope, filter]);

  const path = data?.graph[selection] ? selection : choices[0]?.[0];
  const token = path ? data?.graph[path] : undefined;
  const affected = useMemo(() => path && relations ? traceDependents(path, relations.downstream) : new Set<string>(), [path, relations]);
  const affectedCss = useMemo(() => new Set([...affected].flatMap((name) => data?.graph[name]?.css ?? [])), [affected, data]);
  const componentImpact = relations?.components.filter(({ paths }) => [...paths].some((name) => affected.has(name))) ?? [];
  const layoutImpact = relations?.layouts.filter(({ paths }) => [...paths].some((name) => affected.has(name))) ?? [];
  const dependsOn = path ? (relations?.downstream.get(path) ?? []).slice().sort(byName) : [];

  function traverse(next: string) {
    setSelection(next);
    focusNode.current?.focus({ preventScroll: true });
  }

  function changeScope(next: string) {
    setScope(next);
    setQuery('');
    setLimit(initialResults);
    const paths = relations?.components.find(({ id }) => id === next)?.paths
      ?? relations?.layouts.find(({ device }) => `home-${device}` === next)?.paths;
    if (paths?.size) setSelection(paths.has(selection) ? selection : [...paths].sort(byName)[0]);
  }

  return <DocPage title={t('Token relationships', 'Зв’язки токенів')} intro={t(
    'Trace a value back to its source and see which components and layouts a change can affect.',
    'Простежте значення до його джерела й подивіться, на які компоненти та лейаути може вплинути зміна.',
  )} sections={[
    { id: 'map', title: t('Dependency map', 'Карта залежностей'), children: <div className="tr">
      <div className="tr-panel tr-browser">
        <div className="tr-filters">
          <label>{t('Find a token', 'Знайти токен')}
            <input type="search" value={query} placeholder={t('Token name or value', 'Назва або значення токена')} onChange={(event) => { setQuery(event.target.value); setLimit(initialResults); }} />
          </label>
          <label>{t('Component or layout', 'Компонент або лейаут')}
            <select value={scope} onChange={(event) => changeScope(event.target.value)}>
              <option value="">{t('All tokens', 'Усі токени')}</option>
              <optgroup label={t('Layouts', 'Лейаути')}>
                <option value="home-mobile">{t('Home · Mobile', 'Home · Мобільний')}</option>
                <option value="home-desktop">{t('Home · Desktop', 'Home · Десктоп')}</option>
              </optgroup>
              <optgroup label={t('Components', 'Компоненти')}>
                {[...componentNames].sort(([, a], [, b]) => byName(a, b)).map(([id, name]) => <option key={id} value={id}>{name}</option>)}
              </optgroup>
            </select>
          </label>
        </div>
        <p className="tr-note" aria-live="polite">{data === undefined ? t('Loading tokens…', 'Завантажуємо токени…') : data === null ? t('The token map could not load. Reload the page to retry.', 'Не вдалося завантажити карту токенів. Оновіть сторінку, щоб повторити спробу.') : choices.length ? `${t('Matching tokens', 'Знайдено токенів')} · ${choices.length}` : t('No matching tokens in this selection.', 'У цій вибірці немає токенів за запитом.')}</p>
        {choices.length > 0 && <ul className="tr-results">
          {choices.slice(0, limit).map(([name, item]) => <li key={name}>
            <button type="button" className="tr-node" aria-pressed={path === name} onClick={() => setSelection(name)}>
              <strong>{name}</strong><TokenValue token={item} />
            </button>
          </li>)}
        </ul>}
        {choices.length > limit && <button type="button" className="tr-action" onClick={() => setLimit(limit + pageSize)}>{t('Show more tokens', 'Показати ще токени')}</button>}
      </div>
      {path && token && data && <div className="tr-flow" aria-label={t('Direct token relationships', 'Прямі зв’язки токена')}>
        <div className="tr-panel tr-column">
          <h3>{t('Inputs', 'Джерела значення')} <span>{token.refs.length}</span></h3>
          <RelatedTokens key={`${path}:inputs`} paths={token.refs} graph={data.graph} onSelect={traverse} empty={t('This token has a literal value.', 'Цей токен містить власне значення.')} />
        </div>
        <Arrow />
        <div ref={focusNode} tabIndex={-1} className="tr-panel tr-column tr-focus" aria-live="polite">
          <h3>{t('Selected token', 'Вибраний токен')}</h3>
          <strong className="tr-path">{path}</strong>
          <TokenValue token={token} />
          <p className="tr-note">{layerName(token.source)} · {token.source}</p>
          {token.modifier && <p className="tr-note">{t('Modifier', 'Модифікатор')} · {token.modifier.type} {token.modifier.value} {token.modifier.color}</p>}
          {token.deprecated && <p className="tr-note">{t('Deprecated token', 'Застарілий токен')}</p>}
        </div>
        <Arrow />
        <div className="tr-panel tr-column">
          <h3>{t('Direct dependents', 'Прямі залежності')} <span>{dependsOn.length}</span></h3>
          <RelatedTokens key={`${path}:dependents`} paths={dependsOn} graph={data.graph} onSelect={traverse} empty={t('No other token references this one directly.', 'Прямих посилань з інших токенів немає.')} />
        </div>
      </div>}
    </div> },
    { id: 'impact', title: t('Impact of a change', 'Вплив зміни'), desc: t(
      'Includes bindings to the selected token and every token that depends on it.',
      'Враховує прив’язки до вибраного токена й усіх токенів, які від нього залежать.',
    ), children: path && token && data && <div className="tr tr-impact">
      <div className="tr-panel">
        <h3>{t('Figma component bindings', 'Прив’язки компонентів Figma')} <span>{componentImpact.length}</span></h3>
        <p className="tr-note">{t('Colour and stroke bindings in the exported variants.', 'Прив’язки кольорів і обводок в експортованих варіантах.')}</p>
        {componentImpact.length ? <ul className="tr-usage">{componentImpact.map(({ id, sets }) => <li key={id}>
          <a href={`#${id}`}>{componentNames.get(id) ?? id}</a>
          <span>{sets.filter(({ tokens }) => tokens.some((name) => affectedCss.has(name))).map(({ title }) => title).join(' · ')}</span>
        </li>)}</ul> : <p className="tr-note">{t('No matching bindings in the component export.', 'В експорті компонентів немає відповідних прив’язок.')}</p>}
      </div>
      <div className="tr-panel">
        <h3>{t('Home layout bindings', 'Прив’язки в лейаутах Home')} <span>{layoutImpact.length}</span></h3>
        <p className="tr-note">{t('Shared token bindings in the selected brand’s mobile and desktop exports.', 'Спільні прив’язки токенів у мобільному й десктопному експорті вибраного бренду.')}</p>
        {layoutImpact.length ? <ul className="tr-usage">{layoutImpact.map(({ device, layout, parts }) => <li key={device}>
          <a href={`#home-${device}`}>{device === 'mobile' ? t('Home · Mobile', 'Home · Мобільний') : t('Home · Desktop', 'Home · Десктопний')} · {layout}</a>
          <span>{parts.filter(({ tokens }) => tokens.some((name) => affectedCss.has(name))).map(({ title }) => title).join(' · ')}</span>
        </li>)}</ul> : <p className="tr-note">{t('No matching bindings in the Home exports.', 'В експорті Home немає відповідних прив’язок.')}</p>}
      </div>
      {data.revision && <p className="tr-note tr-source">{t('GitLab token snapshot', 'Знімок токенів із GitLab')} · <a href={`https://git.slygods.com/ys/design/wanda-x/-/commit/${data.revision}`}>{data.revision}</a></p>}
    </div> },
  ]} />;
}
