import React from 'react';

type BadgeVariant = 'easy' | 'moderate' | 'challenging' | 'info' | 'success' | 'accent';

interface BadgeProps {
  variant?: BadgeVariant;
  children: React.ReactNode;
  className?: string;
}

const variantClasses: Record<BadgeVariant, string> = {
  easy: 'bg-[#ECFDF3] text-[#027A48]',
  moderate: 'bg-[#FFFAEB] text-[#B54708]',
  challenging: 'bg-[#FEF3F2] text-[#B42318]',
  info: 'bg-[#F2F4F7] text-[#344054]',
  success: 'bg-[#ECFDF3] text-[#027A48]',
  accent: 'bg-[#FFF7ED] text-[#F97316]',
};

export function Badge({ variant = 'info', children, className = '' }: BadgeProps) {
  return (
    <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium whitespace-nowrap ${variantClasses[variant]} ${className}`}>
      {children}
    </span>
  );
}
