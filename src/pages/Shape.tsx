import { tokensOf } from '../lib/tokens';
import { Canvas, Section, TokenTable, useValues } from './parts';

export function Shape() {
  const radii = [...tokensOf('borderRadius'), ...tokensOf('cstm').filter((t) => t.path.startsWith('cstm.borderRadius'))];
  const shadows = tokensOf('boxShadow');
  const r = useValues(radii);
  return (
    <>
      <h1>Радіуси, тіні, відступи</h1>
      <Section title="Радіуси">
        <Canvas className="canvas--pad shapes">
          {radii.map((t) => (
            <div key={t.name} className="shape">
              <div className="shape__box" style={{ borderRadius: `var(--${t.name})` }} />
              <code>{t.path}</code>
              <span className="muted mono">{r[t.name]}</span>
            </div>
          ))}
        </Canvas>
      </Section>
      <Section title="Тіні" hint="Усі boxShadow.* в alias досі посилаються на deprecated core.* — це борг у GitLab, позначено тегом.">
        <Canvas className="canvas--pad shapes">
          {shadows.map((t) => (
            <div key={t.name} className="shape">
              <div className="shape__box shape__box--card" style={{ boxShadow: `var(--${t.name})` }} />
              <code>{t.path}</code>
            </div>
          ))}
        </Canvas>
      </Section>
      <Section title="Обведення та відступи лейауту">
        <TokenTable tokens={[...tokensOf('borderWidth'), ...tokensOf('layout')]} />
      </Section>
    </>
  );
}
