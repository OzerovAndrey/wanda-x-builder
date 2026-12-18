import './divider.css';

export const variants = ['primary', 'secondary'] as const;
export const orientations = ['horizontal', 'vertical'] as const;
export interface DividerProps {
  variant?: typeof variants[number];
  orientation?: typeof orientations[number];
  label?: string;
}

export function Divider({variant = 'primary', orientation = 'horizontal', label}: DividerProps) {
  return <div className="wx-divider" data-variant={variant} role="separator"
    aria-orientation={orientation} aria-label={label || undefined}>{label}</div>;
}
