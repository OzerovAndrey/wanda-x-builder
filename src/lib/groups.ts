import { index } from './playgrounds';
import type { CatalogSnapshot } from '../figma/catalogSync';

// Page order in WandaX, excluding product screens and separators.
const definitions = [
  [
    'ATOMS',
    'АТОМИ',
    'accordion badge button checkbox chip divider dropdown empty image input link list menu navigator progress radio scrollbar segmented spinner status switch timer tooltip',
  ],
  [
    'MOLECULES',
    'МОЛЕКУЛИ',
    'banner datepicker heading navigation notification modal quick-pay slider table tabs thumb',
  ],
  ['ORGANISMS', 'ОРГАНІЗМИ', 'account balance-details cards footer header layout sidebar section tabbar'],
];

const byId = new Map(index.map((item) => [item.id, item]));
export const groups = definitions.map(([en, uk, ids]) => ({
  en,
  uk,
  items: ids.split(' ').map((id) => {
    const item = byId.get(id);
    if (!item) throw Error('Missing or duplicate component: ' + id);
    byId.delete(id);
    return item;
  }),
}));
if (byId.size) throw Error('Ungrouped components: ' + [...byId.keys()].join(', '));

const originalIndex = index.slice();
export function setCatalogGroups(snapshot: CatalogSnapshot) {
  const originalNames = new Map(originalIndex.map((item) => [item.id, item]));
  const added = snapshot.entries.filter(({ id }) => !originalNames.has(id))
    .map(({ id, name, group }) => ({ group, item: { id, name, summary: '', sets: [] } }));
  for (const [group, [, , ids]] of definitions.entries()) {
    groups[group].items = [
      ...ids.split(' ').filter((id) => snapshot.catalog[id]?.length).map((id) => originalNames.get(id)!),
      ...added.filter((entry) => entry.group === group).map(({ item }) => item),
    ];
  }
  index.splice(0, index.length, ...groups.flatMap(({ items }) => items));
}
