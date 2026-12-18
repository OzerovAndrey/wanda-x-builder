import { t } from '../lib/i18n';
import { useEffect, useState, type ReactNode } from 'react';

export interface DocSection {
  id: string;
  title: string;
  desc?: ReactNode;
  children: ReactNode;
}

/**
 * Documentation page layout (structure inspired by Ant Design docs):
 * title + intro, sections with a short description, and an "On this page" anchor list on the right.
 * Anchors scroll in place; the URL hash stays reserved for page routing.
 */
export function DocPage({ title, intro, sections }: { title: string; intro?: ReactNode; sections: DocSection[] }) {
  const [active, setActive] = useState(sections[0]?.id);

  useEffect(() => {
    const els = sections.map((s) => document.getElementById(`sec-${s.id}`)).filter(Boolean) as HTMLElement[];
    const io = new IntersectionObserver(
      (entries) => {
        const vis = entries.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (vis[0]) setActive(vis[0].target.id.replace('sec-', ''));
      },
      { root: document.querySelector('.shell__main'), rootMargin: '-80px 0px -60% 0px' },
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [sections]);

  const go = (id: string) => {
    document.getElementById(`sec-${id}`)?.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' });
    setActive(id);
  };

  return (
    <div className="doc">
      <article className="doc__main">
        <h1>{title}</h1>
        {intro && <p className="lead">{intro}</p>}
        {sections.map((s) => (
          <section className="doc__sec" id={`sec-${s.id}`} key={s.id}>
            <h2>{s.title}</h2>
            {s.desc && <p className="sec__hint">{s.desc}</p>}
            {s.children}
          </section>
        ))}
      </article>
      {sections.length > 1 && (
        <nav className="doc__toc" aria-label={t('On this page', 'На цій сторінці')}>
          <div className="doc__toc-title">{t('On this page', 'На цій сторінці')}</div>
          {sections.map((s) => (
            <button key={s.id} className={active === s.id ? 'is-on' : ''} onClick={() => go(s.id)}>
              {s.title}
            </button>
          ))}
        </nav>
      )}
    </div>
  );
}
