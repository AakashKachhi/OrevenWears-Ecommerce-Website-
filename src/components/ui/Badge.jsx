const variantStyles = {
  default: 'bg-surface-dark text-text-secondary',
  accent: 'bg-accent text-white',
  success: 'bg-success text-white',
  warning: 'bg-warning text-white',
  error: 'bg-error text-white',
  info: 'bg-info text-white',
  outline: 'bg-transparent border border-border text-text-secondary',
};

export default function Badge({
  children,
  variant = 'default',
  className = '',
}) {
  return (
    <span
      className={`
        inline-flex items-center px-2.5 py-0.5 text-[10px] font-bold tracking-widest uppercase rounded-sm
        ${variantStyles[variant]}
        ${className}
      `}
    >
      {children}
    </span>
  );
}
