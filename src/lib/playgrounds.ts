import type { ComponentType } from 'react';
import index from '../generated/components.json';
import { ButtonPage } from '../pages/ButtonPage';
import { DividerPage } from '../pages/DividerPage';

export { index };

// IDs match docs/components/*.md.
export const playgrounds = new Map<string, ComponentType>([
  ['button', ButtonPage],
  ['divider', DividerPage],
]);
