import { useEffect, useRef, useState } from 'react';
import { getToken, setToken } from '../libraries/figma';
import { t } from '../lib/i18n';
import { Icon } from '../icons';
import type { Change, Report } from '../lib/designUpdates';
import './design-updates.css';

type State = { status: 'checking' } | { status: 'done'; report: Report } | { status: 'error'; code: string; httpStatus?: number };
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
  if (code === 'data') return t('The source returned an incomplete or invalid export.', 'Джерело повернуло неповний або некоректний експорт.');
  return figma ? t('Could not reach Figma.', 'Не вдалося зв’язатися з Figma.')
    : t('Could not reach GitLab from this browser. Check the VPN or choose a local export.', 'Не вдалося підключитися до GitLab із цього браузера. Перевірте VPN або виберіть локальний експорт.');
}

function SourceReport({ state, figma }: { state: State; figma: boolean }) {
  if (state.status === 'checking') return <p role="status">{t('Checking…', 'Перевіряємо…')}</p>;
  if (state.status === 'error') return <p role="status">{issue(state.code, figma, state.httpStatus)}</p>;
  const { report } = state;
  return <div className="design-check__report" aria-live="polite">
    {report.checked !== undefined && <p>{t('Components checked', 'Перевірено компонентів')} · {report.checked}</p>}
    {report.local ? <p>{t('Local export', 'Локальний експорт')} · {report.baseline}</p> : !figma && report.revision &&
      <p>GitLab <code>{report.revision}</code> · Builder <code>{report.baseline}</code></p>}
    {report.discoveryIncomplete && <p>{t('Discovery of new components was incomplete.', 'Пошук нових компонентів завершився не повністю.')}</p>}
    {report.skipped ? <p>{t('Could not fully check', 'Не вдалося повністю перевірити')} · {report.skipped}</p> : null}
    {report.changes.length === 0 ? <p className="design-check__empty">{t('No changes found in the checked data.', 'У перевірених даних змін не знайдено.')}</p> :
      <div className="design-check__groups">{kinds.map((kind) => {
        const changes = report.changes.filter((change) => change.type === kind);
        if (!changes.length) return null;
        return <details key={kind} open={kind !== 'removed'}>
          <summary>{kindLabel(kind)} · {changes.length}</summary>
          <ul>{changes.map(({ name, detail, url }, index) => <li key={`${detail}:${name}:${index}`}>
            {url ? <a href={url} target="_blank" rel="noreferrer">{name}</a> : <strong>{name}</strong>}
            {detail && <small>{detail}</small>}
          </li>)}</ul>
        </details>;
      })}</div>}
  </div>;
}

export function DesignUpdates() {
  const dialog = useRef<HTMLDialogElement>(null);
  const check = useRef<AbortController>(null);
  const localCheck = useRef(0);
  const [figmaToken, setFigmaToken] = useState('');
  const [figmaTokenStorage, setFigmaTokenStorage] = useState<'saved' | 'unavailable' | null>(null);
  const [gitlabToken, setGitlabToken] = useState('');
  const [figma, setFigma] = useState<State>({ status: 'checking' });
  const [gitlab, setGitlab] = useState<State>({ status: 'checking' });

  useEffect(() => () => { check.current?.abort(); localCheck.current++; }, []);

  async function run() {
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
      const { checkFigmaUpdates, checkGitlabTokens } = await import('../lib/designUpdates');
      if (next.signal.aborted) return;
      const localId = localCheck.current;
      const setCurrentGitlab = (state: State) => { if (localId === localCheck.current) setGitlab(state); };
      await Promise.all([
        checkFigmaUpdates(token, next.signal).then(reveal(setFigma), reject(setFigma)),
        checkGitlabTokens(gitlabToken.trim(), next.signal).then(reveal(setCurrentGitlab), reject(setCurrentGitlab)),
      ]);
    } catch {
      reject(setFigma)({ code: 'data' });
      reject(setGitlab)({ code: 'data' });
    }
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
      <Icon name="reload" size={16} aria-hidden />{t('Check for updates', 'Перевірити оновлення')}
    </button>
    <dialog ref={dialog} className="design-check" aria-labelledby="design-check-title" onClose={() => {
      check.current?.abort();
      localCheck.current++;
      setFigmaToken('');
      setGitlabToken('');
    }}>
      <form onSubmit={(event) => { event.preventDefault(); void run(); }}>
        <header className="design-check__head">
          <h2 id="design-check-title">{t('Design system updates', 'Оновлення дизайн-системи')}</h2>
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
            <SourceReport state={figma} figma />
            {figma.status === 'error' && figma.code !== 'rate' && <label>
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
        <button type="submit" className="design-check-button">
          {t('Check again', 'Перевірити ще раз')}
        </button>
      </form>
    </dialog>
  </>;
}
