import React from 'react';
import './Button.css';

export const Button = React.forwardRef(({
  children,
  variant = 'primary',
  size = 'md',
  isLoading = false,
  disabled = false,
  fullWidth = false,
  iconLeft: IconLeft,
  iconRight: IconRight,
  className = '',
  type = 'button',
  ...props
}, ref) => {
  const classes = [
    'btn',
    `btn-${variant}`,
    `btn-${size}`,
    fullWidth ? 'btn-full-width' : '',
    isLoading ? 'btn-loading' : '',
    className,
  ].filter(Boolean).join(' ');

  return (
    <button
      ref={ref}
      type={type}
      className={classes}
      disabled={disabled || isLoading}
      aria-busy={isLoading}
      {...props}
    >
      {isLoading ? (
        <span className="btn-spinner" aria-hidden="true" />
      ) : (
        <>
          {IconLeft && <span className="btn-icon btn-icon-left">{React.isValidElement(IconLeft) ? IconLeft : <IconLeft size={size === 'sm' ? 14 : size === 'lg' ? 18 : 16} />}</span>}
          <span className="btn-content">{children}</span>
          {IconRight && <span className="btn-icon btn-icon-right">{React.isValidElement(IconRight) ? IconRight : <IconRight size={size === 'sm' ? 14 : size === 'lg' ? 18 : 16} />}</span>}
        </>
      )}
    </button>
  );
});

Button.displayName = 'Button';
