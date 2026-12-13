import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatDuration(hours: number): string {
  if (hours < 1) {
    return `${Math.round(hours * 60)} min`;
  }
  if (hours < 24) {
    return `${hours}h`;
  }
  const days = Math.floor(hours / 24);
  const remainingHours = hours % 24;
  return remainingHours > 0 ? `${days}d ${remainingHours}h` : `${days}d`;
}

export function getCurrentStreak(streakDays = 0, lastActiveDate?: string): number {
  if (!lastActiveDate || streakDays <= 0) return 0;
  const last = Date.parse(lastActiveDate);
  const now = Date.parse(new Date().toISOString().slice(0, 10));
  if (Number.isNaN(last) || Number.isNaN(now)) return 0;
  const days = Math.floor((now - last) / 86_400_000);
  return days >= 0 && days <= 1 ? streakDays : 0;
}

export function formatDate(dateString: string): string {
  const date = new Date(dateString);
  return date.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

export function formatRelativeTime(dateString: string): string {
  const date = new Date(dateString);
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));
  const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
  const diffMinutes = Math.floor(diffMs / (1000 * 60));

  if (diffDays > 0) {
    return `${diffDays}d ago`;
  }
  if (diffHours > 0) {
    return `${diffHours}h ago`;
  }
  if (diffMinutes > 0) {
    return `${diffMinutes}m ago`;
  }
  return 'Just now';
}

export function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
}

export function getDifficultyColor(difficulty: string): string {
  switch (difficulty) {
    case 'beginner': return 'text-emerald-400 bg-emerald-400/10 border-emerald-400/20';
    case 'intermediate': return 'text-amber-400 bg-amber-400/10 border-amber-400/20';
    case 'advanced': return 'text-rose-400 bg-rose-400/10 border-rose-400/20';
    default: return 'text-charcoal-300 bg-charcoal-400/10 border-charcoal-400/20';
  }
}

export function getStatusColor(status: string): string {
  switch (status) {
    case 'completed': return 'text-emerald-400 bg-emerald-400/10 border-emerald-400/20';
    case 'in-progress': return 'text-electric-purple bg-electric-purple/10 border-electric-purple/20';
    case 'available': return 'text-sky-400 bg-sky-400/10 border-sky-400/20';
    case 'locked': return 'text-charcoal-300 bg-charcoal-400/10 border-charcoal-400/20';
    default: return 'text-charcoal-300 bg-charcoal-400/10 border-charcoal-400/20';
  }
}

export function getResourceTypeIcon(type: string): string {
  switch (type) {
    case 'documentation': return '📚';
    case 'course': return '🎓';
    case 'video': return '📺';
    case 'interactive': return '💻';
    case 'tutorial': return '📝';
    case 'practice': return '🏋️';
    case 'article': return '📄';
    case 'reference': return '📖';
    case 'book': return '📖';
    default: return '🔗';
  }
}

export function getResourceTypeLabel(type: string): string {
  return type.charAt(0).toUpperCase() + type.slice(1).replace('-', ' ');
}

export function debounce<T extends (...args: unknown[]) => unknown>(
  func: T,
  wait: number
): (...args: Parameters<T>) => void {
  let timeout: ReturnType<typeof setTimeout> | null = null;
  return (...args: Parameters<T>) => {
    if (timeout) clearTimeout(timeout);
    timeout = setTimeout(() => func(...args), wait);
  };
}

export function throttle<T extends (...args: unknown[]) => unknown>(
  func: T,
  limit: number
): (...args: Parameters<T>) => void {
  let inThrottle = false;
  return (...args: Parameters<T>) => {
    if (!inThrottle) {
      func(...args);
      inThrottle = true;
      setTimeout(() => (inThrottle = false), limit);
    }
  };
}

export function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max);
}

export function lerp(start: number, end: number, factor: number): number {
  return start + (end - start) * factor;
}

export function smoothStep(edge0: number, edge1: number, x: number): number {
  const t = clamp((x - edge0) / (edge1 - edge0), 0, 1);
  return t * t * (3 - 2 * t);
}