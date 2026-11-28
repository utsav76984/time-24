import React from 'react';

export const Heading = ({
  level = 2,
  children,
  weight,
  color,
  className = '',
  ...props
}) => {
  const isDisplay = typeof level === 'string' && level.startsWith('display');
  const Tag = isDisplay ? 'h1' : `h${level}`;
  
  const classNames = [
    isDisplay ? level : `h${level}`,
    weight ? `font-${weight}` : '',
    color ? `text-${color}` : '',
    className,
  ].filter(Boolean).join(' ');

  return (
    <Tag className={classNames} {...props}>
      {children}
    </Tag>
  );
};
