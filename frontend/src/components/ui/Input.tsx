import React from 'react';

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  helperText?: string;
  icon?: React.ReactNode;
}

export function Input({ label, error, helperText, icon, className = '', ...props }: InputProps) {
  return (
    <div className="flex flex-col gap-1 w-full">
      {label && <label className="text-sm font-medium text-[#101828]">{label}</label>}
      <div className="relative flex items-center">
        {icon && <span className="absolute left-3 text-[#98A2B3] pointer-events-none">{icon}</span>}
        <input
          className={`w-full h-11 px-3 text-sm text-[#101828] bg-white border rounded-lg outline-none transition-all duration-150 placeholder:text-[#98A2B3] hover:border-[#D0D5DD] focus:border-[#F97316] focus:ring-2 focus:ring-[#F97316]/15 disabled:bg-[#F2F4F7] disabled:cursor-not-allowed disabled:opacity-70 ${error ? 'border-[#D92D20] focus:ring-[#D92D20]/15' : 'border-[#E4E7EC]'} ${icon ? 'pl-10' : ''} ${className}`}
          {...props}
        />
      </div>
      {error && <span className="text-xs text-[#D92D20]">{error}</span>}
      {helperText && !error && <span className="text-xs text-[#98A2B3]">{helperText}</span>}
    </div>
  );
}
