import { useEffect, useRef, useState } from 'react';
import { getToken, setToken } from '../libraries/figma';
import { t } from '../lib/i18n';
import { Icon } from '../icons';
import { catalogBaseline, readBindings, saveBindings, saveCatalog } from '../lib/catalogStorage';
import type { CatalogSnapshot } from '../figma/catalogSync';
import type { Change, Report, SyncProgress } from '../lib/designUpdates';
import './design-updates.css';

type State = { status: 'checking'; progress?: SyncProgress } | { status: 'done'; report: Report } | { status: 'error'; code: string; httpStatus?: number };
const kinds: Change['type'][] = ['added', 'updated', 'removed'];

function kindLabel(kind: Change['type']) {
  if (kind === 'added') return t('Added', 'Нові');
  if (kind === 'updated') return t('Updated', 'Оновлені');
  return t('Removed', 'Видалені');
}

function issue(code: string, figma: boolean, httpStatus?: number) {
  const name = figma ? 'Figma' : 'GitLab';
  if (code === 'http') return `${name} ${t('returned an error', 'повернув помилку')} HTTP ${httpStatus}.`;
  if (code === 'timeout') return figma
    ? t('Figma did not respond in time. Try again.', 'Фігма не відповіла вчасно. Спробуйте ще раз.')
    : t('GitLab did not respond in time. Check the VPN or compare a local export.', 'GitLab не відповів вчасно. Перевірте VPN або звірте локальний експорт.');
  if (code === 'auth') return figma
    ? httpStatus
      ? t('Figma rejected this token. Enter a token with access to WandaX and file_content:read.', 'Figma відхилила токен. Введіть токен із доступом до WandaX і правом file_content:read.')
      : t('A Figma token with access to WandaX and file_content:read is required.', 'Потрібен токен Figma з доступом до WandaX і правом file_content:read.')
    : t('Use a GitLab access token with read_api for ys/design/wanda-x.', 'Потрібен токен GitLab із правом read_api для ys/design/wanda-x.');
  if (code === 'rate') return t('The source is rate limiting requests. Try again later.', 'Джерело обмежило кількість запитів. Спробуйте пізніше.');
  if (code === 'storage') return t('The browser could not save the updated catalog.', 'Браузер не зміг зберегти оновлений каталог.');
  if (code === 'data') return t('The source returned an incomplete or invalid export.', 'Джерело повернуло неповний або некоректний експорт.');
  return figma ? t('Could not reach Figma.', 'Не вдалося зв’язатися з Figma.')
    : t('Could not reach GitLab from this browser. Check the VPN or choose a local export.', 'Не вдалося підключитися до GitLab із цього браузера. Перевірте VPN або виберіть локальний експорт.');
}

const progressLabels: Record<SyncProgress['stage'], () => string> = {
  connect: () => t('Connecting to Figma…', 'Підключення до Figma…'),
  discover: () => t('Finding components…', 'Шукаємо компоненти…'),
  variables: () => t('Reading token bindings…', 'Зчитуємо прив’язки токенів…'),
  components: () => t('Downloading components…', 'Завантажуємо компоненти…'),
  save: () => t('Applying changes in Builder…', 'Застосовуємо зміни в Builder…'),
};
function skippedReason(reason: string) {
  switch (reason) {
    case 'Unresolved color variable': return t('Figma color variable could not be resolved.', 'Не вдалося визначити змінну кольору Figma.');
    case 'Missing variants': return t('Figma returned no variants.', 'Figma не повернула варіанти.');
    case 'Missing layer geometry':
    case 'Missing vector paths':
    case 'Empty component': return t('Figma returned incomplete preview geometry.', 'Figma повернула неповну геометрію прев’ю.');
    default: return t('Figma did not return this component.', 'Figma не повернула цей компонент.');
  }
}
function SourceReport({ state, figma, openComponent }: { state: State; figma: boolean; openComponent?: () => void }) {
  if (state.status === 'checking') {
    if (!figma) return <p role="status">{t('Checking…', 'Перевіряємо…')}</p>;
    const { stage, done, total } = state.progress ?? { stage: 'connect' };
    const label = progressLabels[stage]();
    return <div className="design-check__progress">
      <p role="status">{label}{total ? ` ${done} / ${total}` : ''}</p>
      <progress aria-label={label} max={total || 1} value={total ? done : undefined} />
    </div>;
  }
  if (state.status === 'error') return <p role="status">{issue(state.code, figma, state.httpStatus)}</p>;
  const { report } = state;
  return <div className="design-check__report" aria-live="polite">
    {report.synced && <p>{t('Catalog synced in this browser.', 'Каталог синхронізовано в цьому браузері.')}</p>}
    {report.checked !== undefined && <p>{t('Components checked', 'Перевірено компонентів')} · {report.checked}</p>}
    {report.local ? <p>{t('Local export', 'Локальний експорт')} · {report.baseline}</p> : !figma && report.revision &&
      <p>GitLab <code>{report.revision}</code> · Builder <code>{report.baseline}</code></p>}
    {report.discoveryIncomplete && <p>{t('Discovery of new components was incomplete.', 'Пошук нових компонентів завершився не повністю.')}</p>}
    {report.skipped ? <details className="design-check__groups">
      <summary>{t('Could not sync', 'Не вдалося синхронізувати')} · {report.skipped}</summary>
      <ul>{report.skippedComponents?.map(({ node, name, reason }) => <li key={node}>
        <strong>{name}</strong><small>{skippedReason(reason)}</small>
      </li>)}</ul>
    </details> : null}
    {report.changes.length === 0 ? <p className="design-check__empty">{report.skipped || report.discoveryIncomplete
      ? t('No changes applied.', 'Змін не застосовано.')
      : t('No changes found.', 'Змін не знайдено.')}</p> :
      <div className="design-check__groups">{kinds.map((kind) => {
        const changes = report.changes.filter((change) => change.type === kind);
        if (!changes.length) return null;
        return <details key={kind} open={kind !== 'removed'}>
          <summary>{kindLabel(kind)} · {changes.length}</summary>
          <ul>{changes.map(({ name, detail, url, page, node }, index) => <li key={`${detail}:${name}:${index}`}>
            {page && node && kind !== 'removed'
              ? <a href={`#${page}?${new URLSearchParams({ set: node })}`} onClick={openComponent}>{name}</a>
              : url ? <a href={url} target="_blank" rel="noreferrer">{name}</a> : <strong>{name}</strong>}
            {detail && <small>{detail}</small>}
          </li>)}</ul>
        </details>;
      })}</div>}
  </div>;
}

