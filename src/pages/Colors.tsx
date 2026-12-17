import { catalog, tokensOf, type TokenInfo } from '../lib/tokens';
import { Canvas, Section, Swatches } from './parts';

const colors = (list: TokenInfo[]) => list.filter((t) => t.type === 'color');
const SCALES = ['accent1', 'accent2', 'accent3', 'success', 'warning', 'danger', 'info'];

export function Colors() {
  const aliasBg = colors(catalog.bg ?? []).filter((t) => t.layer === 'alias');
  const mapBg = colors(catalog.bg ?? []).filter((t) => t.layer === 'map');
  return (
    <>
      <h1>Кольори</h1>
      <p className="lead">
        Ланцюжок: <code>core</code> (13 насінних кольорів бренду, у коді не використовується) → <code>map</code> (шкали, пораховані
        модифікаторами) → <code>alias</code> (семантика: <code>tt</code>, <code>bg</code>, <code>br</code>) → <code>component</code> (
        <code>btn/*</code>…). Компоненти беруть кольори тільки з alias або свого component-простору.
      </p>
      <Canvas className="canvas--pad">
        <Section title="Текст (tt.*)" hint="Новий текстовий шар. Замінює deprecated text.default/brand/static і icon.*">
          <Swatches tokens={colors(tokensOf('tt'))} />
        </Section>
        <Section title="Фони (bg.*)">
          <Swatches tokens={aliasBg} />
        </Section>
        <Section title="Обведення (br.*)">
          <Swatches tokens={colors(tokensOf('br'))} />
        </Section>
      </Canvas>
      <Section title="Шкали бренду (map)" hint="Тільки для довідки. У компонентах напряму не використовуємо, лише через alias/component.">
        {['bg', 'fg', 'disabled'].map((g) => (
          <div key={g} className="scale">
            <h3>{g}</h3>
            <Swatches tokens={g === 'bg' ? mapBg : colors(tokensOf(g))} />
          </div>
        ))}
        {SCALES.map((g) => (
          <div key={g} className="scale">
            <h3>{g}</h3>
            <Swatches tokens={colors(tokensOf(g))} />
          </div>
        ))}
      </Section>
      <Section title="Кастомні кольори бренду (cstm.*)" hint="Фони лейауту, хедера, сайдбару, футера, градієнти карток і т. ін.">
        <Swatches tokens={colors(tokensOf('cstm'))} />
      </Section>
      <Section title="Градієнти (gradients.*)">
        <Swatches tokens={colors(tokensOf('gradients'))} />
      </Section>
    </>
  );
}
