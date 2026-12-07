import React from 'react';
import { cn } from '../../utils/helpers';

interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: 'default' | 'success' | 'warning' | 'danger' | 'info' | 'purple' | 'outline';
  size?: 'sm' | 'md' | 'lg';
  dot?: boolean;
}

export const Badge = React.forwardRef<HTMLSpanElement, BadgeProps>(
  ({ className, variant = 'default', size = 'md', dot = false, children, ...props }, ref) => {
    const variants = {
      default: 'bg-charcoal-500/60 text-charcoal-100 border border-white/10',
      success: 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30',
      warning: 'bg-amber-500/20 text-amber-400 border border-amber-500/30',
      danger: 'bg-red-500/20 text-red-400 border border-red-500/30',
      info: 'bg-sky-500/20 text-sky-400 border border-sky-500/30',
      purple: 'bg-electric-purple/20 text-electric-purple border border-electric-purple/30',
      outline: 'bg-transparent text-charcoal-200 border border-white/20',
    };

    const sizes = {
      sm: 'px-2 py-0.5 text-xs',
      md: 'px-2.5 py-1 text-sm',
      lg: 'px-3 py-1.5 text-base',
    };

    return (
      <span
        ref={ref}
        className={cn(
          'inline-flex items-center gap-1.5 font-medium rounded-full',
          variants[variant],
          sizes[size],
          className
        )}
        {...props}
      >
        {dot && (
          <span
            className={cn(
              'w-1.5 h-1.5 rounded-full',
              variant === 'success' && 'bg-emerald-400',
              variant === 'warning' && 'bg-amber-400',
              variant === 'danger' && 'bg-red-400',
              variant === 'info' && 'bg-sky-400',
              variant === 'purple' && 'bg-electric-purple',
              variant === 'default' && 'bg-charcoal-300',
              variant === 'outline' && 'bg-charcoal-300',
            )}
          />
        )}
        {children}
      </span>
    );
  }
);

Badge.displayName = 'Badge';

interface StatusBadgeProps {
  status: 'locked' | 'available' | 'in-progress' | 'completed';
  showIcon?: boolean;
  className?: string;
}

export const StatusBadge: React.FC<StatusBadgeProps> = ({ status, showIcon = true, className }) => {
  const configs = {
    locked: { label: 'Locked', variant: 'default' as const },
    available: { label: 'Available', variant: 'info' as const },
    'in-progress': { label: 'In Progress', variant: 'purple' as const },
    completed: { label: 'Completed', variant: 'success' as const },
  };

  const config = configs[status];
  return (
    <Badge variant={config.variant} dot={showIcon} className={className}>
      {config.label}
    </Badge>
  );
};

interface DifficultyBadgeProps {
  difficulty: 'beginner' | 'intermediate' | 'advanced';
  showIcon?: boolean;
  className?: string;
}

export const DifficultyBadge: React.FC<DifficultyBadgeProps> = ({ difficulty, showIcon = true, className }) => {
  const configs = {
    beginner: { label: 'Beginner', variant: 'success' as const },
    intermediate: { label: 'Intermediate', variant: 'warning' as const },
    advanced: { label: 'Advanced', variant: 'danger' as const },
  };

  const config = configs[difficulty];
  return (
    <Badge variant={config.variant} dot={showIcon} className={className}>
      {config.label}
    </Badge>
  );
};

interface ResourceTypeBadgeProps {
  type: string;
  isFree: boolean;
  isFreemium: boolean;
}

export const ResourceTypeBadge: React.FC<ResourceTypeBadgeProps> = ({ type, isFree, isFreemium }) => {
  return (
    <div className="flex items-center gap-1.5">
      <Badge variant="outline" size="sm">
        {type.charAt(0).toUpperCase() + type.slice(1).replace('-', ' ')}
      </Badge>
      {isFree && !isFreemium && <Badge variant="success" size="sm" dot>Free</Badge>}
      {isFreemium && <Badge variant="warning" size="sm" dot>Freemium</Badge>}
      {!isFree && !isFreemium && <Badge variant="danger" size="sm" dot>Paid</Badge>}
    </div>
  );
};
