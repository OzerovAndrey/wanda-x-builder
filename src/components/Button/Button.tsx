import type { ButtonHTMLAttributes, ReactNode } from 'react';
import './Button.css';

/** Figma: Button › Variant. `static` = кнопка на зображеннях/банерах. */
export type ButtonVariant = 'accent' | 'primary' | 'secondary' | 'text' | 'link' | 'static';
/** Figma: Button › Size. */
export type ButtonSize = 'sm' | 'md' | 'lg';

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  /** Figma: ⬅️ Icon + ↳ 💠 */
  startIcon?: ReactNode;
  /** Figma: Icon ➡️ + ↳ 💠 */
  endIcon?: ReactNode;
  /** Figma: Only Icon = True. Передайте іконку в children і aria-label. */
  iconOnly?: boolean;
  /** Figma: Arrow (chevron-down для меню). */
  arrow?: boolean;
  /** Figma: Badge (Badge/Counter у куті). 0 не показується. */
  badge?: number;
}

const Chevron = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    <path d="m6 9 6 6 6-6" />
  </svg>
);

/**
 * Wanda-X Button. Стани Hover / Active / Disabled задаються CSS (:hover, :active, [disabled]),
 * а не пропсами. Усі кольори, розміри й шрифти беруться з токенів `btn/*`.
 */
export function Button({
  variant = 'accent',
  size = 'md',
  startIcon,
  endIcon,
  iconOnly = false,
  arrow = false,
  badge,
  className,
  children,
  type = 'button',
  ...rest
}: ButtonProps) {
  const cls = ['wx-btn', `wx-btn--${variant}`, `wx-btn--${size}`, iconOnly && 'wx-btn--icon-only', className]
    .filter(Boolean)
    .join(' ');
  // Structure mirrors Figma: root (paddingH, stroke, fill, effect) › Wrapper (gap) › icon/label/icon, then Arrow, Badge.
  return (
    <button type={type} className={cls} {...rest}>
      {iconOnly ? (
        <span className="wx-btn__icon">{children}</span>
      ) : (
        <span className="wx-btn__wrap">
          {startIcon && <span className="wx-btn__icon">{startIcon}</span>}
          {children != null && <span className="wx-btn__label">{children}</span>}
          {endIcon && <span className="wx-btn__icon">{endIcon}</span>}
        </span>
      )}
      {arrow && !iconOnly && (
        <span className="wx-btn__icon wx-btn__arrow">
          <Chevron />
        </span>
      )}
      {badge ? <span className="wx-btn__badge">{badge > 99 ? '99+' : badge}</span> : null}
    </button>
  );
}
