import { useState } from 'react';
import { t } from '../../lib/i18n';
import { Icon } from '../../icons';
import { CATALOGUE, STATIC, connectLibrary, disconnectLibrary, useConnecting, useLoadedLibraries } from '../../libraries';
import { FigmaError, getToken, setToken, clearRenderCache } from '../../libraries/figma';

const LINK = '__link__';

function explain(e: unknown) {
  const code = e instanceof FigmaError ? e.code : 'network';
  switch (code) {
    case 'auth':
      return t('Figma did not accept the token. Check it and try again.', 'Figma не прийняла токен. Перевірте його й спробуйте ще раз.');
    case 'not-found':
      return t('Figma file not found. Check the link and that your account can open it.', 'Файл у Figma не знайдено. Перевірте посилання і чи ваш акаунт має до нього доступ.');
    case 'empty':
      return t('This file has no published components. Publish it as a library in Figma first.', 'У файлі немає опублікованих компонентів. Спершу опублікуйте його як бібліотеку у Figma.');
    case 'rate':
      return t('Figma asks to slow down. Try again in a minute.', 'Figma просить зачекати. Спробуйте за хвилину.');
    default:
      return t('Could not reach Figma. Check your connection and try again.', 'Не вдалося звʼязатися з Figma. Перевірте зʼєднання й спробуйте ще раз.');
  }
}

/** Sidebar block: connect asset libraries; connected ones are listed with a check mark. */
export function LibraryPanel() {
  const loaded = useLoadedLibraries();
  const connecting = useConnecting();
  const [pending, setPending] = useState(''); // library waiting for a token or a link
  const [link, setLink] = useState('');
  const [token, setTok] = useState('');
  const [error, setError] = useState('');
  const [editToken, setEditToken] = useState(false);

  const options = [
    ...(loaded.some((l) => l.id === STATIC.id) ? [] : [{ id: STATIC.id, name: STATIC.name }]),
    ...CATALOGUE.filter((c) => !loaded.some((l) => l.id === c.fileKey)).map((c) => ({ id: c.fileKey, name: c.name })),
  ];
  const needsToken = pending !== '' && pending !== STATIC.id && !getToken();

  const go = async (id: string) => {
    setError('');
    if (id !== STATIC.id && !getToken()) return setPending(id);
    if (id === LINK && !link.trim()) return setPending(LINK);
    setPending('');
    try {
      await connectLibrary(id === LINK ? link.trim() : id);
      setLink('');
    } catch (e) {
      setError(explain(e));
      if (e instanceof FigmaError && e.code === 'auth') setEditToken(true);
      if (id === LINK) setPending(LINK);
    }
  };

  const saveToken = () => {
    if (!token.trim()) return;
    setToken(token);
    clearRenderCache();
    setTok('');
    setEditToken(false);
    if (pending && (pending !== LINK || link.trim())) go(pending);
  };

  return (
    <div className="shell__lib">
      <label htmlFor="lib-add">{t('Asset libraries', 'Бібліотеки асетів')}</label>
      <select
        id="lib-add"
        value=""
        onChange={(e) => {
          const v = e.target.value;
          e.target.value = '';
          v === LINK ? (setError(''), setPending(LINK)) : go(v);
        }}
      >
        <option value="" disabled>
          {t('Connect a library…', 'Підключити бібліотеку…')}
        </option>
        {options.map((o) => (
          <option key={o.id} value={o.id}>
            {o.name}
          </option>
        ))}
        <option value={LINK}>{t('Another Figma library by link…', 'Іншу бібліотеку Figma за посиланням…')}</option>
      </select>

      {pending === LINK && (
        <form className="lib-form" onSubmit={(e) => (e.preventDefault(), go(LINK))}>
          <input value={link} onChange={(e) => setLink(e.target.value)} placeholder="https://www.figma.com/design/…" aria-label={t('Figma library link', 'Посилання на бібліотеку у Figma')} autoFocus />
          <div className="lib-form__row">
            <button type="submit" className="lib-form__btn">{t('Connect', 'Підключити')}</button>
            <button type="button" className="lib-form__btn lib-form__btn--ghost" onClick={() => (setPending(''), setError(''))}>{t('Cancel', 'Скасувати')}</button>
          </div>
        </form>
      )}

      {(needsToken || editToken) && (
        <form className="lib-form" onSubmit={(e) => (e.preventDefault(), saveToken())}>
          <p className="lib-form__hint">
            {t('Libraries are read straight from Figma. Paste your Figma personal access token (Settings → Security, scope "File content: read"). It stays in this browser only.', 'Бібліотеки читаються напряму з Figma. Вставте свій персональний токен Figma (Settings → Security, право «File content: read»). Він зберігається лише в цьому браузері.')}
          </p>
          <input type="password" value={token} onChange={(e) => setTok(e.target.value)} placeholder="figd_…" aria-label={t('Figma token', 'Токен Figma')} autoFocus autoComplete="off" />
          <div className="lib-form__row">
            <button type="submit" className="lib-form__btn">{t('Save token', 'Зберегти токен')}</button>
            <button type="button" className="lib-form__btn lib-form__btn--ghost" onClick={() => (setPending(''), setEditToken(false), setError(''))}>{t('Cancel', 'Скасувати')}</button>
          </div>
        </form>
      )}

      {error && <p className="lib-error" role="alert">{error}</p>}

      {(loaded.length > 0 || connecting.size > 0) && (
        <ul className="lib-list" aria-label={t('Connected libraries', 'Підключені бібліотеки')}>
          {loaded.map((l) => (
            <li key={l.id}>
              <span className="lib-list__check" aria-hidden>
                <Icon name="check-mark" />
              </span>
              <span className="lib-list__text">
                <span className="lib-list__name">{l.name}</span>
                <span className="lib-list__meta">
                  {l.count} {l.kind === 'icons' ? t('icons', 'іконок') : t('images', 'зображень')} · {l.live ? t('live from Figma', 'напряму з Figma') : t('built in', 'вбудована')}
                </span>
              </span>
              <span className="lib-list__actions">
              {l.live && (
                <button type="button" className="lib-list__remove" onClick={() => go(l.id)} aria-label={t(`Refresh ${l.name}`, `Оновити ${l.name}`)} title={t('Refresh from Figma', 'Оновити з Figma')}>
                  <Icon name="reload" />
                </button>
              )}
              <button type="button" className="lib-list__remove" onClick={() => disconnectLibrary(l.id)} aria-label={t(`Disconnect ${l.name}`, `Відключити ${l.name}`)} title={t('Disconnect', 'Відключити')}>
                <Icon name="close" />
              </button>
              </span>
            </li>
          ))}
          {[...connecting].filter((k) => !loaded.some((l) => l.id === k)).map((k) => (
            <li key={k} className="is-busy">
              <span className="lib-list__spin" aria-hidden />
              <span className="lib-list__text">
                <span className="lib-list__name">{CATALOGUE.find((c) => c.fileKey === k)?.name ?? k}</span>
                <span className="lib-list__meta">{t('Connecting…', 'Підключення…')}</span>
              </span>
            </li>
          ))}
        </ul>
      )}
      {getToken() && !editToken && (
        <button type="button" className="lib-token" onClick={() => setEditToken(true)}>
          {t('Figma token saved · change', 'Токен Figma збережено · змінити')}
        </button>
      )}
    </div>
  );
}
