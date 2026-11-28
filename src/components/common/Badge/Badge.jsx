import React from 'react';
import './Badge.css';

export const Badge = ({
  children,
  variant = 'violet',
  size = 'md',
  dot = false,
  className = '',
  ...props
}) => {
  const classes = [
    'badge',
    `badge-${variant}`,
    `badge-${size}`,
    className,
  ].filter(Boolean).join(' ');

  return (
    <span className={classes} {...props}>
      {dot && <span className="badge-dot" aria-hidden="true" />}
      <span className="badge-text">{children}</span>
    </span>
  );
};
