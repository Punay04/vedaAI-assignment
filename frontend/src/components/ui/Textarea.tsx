'use client';
import React, { useRef, useEffect } from 'react';

interface TextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  error?: string;
  helperText?: string;
  autoResize?: boolean;
  maxLength?: number;
  showCharCount?: boolean;
}

export function Textarea({ label, error, helperText, autoResize, maxLength, showCharCount, className = '', value, onChange, ...props }: TextareaProps) {
  const ref = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    if (autoResize && ref.current) {
      ref.current.style.height = 'auto';
      ref.current.style.height = ref.current.scrollHeight + 'px';
    }
  }, [value, autoResize]);

  const charCount = typeof value === 'string' ? value.length : 0;
  const isOver = maxLength ? charCount > maxLength : false;

  return (
    <div className="flex flex-col gap-1 w-full">
      {label && <label className="text-sm font-medium text-[#101828]">{label}</label>}
      <textarea
        ref={ref}
        value={value}
        onChange={onChange}
        className={`w-full px-3 py-3 text-sm text-[#101828] bg-white border rounded-lg outline-none transition-all duration-150 placeholder:text-[#98A2B3] hover:border-[#D0D5DD] focus:border-[#F97316] focus:ring-2 focus:ring-[#F97316]/15 min-h-[100px] font-[inherit] leading-normal ${autoResize ? 'resize-none overflow-hidden' : 'resize-y'} ${error ? 'border-[#D92D20]' : 'border-[#E4E7EC]'} ${className}`}
        maxLength={maxLength}
        {...props}
      />
      <div className="flex items-center justify-between gap-2">
        {error && <span className="text-xs text-[#D92D20]">{error}</span>}
        {helperText && !error && <span className="text-xs text-[#98A2B3]">{helperText}</span>}
        {showCharCount && (
          <span className={`text-xs ml-auto ${isOver ? 'text-[#D92D20]' : 'text-[#98A2B3]'}`}>
            {charCount}{maxLength ? `/${maxLength}` : ''}
          </span>
        )}
      </div>
    </div>
  );
}
