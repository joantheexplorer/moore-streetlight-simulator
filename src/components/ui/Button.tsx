import type { ButtonHTMLAttributes } from 'react';

export type ButtonVariant =
  | 'primary'
  | 'secondary'
  | 'danger'
  | 'tab'
  | 'chip'
  | 'ghost';

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  active?: boolean;
}

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary: 'ui-btn ui-btn-primary',
  secondary: 'ui-btn ui-btn-secondary',
  danger: 'ui-btn ui-btn-danger',
  tab: 'ui-btn ui-btn-tab',
  chip: 'ui-btn ui-btn-chip',
  ghost: 'ui-btn ui-btn-ghost',
};

function Button({
  variant = 'secondary',
  active = false,
  type = 'button',
  className = '',
  ...rest
}: ButtonProps) {
  const variantClass = VARIANT_CLASSES[variant];
  const combinedClassName = className
    ? `${variantClass} ${className}`
    : variantClass;

  return (
    <button
      type={type}
      data-active={active ? 'true' : 'false'}
      className={combinedClassName}
      {...rest}
    />
  );
}

export default Button;
