import React from 'react';

interface SpinnerProps {
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

const sizeClasses: Record<string, string> = {
  sm: 'w-4 h-4 border-2',
  md: 'w-6 h-6 border-2',
  lg: 'w-9 h-9 border-3',
};

export function Spinner({ size = 'md', className = '' }: SpinnerProps) {
  return (
    <div
      className={`inline-block rounded-full border-transparent border-t-current border-l-current animate-spin ${sizeClasses[size]} ${className}`}
      style={{ borderStyle: 'solid' }}
      role="status"
      aria-label="Loading"
    />
  );
}
