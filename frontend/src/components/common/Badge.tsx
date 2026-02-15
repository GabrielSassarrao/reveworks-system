import React from 'react';

type BadgeProps = {
  text: string;
  variant?: 'success' | 'warning' | 'danger' | 'neutral' | 'info';
};

export const Badge = ({ text, variant = 'neutral' }: BadgeProps) => {
  const styles = {
    success: 'bg-green-100 text-green-800 border-green-200',
    warning: 'bg-yellow-100 text-yellow-800 border-yellow-200',
    danger: 'bg-red-100 text-red-800 border-red-200',
    neutral: 'bg-gray-100 text-gray-800 border-gray-200',
    info: 'bg-blue-100 text-blue-800 border-blue-200',
  };

  return (
    <span className={`px-2 py-1 border rounded-md text-xs font-bold uppercase tracking-wider ${styles[variant]}`}>
      {text}
    </span>
  );
};