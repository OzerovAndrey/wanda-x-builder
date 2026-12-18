import { catalog, Scene } from '../figma/Scene';
import type { Entry } from '../components/Live/model';
export function Thumbnail({ entry }: { entry: Entry }) {
  const set = catalog[entry.id][0];
  return <Scene compact set={set} item={set.options[set.initial]} />;
}
