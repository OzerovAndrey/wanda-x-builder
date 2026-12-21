import { index } from './playgrounds';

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
