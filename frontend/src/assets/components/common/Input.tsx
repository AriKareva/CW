import React from 'react';

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
}

const Input = React.forwardRef<HTMLInputElement, InputProps>(({ label, error, className = '', id, ...props }, ref) => {
  const inputId = id || `input-${Math.random().toString(36).substr(2, 9)}`;
  return (
    <div className="form-group">
      {label && <label htmlFor={inputId}>{label}</label>}
      <input ref={ref} id={inputId} className={`form-control ${className}`} {...props} />
      {error && <small style={{ color: 'var(--danger-color)' }}>{error}</small>}
    </div>
  );
});

Input.displayName = 'Input';
export default React.memo(Input);