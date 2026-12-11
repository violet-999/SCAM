import React, { ReactNode } from 'react';

interface CardProps {
  children: ReactNode;
  className?: string;
}

export const Card: React.FC<CardProps> = ({ children, className = '' }) => {
  return (
    <div className={`bg-app-card rounded-3xl shadow-card p-6 border border-app-border/50 ${className}`}>
      {children}
    </div>
  );
};