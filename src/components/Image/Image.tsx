import placeholder from './placeholder.png';
import type { Values } from '../Live/model';

type ImageProps = {
  alt?: string;
  slot?: boolean;
  container?: string;
} & (
  | { kind: 'Single'; type?: 'Default' | 'only Shop' }
  | { kind: 'Multi'; position?: 'Center' | 'Right'; front?: boolean; back?: string }
);

// Figma 77815:182 and 77815:189 use fixed geometry and the same transparent fill.
export function Image(props: ImageProps) {
  const multi = props.kind === 'Multi';
  const width = multi ? 207 : props.type === 'only Shop' ? 235 : 160;
  const height = multi ? 88 : 160;
  const layer = (source?: string) => {
    const src = props.slot ? source : placeholder;
    return src ? (
      <img
        alt=""
        src={src}
        loading="lazy"
        draggable={false}
        style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover' }}
      />
    ) : null;
  };
  return (
    <div
      data-image-fill={props.slot ? undefined : "placeholder"}
      role={props.alt ? 'img' : undefined}
      aria-label={props.alt}
      style={{ position: 'relative', overflow: 'hidden', width, height, flex: 'none' }}
    >
      {layer(multi ? props.back : props.container)}
      {multi && props.front !== false && (
        <div
          style={{
            position: 'absolute',
            top: 0,
            height,
            width: height,
            right: props.position === 'Right' ? 0 : (width - height) / 2,
          }}
        >
          {layer(props.container)}
        </div>
      )}
    </div>
  );
}

export function imageProps(part: string, values: Values): ImageProps {
  const shared = { slot: values.Slot === 'True', container: values['↳ Container'] };
  return part === 'Image/Multi'
    ? {
        ...shared,
        kind: 'Multi',
        position: values.Position === 'Right' ? 'Right' : 'Center',
        front: values.Front !== 'false',
        back: values.Back,
      }
    : { ...shared, kind: 'Single', type: values.Type === 'only Shop' ? 'only Shop' : 'Default' };
}

export function imageCode(part: string, values: Values) {
  const p = imageProps(part, values);
  const fields =
    p.kind === 'Single' ? 'type="' + p.type + '"' : 'position="' + p.position + '" front={' + p.front + '}';
  const slots = p.slot
    ? ' slot' +
      (p.kind === 'Multi' ? ' back={backSrc}' : '') +
      (p.kind === 'Single' || p.front ? ' container={imageSrc}' : '')
    : '';
  return '<Image kind="' + p.kind + '" ' + fields + slots + ' />';
}
