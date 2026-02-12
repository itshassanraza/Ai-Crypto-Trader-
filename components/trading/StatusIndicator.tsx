'use client';

import { Circle, Loader2, AlertCircle, CheckCircle } from 'lucide-react';

type Status = 'idle' | 'loading' | 'success' | 'error';

interface StatusIndicatorProps {
  status: Status;
  message?: string;
  className?: string;
}

export function StatusIndicator({
  status,
  message,
  className = '',
}: StatusIndicatorProps) {
  const statusConfig = {
    idle: {
      icon: Circle,
      color: 'text-slate-400',
      bgColor: 'bg-slate-400/10',
      label: 'Ready',
    },
    loading: {
      icon: Loader2,
      color: 'text-blue-400',
      bgColor: 'bg-blue-400/10',
      label: 'Processing',
      animate: true,
    },
    success: {
      icon: CheckCircle,
      color: 'text-green-400',
      bgColor: 'bg-green-400/10',
      label: 'Success',
    },
    error: {
      icon: AlertCircle,
      color: 'text-red-400',
      bgColor: 'bg-red-400/10',
      label: 'Error',
    },
  };

  const config = statusConfig[status];
  const Icon = config.icon;

  return (
    <div
      className={`flex items-center gap-2 px-3 py-2 rounded-lg border ${config.bgColor} ${className}`}
    >
      <Icon
        className={`w-4 h-4 ${config.color} ${config.animate ? 'animate-spin' : ''}`}
      />
      <span className={`text-sm font-medium ${config.color}`}>
        {message || config.label}
      </span>
    </div>
  );
}
