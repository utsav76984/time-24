import React from 'react';

export const Text = ({
  as: Component = 'p',
  size = 'base',
  weight,
  color,
  mono = false,
  children,
  className = '',
  ...props
}) => {
  const classNames = [
    size ? `body-${size}` : '',
    weight ? `font-${weight}` : '',
    color ? `text-${color}` : '',
    mono ? 'font-mono' : '',
    className,
  ].filter(Boolean).join(' ');

  return (
    <Component className={classNames} {...props}>
      {children}
    </Component>
  );
};
