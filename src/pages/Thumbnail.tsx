import { Button } from '../components/Button/Button';
import { Divider } from '../components/Divider/Divider';
import { Live } from '../components/Live/Live';
import { initial, setsFor, type Entry, type Values } from '../components/Live/model';
import { t } from '../lib/i18n';

const examples: Record<string, Values> = {
  switch: { Checked: 'True' },
  checkbox: { Checked: 'True' },
  radio: { Checked: 'True' },
  badge: { Text: '12' },
  chip: { State: 'Selected', '⬅️ Icon': 'true' },
  status: { Variant: 'Success', Style: 'Weak', Indicator: 'true' },
  modal: { Footer: 'true' },
  notification: { Description: 'true' },
  link: { Variant: 'Accent' },
};
const large = new Set([
  'datepicker',
  'sidebar',
  'layout',
  'cards',
  'dropdown',
  'section',
  'slider-and-banner',
  'footer',
]);
const medium = new Set([
  'empty',
  'quick-pay',
  'modal',
  'heading',
  'notification',
  'account',
  'balance-details',
  'table',
  'tabbar',
  'header',
  'thumb',
  'image',
  'menu',
  'scrollbar',
]);
export function Thumbnail({ entry }: { entry: Entry }) {
  const { id } = entry;
  if (id === 'button')
    return (
      <>
        <Button size="sm">{t('Deposit', 'Поповнити')}</Button>
        <Button size="sm" variant="secondary">
          {t('More', 'Детальніше')}
        </Button>
      </>
    );
  if (id === 'divider')
    return (
      <>
        <Divider />
        <Divider label={t('or', 'або')} />
      </>
    );
  const set = setsFor(entry)[0];
  const zoom = large.has(id) ? 0.46 : medium.has(id) ? 0.64 : 0.86;
  return (
    <div style={{ width: '90%', zoom }}>
      <Live id={id} part={set.title} values={{ ...initial(set), ...examples[id] }} />
    </div>
  );
}
