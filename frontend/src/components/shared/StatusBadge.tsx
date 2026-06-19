import React from 'react';

type StatusType = 'Waiting' | 'Called' | 'In Consultation' | 'Completed' | 'Skipped';

interface StatusBadgeProps {
  status: StatusType;
  className?: string;
}

export default function StatusBadge({ status, className = '' }: StatusBadgeProps) {
  const styles: Record<StatusType, { bg: string; text: string; border: string; dot?: string }> = {
    'Waiting': {
      bg: 'bg-slate-500/10',
      text: 'text-slate-300',
      border: 'border-slate-700/60'
    },
    'Called': {
      bg: 'bg-teal-500/15',
      text: 'text-teal-400 font-semibold',
      border: 'border-teal-500/40',
      dot: 'bg-teal-400 animate-ping'
    },
    'In Consultation': {
      bg: 'bg-green-500/15',
      text: 'text-green-400 font-semibold',
      border: 'border-green-500/40',
      dot: 'bg-green-400 animate-pulse'
    },
    'Completed': {
      bg: 'bg-slate-800/50',
      text: 'text-slate-500',
      border: 'border-slate-800'
    },
    'Skipped': {
      bg: 'bg-amber-500/10',
      text: 'text-amber-400',
      border: 'border-amber-500/30'
    }
  };

  const current = styles[status] || styles['Waiting'];

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-3 py-1 text-xs rounded-full border ${current.bg} ${current.text} ${current.border} ${className}`}
    >
      {current.dot && (
        <span className="relative flex h-2 w-2">
          <span className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 ${current.dot}`}></span>
          <span className={`relative inline-flex rounded-full h-2 w-2 ${current.dot.split(' ')[0]}`}></span>
        </span>
      )}
      {status}
    </span>
  );
}
