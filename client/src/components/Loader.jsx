import { Loader2 } from 'lucide-react';

/**
 * Full-page loading spinner with gradient animation.
 */
export function PageLoader() {
  return (
    <div className="fixed inset-0 bg-gradient-to-br from-white via-gray-50 to-white dark:from-gray-950 dark:via-black dark:to-gray-900 z-50 flex items-center justify-center animate-fade-in">
      <div className="glass-card p-12 rounded-3xl shadow-2xl border-0 animate-float max-w-sm w-full mx-4 text-center backdrop-blur-3xl">
        <div className="w-24 h-24 mx-auto mb-6 rounded-3xl bg-gradient-to-br from-brand-400 via-brand-500 to-brand-600 flex items-center justify-center shadow-2xl animate-bounce-gentle">
          <Loader2 className="w-14 h-14 text-white drop-shadow-lg animate-spin-slow" />
        </div>
        <div className="space-y-2">
          <p className="text-xl font-bold bg-gradient-to-r from-brand-600 to-purple-500 bg-clip-text text-transparent animate-pulse">
            Loading CrowdSolvex
          </p>
          <p className="text-sm text-gray-500 dark:text-gray-400 animate-slide-up animation-delay-200">
            Preparing your coding adventure...
          </p>
        </div>
        <div className="mt-8 w-full bg-gradient-to-r from-brand-500/20 to-transparent h-2 rounded-full overflow-hidden">
          <div className="h-full bg-gradient-to-r from-brand-500 to-brand-600 rounded-full animate-progress-fill w-[75%]" />
        </div>
      </div>
    </div>
  );
}


/**
 * Inline small spinner for buttons and inline states.
 */
export function Spinner({ size = 'w-5 h-5', className = '', variant = 'default' }) {
  const variants = {
    default: 'text-brand-500',
    success: 'text-emerald-500',
    danger: 'text-red-500',
    warning: 'text-amber-500',
    pulse: 'animate-pulse-glow shadow-lg shadow-current/50'
  };

  return (
    <div className="flex items-center gap-1.5">
      <Loader2 className={`${size} animate-spin-slow ${variants[variant] || variants.default} drop-shadow-sm ${className}`} />
    </div>
  );
}


/**
 * Skeleton placeholder card.
 */
export function SkeletonCard() {
  return (
    <div className="glass-card p-6 skeleton-wave shadow-xl border-0 animate-float relative overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-r from-brand-500/5 to-transparent" />
      <div className="flex items-center gap-3 mb-4 relative z-10">
        <div className="w-10 h-10 skeleton rounded-2xl animate-pulse" />
        <div className="space-y-1 flex-1">
          <div className="h-4 w-24 skeleton rounded-full" />
          <div className="h-3 w-16 skeleton rounded-full" />
        </div>
      </div>
      <div className="h-7 w-4/5 skeleton rounded-xl mb-3 relative z-10" />
      <div className="space-y-2 mb-5 relative z-10">
        <div className="h-5 w-full skeleton rounded-lg" />
        <div className="h-4 w-5/6 skeleton rounded-lg" />
        <div className="h-4 w-3/4 skeleton rounded-lg opacity-80" />
      </div>
      <div className="flex items-center gap-3 mb-6 relative z-10">
        <div className="h-5 w-20 skeleton rounded-lg" />
        <div className="h-5 w-20 skeleton rounded-lg" />
        <div className="h-5 w-20 skeleton rounded-lg opacity-80" />
      </div>
      <div className="flex items-center justify-between pt-5 border-t border-gray-100/50 dark:border-gray-800/50 backdrop-blur-sm relative z-10">
        <div className="flex items-center gap-4">
          <div className="glass-card-hover p-2.5 rounded-xl skeleton-wave w-14 flex items-center gap-2">
            <div className="w-4 h-4 skeleton rounded-full" />
            <span className="h-3.5 w-8 skeleton rounded" />
          </div>
          <div className="glass-card-hover p-2.5 rounded-xl skeleton-wave w-14 flex items-center gap-2">
            <div className="w-4 h-4 skeleton rounded-full" />
            <span className="h-3.5 w-8 skeleton rounded" />
          </div>
          <div className="glass-card-hover p-2.5 rounded-xl skeleton-wave w-14 flex items-center gap-2">
            <div className="w-4 h-4 skeleton rounded-full" />
            <span className="h-3.5 w-8 skeleton rounded" />
          </div>
        </div>
        <div className="h-4 w-20 skeleton rounded-lg" />
      </div>
    </div>
  );
}


/**
 * Skeleton placeholder for solution card.
 */
export function SkeletonSolution() {
  return (
    <div className="glass-card p-5 animate-pulse">
      <div className="flex items-center gap-3 mb-3">
        <div className="w-8 h-8 skeleton rounded-full" />
        <div className="h-4 w-32 skeleton rounded" />
      </div>
      <div className="space-y-2 mb-4">
        <div className="h-4 w-full skeleton rounded" />
        <div className="h-4 w-full skeleton rounded" />
        <div className="h-4 w-1/2 skeleton rounded" />
      </div>
      <div className="flex items-center gap-3 pt-3 border-t border-gray-100 dark:border-gray-800">
        <div className="h-8 w-16 skeleton rounded-lg" />
        <div className="h-8 w-16 skeleton rounded-lg" />
      </div>
    </div>
  );
}
