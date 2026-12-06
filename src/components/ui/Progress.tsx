import React from 'react';
import { cn } from '../../utils/helpers';

interface ProgressProps {
  value: number;
  max?: number;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  variant?: 'default' | 'purple' | 'success' | 'warning' | 'danger';
  showLabel?: boolean;
  label?: string;
  animated?: boolean;
  striped?: boolean;
  className?: string;
}

export const Progress: React.FC<ProgressProps> = ({
  value,
  max = 100,
  size = 'md',
  variant = 'default',
  showLabel = false,
  label,
  animated = false,
  striped = false,
  className,
}) => {
  const percentage = Math.min(Math.max((value / max) * 100, 0), 100);

  const variants = {
    default: 'bg-electric-purple',
    purple: 'bg-gradient-to-r from-electric-purple to-electric-violet',
    success: 'bg-emerald-500',
    warning: 'bg-amber-500',
    danger: 'bg-red-500',
  };

  const sizes = {
    sm: 'h-1',
    md: 'h-2',
    lg: 'h-3',
    xl: 'h-4',
  };

  return (
    <div className={cn('w-full rounded-full bg-charcoal-500/50 border border-white/10 overflow-hidden', className)}>
      <div
        className={cn(
          'rounded-full transition-all duration-500 ease-out',
          variants[variant],
          sizes[size],
          animated && 'animate-pulse',
          striped && 'bg-[linear-gradient(45deg,rgba(255,255,255,.15)_25%,transparent_25%,transparent_50%,rgba(255,255,255,.15)_50%,rgba(255,255,255,.15)_75%,transparent_75%,transparent)] bg-[size:1rem_1rem] animate-[shimmer_1s_linear_infinite]'
        )}
        style={{ width: `${percentage}%` }}
        role="progressbar"
        aria-valuenow={value}
        aria-valuemin={0}
        aria-valuemax={max}
        aria-label={label || `Progress: ${Math.round(percentage)}%`}
      />
      {showLabel && (
        <div className="flex justify-between mt-1.5 text-xs">
          <span className="text-charcoal-300">{label || 'Progress'}</span>
          <span className="text-electric-purple font-mono">{Math.round(percentage)}%</span>
        </div>
      )}
    </div>
  );
};

interface CircularProgressProps {
  value: number;
  max?: number;
  size?: number;
  strokeWidth?: number;
  variant?: 'default' | 'purple' | 'success' | 'warning' | 'danger';
  showValue?: boolean;
  className?: string;
  children?: React.ReactNode;
}

export const CircularProgress: React.FC<CircularProgressProps> = ({
  value,
  max = 100,
  size = 80,
  strokeWidth = 6,
  variant = 'default',
  showValue = true,
  className,
  children,
}) => {
  const percentage = Math.min(Math.max((value / max) * 100, 0), 100);
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (percentage / 100) * circumference;

  const variants = {
    default: 'stroke-electric-purple',
    purple: 'stroke-electric-purple',
    success: 'stroke-emerald-500',
    warning: 'stroke-amber-500',
    danger: 'stroke-red-500',
  };

  return (
    <div className={cn('relative inline-flex items-center justify-center', className)} style={{ width: size, height: size }}>
      <svg width={size} height={size} className="transform -rotate-90">
        <circle
          className="text-charcoal-500/50"
          strokeWidth={strokeWidth}
          stroke="currentColor"
          fill="none"
          r={radius}
          cx={size / 2}
          cy={size / 2}
        />
        <circle
          className={cn(
            'transition-all duration-700 ease-out',
            variants[variant],
            'stroke-linecap-round'
          )}
          strokeWidth={strokeWidth}
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          fill="none"
          r={radius}
          cx={size / 2}
          cy={size / 2}
        />
      </svg>
      <div className="absolute inset-0 flex items-center justify-center">
        {showValue ? (
          <span className="text-white font-bold text-lg">
            {Math.round(percentage)}%
          </span>
        ) : (
          children
        )}
      </div>
    </div>
  );
};

interface StepProgressProps {
  steps: { label: string; description?: string; status: 'completed' | 'current' | 'pending' }[];
  variant?: 'vertical' | 'horizontal';
  className?: string;
}

export const StepProgress: React.FC<StepProgressProps> = ({
  steps,
  variant = 'vertical',
  className,
}) => {
  if (variant === 'horizontal') {
    return (
      <div className={cn('flex items-center', className)}>
        {steps.map((step, index) => (
          <React.Fragment key={index}>
            <div className="flex items-center gap-2">
              <div
                className={cn(
                  'w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium transition-all',
                  step.status === 'completed' && 'bg-emerald-500 text-white',
                  step.status === 'current' && 'bg-electric-purple text-white ring-4 ring-electric-purple/30',
                  step.status === 'pending' && 'bg-charcoal-500/50 text-charcoal-300 border border-white/10'
                )}
              >
                {step.status === 'completed' ? '✓' : index + 1}
              </div>
              <div className="hidden sm:block text-left">
                <p className={cn('font-medium text-sm', step.status === 'pending' && 'text-charcoal-300')}>
                  {step.label}
                </p>
                {step.description && (
                  <p className="text-xs text-charcoal-400">{step.description}</p>
                )}
              </div>
            </div>
            {index < steps.length - 1 && (
              <div
                className={cn(
                  'w-12 h-0.5 mx-2',
                  step.status === 'completed' && 'bg-emerald-500',
                  step.status === 'current' && 'bg-electric-purple/50',
                  step.status === 'pending' && 'bg-white/10'
                )}
              />
            )}
          </React.Fragment>
        ))}
      </div>
    );
  }

  return (
    <div className={cn('space-y-6', className)}>
      {steps.map((step, index) => (
        <div key={index} className="flex gap-4">
          <div className="relative flex-shrink-0">
            <div
              className={cn(
                'w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium transition-all z-10',
                step.status === 'completed' && 'bg-emerald-500 text-white',
                step.status === 'current' && 'bg-electric-purple text-white ring-4 ring-electric-purple/30',
                step.status === 'pending' && 'bg-charcoal-500/50 text-charcoal-300 border border-white/10'
              )}
            >
              {step.status === 'completed' ? '✓' : index + 1}
            </div>
            {index < steps.length - 1 && (
              <div
                className={cn(
                  'absolute left-3.5 top-8 bottom-0 w-0.5',
                  step.status === 'completed' && 'bg-emerald-500',
                  step.status !== 'completed' && 'bg-white/10'
                )}
              />
            )}
          </div>
          <div className="flex-1 pt-1">
            <p className={cn('font-medium', step.status === 'pending' && 'text-charcoal-300')}>
              {step.label}
            </p>
            {step.description && (
              <p className="text-sm text-charcoal-400 mt-0.5">{step.description}</p>
            )}
          </div>
        </div>
      ))}
    </div>
  );
};