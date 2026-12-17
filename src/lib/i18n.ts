export type Lang = 'en' | 'uk';

let current: Lang = 'en';
export const setLang = (l: Lang) => {
  current = l;
  document.documentElement.lang = l;
};
export const getLang = () => current;

/** Inline translation: t('Colors', 'Кольори'). English is the default UI language. */
export const t = (en: string, uk: string) => (current === 'uk' ? uk : en);
