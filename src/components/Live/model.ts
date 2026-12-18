import type index from '../../generated/components.json';

export type Entry = (typeof index)[number];
export type SetInfo = Entry['sets'][number];
export type Values = Record<string, string>;
export const choices = (row: string[]) => {
  const [name, type, options] = row;
  if (type !== 'variant') return [];
  if (name === 'Position' && options.startsWith('Top/Bottom'))
    return ['Top', 'Bottom']
      .flatMap((x) => ['Left', 'Center', 'Right'].map((y) => x + ' — ' + y))
      .concat('Left — Center', 'Right — Center');
  if (options === 'як у Input') return ['Default', 'Hover', 'Active', 'Filled', 'Error', 'Disabled'];
  if (options === '01–05') return ['01', '02', '03', '04', '05'];
  if (name === 'Position' && options.startsWith('8 '))
    return ['Top', 'Bottom']
      .flatMap((x) => ['Left', 'Center', 'Right'].map((y) => x + ' — ' + y))
      .concat('Left — Center', 'Right — Center');
  return options.split(' · ').map((s) => s.replace(/^(True|False) .+$/, '$1'));
};
export const initial = (set: SetInfo) =>
  Object.fromEntries(set.rows.map(([name, , , value]) => [name, value])) as Values;
export function setsFor(entry: Entry): SetInfo[] {
  return entry.sets.length
    ? entry.sets
    : [{ title: entry.name, node: '47531:173652', rows: [['Size', 'variant', '16 · 20 · 24 · 32 · 48', '24']] }];
}
export const sample: Values = {
  accordion: 'How does it work?',
  badge: '5',
  checkbox: 'Text',
  chip: 'Popular',
  input: 'Email',
  link: 'Learn more',
  radio: 'Text',
  switch: 'Text',
  status: 'Completed',
  tooltip: 'More information',
  heading: 'Popular games',
  notification: 'Changes saved',
  modal: 'Your details',
  empty: 'No results',
  'slider-and-banner': 'Welcome bonus',
  cards: 'Welcome bonus',
  timer: '01:45:20',
  image: 'Wanda-X',
  list: 'Favorites',
  dropdown: 'Choose a category',
  section: 'Popular games',
  sidebar: 'My account',
  account: 'Alex',
  header: 'Wanda-X',
  thumb: 'Wild Stars',
};
