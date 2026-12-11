import { ButtonHTMLAttributes, ReactNode } from 'react';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'ghost';
  children: ReactNode;
}

export function Button({ variant = 'primary', children, className = '', ...props }: ButtonProps) {
  const baseStyles = "inline-flex items-center justify-center font-medium rounded-full transition-all duration-200 px-5 py-2.5 text-sm";
  
  const variants = {
    primary: "bg-brand-dark text-white hover:bg-opacity-90 shadow-sm",
    secondary: "bg-white text-app-textMain border border-app-border hover:bg-app-bg",
    ghost: "bg-transparent text-app-textMuted hover:text-app-textMain hover:bg-app-bg",
  };

  return (
    <button className={`${baseStyles} ${variants[variant]} ${className}`} {...props}>
      {children}
    </button>
  );
}