export function DesignUpdates({ snapshot, onSync }: { snapshot?: CatalogSnapshot; onSync: (snapshot: CatalogSnapshot) => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const check = useRef<AbortController>(null);
  const localCheck = useRef(0);
  const [figmaToken, setFigmaToken] = useState('');
  const [figmaTokenStorage, setFigmaTokenStorage] = useState<'saved' | 'unavailable' | null>(null);
  const [bindingError, setBindingError] = useState(false);
  const [gitlabToken, setGitlabToken] = useState('');
  const [figma, setFigma] = useState<State>({ status: 'checking' });
  const [gitlab, setGitlab] = useState<State>({ status: 'checking' });

  useEffect(() => () => { check.current?.abort(); localCheck.current++; }, []);

  async function run(importedBindings?: Record<string, string>) {
    setBindingError(false);
    check.current?.abort();
    localCheck.current++;
    const enteredFigmaToken = figmaToken.trim();
    const token = enteredFigmaToken || getToken();
    if (enteredFigmaToken) {
      const saved = setToken(enteredFigmaToken);
      setFigmaTokenStorage(saved ? 'saved' : 'unavailable');
      if (saved) setFigmaToken('');
    } else {
      setFigmaTokenStorage(token ? 'saved' : null);
    }
    const next = new AbortController();
    check.current = next;
    setFigma({ status: 'checking' });
    setGitlab({ status: 'checking' });
    const reveal = (set: (state: State) => void) => (report: Report) => {
      if (!next.signal.aborted) set({ status: 'done', report });
    };
    const reject = (set: (state: State) => void) => (error: { code?: string; status?: number }) => {
      if (!next.signal.aborted) set({ status: 'error', code: error.code ?? 'network', httpStatus: error.status });
    };
    try {
      const { syncFigmaCatalog, checkGitlabTokens, CheckError } = await import('../lib/designUpdates');
      if (next.signal.aborted) return;
      const localId = localCheck.current;
      const setCurrentGitlab = (state: State) => { if (localId === localCheck.current) setGitlab(state); };
      await Promise.all([
        (async (): Promise<Report> => {
          const bindings = importedBindings ?? await readBindings().catch(() => undefined);
          next.signal.throwIfAborted();
          const result = await syncFigmaCatalog(token, next.signal, snapshot, bindings, (progress) => {
            if (!next.signal.aborted) setFigma({ status: 'checking', progress });
          });
          next.signal.throwIfAborted();
          const saved = { ...result.snapshot, baseline: await catalogBaseline() };
          if (saved.changes.length) {
            try { await saveCatalog(saved, next.signal); }
            catch { throw new CheckError('storage'); }
            onSync(saved);
          }
          return { checked: result.checked, skipped: result.skipped, discoveryIncomplete: result.discoveryIncomplete,
            synced: saved.changes.length > 0, changes: saved.changes, missingBindings: !!result.issues['Unresolved color variable'], skippedComponents: result.skippedComponents };
        })().then(reveal(setFigma), reject(setFigma)),
        checkGitlabTokens(gitlabToken.trim(), next.signal).then(reveal(setCurrentGitlab), reject(setCurrentGitlab)),
      ]);
    } catch {
      reject(setFigma)({ code: 'data' });
      reject(setGitlab)({ code: 'data' });
    }
  }

  async function importBindings(file: File) {
    try {
      const names: unknown = JSON.parse(await file.text());
      if (!names || typeof names !== 'object' || Array.isArray(names) || !Object.keys(names).length ||
        !Object.entries(names).every(([key, name]) => /^VariableID:[\w/:.-]+$/.test(key) && typeof name === 'string' && name.trim())) {
        throw new Error('Invalid variable export');
      }
      const bindings = names as Record<string, string>;
      await saveBindings(bindings);
      if (dialog.current?.open) void run(bindings);
    } catch { setBindingError(true); }
  }

  async function compareLocal(files: File[]) {
    const id = ++localCheck.current;
    setGitlab({ status: 'checking' });
    try {
      const { checkLocalTokens } = await import('../lib/designUpdates');
      const report = await checkLocalTokens(files);
      if (id === localCheck.current) setGitlab({ status: 'done', report });
    } catch {
      if (id === localCheck.current) setGitlab({ status: 'error', code: 'data' });
    }
  }

  return <>
    <button type="button" className="design-check-button" onClick={() => { dialog.current?.showModal(); void run(); }}>
      <Icon name="reload" size={16} aria-hidden />{t('Sync with design system', 'Синхронізація з системою')}
    </button>
    <dialog ref={dialog} className="design-check" aria-labelledby="design-check-title" onClose={() => {
      check.current?.abort();
      localCheck.current++;
      setFigmaToken('');
      setGitlabToken('');
    }}>
      <form onSubmit={(event) => { event.preventDefault(); void run(); }}>
        <header className="design-check__head">
          <h2 id="design-check-title">{t('Design system sync', 'Синхронізація з системою')}</h2>
          <button className="tool-btn" type="button" aria-label={t('Close', 'Закрити')} onClick={() => dialog.current?.close()}>
            <Icon name="close" size={18} />
          </button>
        </header>
        <div className="design-check__sources">
          <section aria-label="Figma">
            <h3>{t('Figma components', 'Компоненти Figma')}</h3>
            {figmaTokenStorage && <p role="status">{figmaTokenStorage === 'saved'
              ? t('Figma token saved in this browser.', 'Токен Figma збережено в цьому браузері.')
              : t('This browser blocked saving the Figma token.', 'Браузер заблокував збереження токена Figma.')}</p>}
            <SourceReport state={figma} figma openComponent={() => dialog.current?.close()} />
            <details open={figma.status === 'done' && figma.report.missingBindings}>
              <summary>{t('Figma variable map', 'Карта змінних Figma')}</summary>
              <label className="design-check__file">
                {t('Import once if your Figma token cannot read variable names.', 'Імпортуйте один раз, якщо токен Figma не має доступу до назв змінних.')}
                <input type="file" accept=".json,application/json" onChange={(event) => {
                  const file = event.target.files?.[0];
                  if (file) void importBindings(file);
                  event.target.value = '';
                }} />
              </label>
            </details>
            {bindingError && <p role="status">{t('Could not read or save the variable map.', 'Не вдалося прочитати або зберегти карту змінних.')}</p>}
            {((figma.status === 'error' && figma.code !== 'rate') || (figma.status === 'done' && figma.report.missingBindings)) && <label>
              Figma · <code>file_content:read</code>
              <input type="password" autoComplete="off" value={figmaToken} onChange={(event) => setFigmaToken(event.target.value)} />
            </label>}
          </section>
          <section aria-label="GitLab">
            <h3>{t('GitLab tokens', 'Токени GitLab')}</h3>
            <SourceReport state={gitlab} figma={false} />
            {gitlab.status === 'error' && <label>
              GitLab · <code>read_api</code>
              <input type="password" autoComplete="off" value={gitlabToken} onChange={(event) => setGitlabToken(event.target.value)} />
            </label>}
            <label className="design-check__file">
              {t('Compare a local token export', 'Звірити локальний експорт токенів')}
              <input type="file" webkitdirectory="" onChange={(event) => {
                const files = Array.from(event.target.files ?? []);
                if (files.length) void compareLocal(files);
                event.target.value = '';
              }} />
            </label>
          </section>
        </div>
        <button type="submit" className="design-check-button" disabled={figma.status === 'checking'}>
          {figma.status === 'checking' ? t('Syncing…', 'Синхронізуємо…') : t('Sync again', 'Синхронізувати ще раз')}
        </button>
      </form>
    </dialog>
  </>;
}
