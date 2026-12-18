import { index } from './playgrounds';

const definitions = [
  ['General', 'Загальні', 'button link'],
  ['Layout', 'Структура', 'divider footer header heading layout section sidebar'],
  ['Navigation', 'Навігація', 'dropdown menu navigation navigator scrollbar tabbar tabs'],
  ['Data Entry', 'Введення даних', 'checkbox chip datepicker input radio segmented switch'],
  ['Data Display', 'Відображення даних', 'accordion badge cards image list slider-and-banner table thumb timer'],
  ['Feedback', 'Зворотний зв’язок', 'empty modal notification progress spinner status tooltip'],
  ['Account & Payments', 'Акаунт і платежі', 'account balance-details quick-pay'],
];

const byId = new Map(index.map(item => [item.id, item]));
export const groups = definitions.map(([en, uk, ids]) => ({
  en, uk,
  items: ids.split(' ').map(id => {
    const item = byId.get(id);
    if (!item) throw Error('Missing or duplicate component: ' + id);
    byId.delete(id);
    return item;
  }),
}));
if (byId.size) throw Error('Ungrouped components: ' + [...byId.keys()].join(', '));
