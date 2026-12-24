"use client";

import { useState, type ReactNode } from "react";
import { Eye, EyeOff } from "lucide-react";

interface PasswordFieldProps {
  id: string;
  label: string;
  value: string;
  placeholder: string;
  autoComplete: string;
  error?: string;
  showLabel: string;
  hideLabel: string;
  labelAction?: ReactNode;
  disabled?: boolean;
  required?: boolean;
  onChange: (nextValue: string) => void;
}

// Reusable password input with an accessible show/hide toggle button.
export function PasswordField({
  id,
  label,
  value,
  placeholder,
  autoComplete,
  error,
  showLabel,
  hideLabel,
  labelAction,
  disabled = false,
  required = false,
  onChange,
}: PasswordFieldProps) {
  const [visible, setVisible] = useState(false);

  return (
    <div>
      <div className="flex items-center justify-between gap-2">
        <label
          htmlFor={id}
          className="block text-sm font-semibold text-stone-800"
        >
          {label} <span className="text-crimson">*</span>
        </label>
        {labelAction}
      </div>
      <div className="relative mt-1.5">
        <input
          id={id}
          type={visible ? "text" : "password"}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          autoComplete={autoComplete}
          required={required}
          aria-invalid={Boolean(error)}
          disabled={disabled}
          className={`min-h-12 w-full rounded-lg border bg-white py-2.5 pl-3.5 pr-12 text-base text-stone-900 placeholder:text-stone-400 focus:outline-2 focus:outline-offset-0 focus:outline-forest disabled:opacity-60 ${
            error ? "border-crimson" : "border-stone-300"
          }`}
        />
        <button
          type="button"
          onClick={() => setVisible((prev) => !prev)}
          disabled={disabled}
          aria-label={visible ? hideLabel : showLabel}
          className="absolute inset-y-0 right-0 flex min-w-12 items-center justify-center rounded-r-lg text-stone-600 hover:text-forest focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-forest"
        >
          {visible ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
        </button>
      </div>
      {error && (
        <p role="alert" className="mt-1.5 text-sm font-medium text-crimson">
          {error}
        </p>
      )}
    </div>
  );
}
