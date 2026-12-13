import React from 'react';

export interface InputFieldProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label: string;
  error?: string;
}

export const InputField: React.FC<InputFieldProps> = ({
  label,
  error,
  id,
  className = '',
  required,
  ...props
}) => {
  const inputId = id || label.toLowerCase().replace(/[^a-z0-9]/g, '-');

  return (
    <div className="space-y-1">
      <label htmlFor={inputId} className="block text-xs font-bold text-[#202033]">
        {label}
      </label>
      <input
        id={inputId}
        required={required}
        className={`w-full px-3 py-2 border border-[#E9E5F1] rounded-[5px] text-xs font-medium focus:outline-none focus:border-[#5B21B6] focus:ring-1 focus:ring-[#5B21B6] bg-[#FAF9FD] transition-colors ${
          error ? 'border-red-500' : ''
        } ${className}`}
        {...props}
      />
      {error && <p className="text-[11px] text-red-500 font-bold mt-0.5">{error}</p>}
    </div>
  );
};

