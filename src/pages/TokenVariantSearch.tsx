import { useState } from 'react';
import { Scene, type Choice } from '../figma/Scene';
import { t } from '../lib/i18n';
import { index } from '../lib/playgrounds';
import type { VariantSelection, VariantSet } from '../lib/variantSearch';
import './token-variants.css';

const componentNames = new Map(index.map(({ id, name }) => [id, name]));

function VariantTile({ match, choice, selected, select, description }: {
  match: VariantSet; choice: Choice; selected?: string; select: (variant: VariantSelection) => void; description?: boolean;
}) {
  const properties = Object.entries(choice.props).map(([key, value]) => `${key} ${value}`).join(' · ');
  return <button type="button" className="tr-variant-tile" aria-label={`${match.set.title} · ${properties}`}
    aria-pressed={choice.id === selected} onClick={() => select({ component: match.component, set: match.set, choice })}>
    <span className="tr-variant-preview" aria-hidden><Scene set={match.set} item={choice} compact /></span>
    {description && <span>{properties || match.set.title}</span>}
  </button>;
}

function ButtonMatrix({ match, selected, select }: {
  match: VariantSet; selected?: string; select: (variant: VariantSelection) => void;
}) {
  const [limit, setLimit] = useState(2);
  const variants = [...new Set(match.choices.map(({ props }) => props.Variant))];
  return <>
    {variants.slice(0, limit).map((variant) => {
      const choices = match.choices.filter(({ props }) => props.Variant === variant);
      const states = ['Default', 'Hover', 'Active', 'Disabled'].filter((state) => choices.some(({ props }) => props.State === state));
      const groups = ['False', 'True'].flatMap((icon) => {
        const sizes = ['sm', 'md', 'lg'].filter((size) => choices.some(({ props }) => props.Size === size && props['Only Icon'] === icon));
        return sizes.length ? [{ icon, sizes }] : [];
      });
      return <div key={variant} className="tr-variant-matrix">
        <h3>{variant}</h3>
        <div className="tr-matrix-scroll"><table aria-label={`${match.set.title} · ${variant}`}>
          <colgroup span={1} />{groups.map(({ icon, sizes }) => <colgroup key={icon} span={sizes.length} />)}
          <thead>
            <tr><th scope="col" rowSpan={2}>{t('State', 'Стан')}</th>{groups.map(({ icon, sizes }) => <th key={icon} scope="colgroup" colSpan={sizes.length}>
              {icon === 'True' ? t('Icon only', 'Лише іконка') : t('Label', 'Підпис')}
            </th>)}</tr>
            <tr>{groups.flatMap(({ icon, sizes }) => sizes.map((size) => <th key={`${icon}-${size}`} scope="col">{size}</th>))}</tr>
          </thead>
          <tbody>{states.map((state) => <tr key={state}><th scope="row">{state}</th>{groups.flatMap(({ icon, sizes }) => sizes.map((size) => {
            const choice = choices.find(({ props }) => props.State === state && props.Size === size && props['Only Icon'] === icon);
            return <td key={`${icon}-${size}`}>{choice && <VariantTile match={match} choice={choice} selected={selected} select={select} />}</td>;
          }))}</tr>)}</tbody>
        </table></div>
      </div>;
    })}
    {variants.length > limit && <button type="button" className="tr-action" onClick={() => setLimit(limit + 2)}>{t('Show more Button variants', 'Показати ще варіанти Button')}</button>}
  </>;
}

function TileGrid({ match, selected, select }: {
  match: VariantSet; selected?: string; select: (variant: VariantSelection) => void;
}) {
  const [limit, setLimit] = useState(12);
  return <>
    <div className="tr-variant-grid">{match.choices.slice(0, limit).map((choice) => <VariantTile key={choice.id} match={match} choice={choice}
      selected={selected} select={select} description />)}</div>
    {match.choices.length > limit && <button type="button" className="tr-action" onClick={() => setLimit(limit + 12)}>{t('Show more variants', 'Показати ще варіанти')}</button>}
  </>;
}

export function TokenVariantResults({ results, selected, select }: {
  results: VariantSet[]; selected?: string; select: (variant: VariantSelection) => void;
}) {
  const [limit, setLimit] = useState(4);
  return <div className="tr-variant-results">
    {results.slice(0, limit).map((match, position) => {
      const previews = match.component === 'button' ? <ButtonMatrix match={match} selected={selected} select={select} /> :
        <TileGrid match={match} selected={selected} select={select} />;
      return results.length === 1 ? <div key={match.set.node}>{previews}</div> : <details className="tr-variant-set" key={match.set.node} open={position === 0}>
        <summary><strong>{match.set.title}</strong>{componentNames.get(match.component) !== match.set.title && <span>{componentNames.get(match.component)}</span>}
          <small>{match.choices.length} {t('variants', 'варіантів')}</small></summary>
        {previews}
      </details>;
    })}
    {results.length > limit && <button type="button" className="tr-action" onClick={() => setLimit(limit + 4)}>{t('Show more component sets', 'Показати ще набори компонентів')}</button>}
  </div>;
}
