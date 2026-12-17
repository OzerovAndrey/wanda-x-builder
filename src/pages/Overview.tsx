import { BRANDS } from '../lib/tokens';
import { Section } from './parts';

export function Overview() {
  return (
    <>
      <h1>Wanda-X Builder</h1>
      <p className="lead">
        Перший мінімальний прототип. Тут живуть компоненти дизайн-системи Wanda-X у коді: їхні варіанти, стани, властивості й
        правила використання, а також Foundations (кольори, шрифти, радіуси, тіні) для 4 брендів і 2 тем.
      </p>
      <Section title="Що вже є">
        <ul className="list">
          <li>Foundations: кольори, типографіка, радіуси/тіні/відступи. Значення беруться з токенів GitLab, не вручну.</li>
          <li>Компонент Button: пісочниця, матриця варіантів і станів, порівняння брендів, токени, правила.</li>
          <li>Перемикач бренду і теми вгорі змінює все одразу.</li>
        </ul>
      </Section>
      <Section title="Бренди">
        <table className="ttable">
          <thead>
            <tr>
              <th>Код</th>
              <th>Бренд</th>
              <th>Сайт</th>
            </tr>
          </thead>
          <tbody>
            {BRANDS.map((b) => (
              <tr key={b.id}>
                <td>
                  <b>{b.code}</b>
                </td>
                <td>{b.name}</td>
                <td className="muted">{b.site}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </Section>
      <Section title="Звідки токени">
        <p>
          Знімок токенів з GitLab <code>ys/design/wanda-x</code> (тільки читання) лежить у <code>tokens/</code>. Скрипт{' '}
          <code>scripts/build-tokens.mjs</code> через Style Dictionary і <code>@tokens-studio/sd-transforms</code> рахує модифікатори
          Tokens Studio (lighten/darken/alpha) і генерує CSS-змінні для кожної пари бренд × тема. Deprecated-токени (
          <code>core.*</code>, <code>override.*</code> та інші з <code>$deprecated</code>) у CSS не потрапляють.
        </p>
      </Section>
    </>
  );
}
