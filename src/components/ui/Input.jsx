import { forwardRef, useState } from 'react';

const variantStyles = {
  outlined: {
    base: 'bg-transparent border border-border',
    focus: 'focus:border-accent focus:ring-1 focus:ring-accent/30',
  },
  filled: {
    base: 'bg-surface-dark border border-transparent',
    focus: 'focus:border-accent focus:ring-1 focus:ring-accent/30 focus:bg-white',
  },
};

const Input = forwardRef(function Input(
  {
    label,
    id,
    name,
    type = 'text',
    placeholder,
    value,
    onChange,
    onBlur,
    error,
    helperText,
    variant = 'outlined',
    disabled = false,
    required = false,
    icon,
    iconPosition = 'left',
    suffix,
    className = '',
    ...props
  },
  ref
) {
  const [isFocused, setIsFocused] = useState(false);

  const styles = variantStyles[variant];
  const inputId = id || name;

  return (
    <div className={`w-full ${className}`}>
      {/* Label */}
      {label && (
        <label
          htmlFor={inputId}
          className="block text-sm font-medium text-primary mb-1.5 tracking-wide"
        >
          {label}
          {required && <span className="text-error ml-0.5">*</span>}
        </label>
      )}

      {/* Input Wrapper */}
      <div className="relative">
        {/* Icon Left */}
        {icon && iconPosition === 'left' && (
          <span
            className={`absolute left-3 top-1/2 -translate-y-1/2 transition-colors duration-200 ${
              isFocused ? 'text-accent' : 'text-text-muted'
            }`}
          >
            {icon}
          </span>
        )}

        {/* Input Field */}
        <input
          ref={ref}
          id={inputId}
          name={name}
          type={type}
          placeholder={placeholder}
          value={value}
          onChange={onChange}
          onBlur={(e) => {
            setIsFocused(false);
            onBlur?.(e);
          }}
          onFocus={() => setIsFocused(true)}
          disabled={disabled}
          required={required}
          className={`
            w-full px-4 py-3 text-sm text-primary placeholder:text-text-muted rounded-sm
            transition-all duration-300 outline-none
            ${styles.base}
            ${styles.focus}
            ${icon && iconPosition === 'left' ? 'pl-10' : ''}
            ${(icon && iconPosition === 'right') || suffix ? 'pr-10' : ''}
            ${error ? 'border-error focus:border-error focus:ring-error/30' : ''}
            ${disabled ? 'opacity-50 cursor-not-allowed bg-surface-dark' : ''}
          `}
          {...props}
        />

        {/* Icon Right */}
        {icon && iconPosition === 'right' && (
          <span
            className={`absolute right-3 top-1/2 -translate-y-1/2 transition-colors duration-200 ${
              isFocused ? 'text-accent' : 'text-text-muted'
            }`}
          >
            {icon}
          </span>
        )}

        {/* Suffix */}
        {suffix && (
          <span className="absolute right-3 top-1/2 -translate-y-1/2 text-text-muted text-sm">
            {suffix}
          </span>
        )}
      </div>

      {/* Error / Helper Text */}
      {(error || helperText) && (
        <p
          className={`mt-1.5 text-xs ${
            error ? 'text-error' : 'text-text-muted'
          }`}
        >
          {error || helperText}
        </p>
      )}
    </div>
  );
});

export default Input;
