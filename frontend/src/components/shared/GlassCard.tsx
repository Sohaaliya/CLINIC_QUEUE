import React from 'react';

interface GlassCardProps {
  children: React.ReactNode;
  className?: string;
  glow?: boolean;
  hoverable?: boolean;
  onClick?: () => void;
}

export default function GlassCard({ 
  children, 
  className = '', 
  glow = false, 
  hoverable = false, 
  onClick 
}: GlassCardProps) {
  return (
    <div
      onClick={onClick}
      className={`glass-card rounded-2xl p-6 ${glow ? 'glass-glow-teal' : ''} ${
        hoverable ? 'glass-card-hover' : ''
      } ${onClick ? 'cursor-pointer select-none' : ''} ${className}`}
    >
      {children}
    </div>
  );
}
