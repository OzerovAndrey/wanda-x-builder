import type { ComponentType } from 'react';
import index from '../generated/components.json';
import { ButtonPage } from '../pages/ButtonPage';
import { DividerPage } from '../pages/DividerPage';

export { index };

// Keep this order for sidebar navigation. IDs match docs/components/*.md.
export const playgrounds = new Map<string, ComponentType>([
  ['button', ButtonPage],
  ['divider', DividerPage],
]);

export const playgroundRoutes = Array.from(playgrounds, ([id, el]) => {
  const entry = index.find(item => item.id === id);
  if (!entry) throw Error(`Missing component documentation: ${id}`);
  return { id, label: () => entry.name, el };
});

const priority = ['input', 'badge', 'chip'];
const rank = (id: string) => priority.includes(id) ? priority.indexOf(id) : priority.length;
export const pending = index.filter(x => !playgrounds.has(x.id)).sort((a, b) => rank(a.id) - rank(b.id));
