import React from 'react';

export type ArabicTextProps = {
  children: React.ReactNode;
  as?: 'div' | 'span' | 'p';
  className?: string;
  style?: React.CSSProperties;
  align?: 'start' | 'center' | 'end';
};

/** RTL-safe text wrapper. Supply a licensed local font through style or a project stylesheet. */
export const ArabicText: React.FC<ArabicTextProps> = ({
  children, as = 'div', className, style, align = 'start',
}) => {
  const Tag = as;
  return <Tag dir="rtl" lang="ar" className={className}
    style={{direction:'rtl',unicodeBidi:'plaintext',textAlign:align,...style}}>
    {children}
  </Tag>;
};
