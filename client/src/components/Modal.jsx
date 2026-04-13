import { useEffect } from 'react';
import { X } from 'lucide-react';

/**
 * Reusable modal overlay with glassmorphism backdrop.
 * Closes on Escape key and backdrop click.
 */
export default function Modal({ isOpen, onClose, title, children, maxWidth = 'max-w-lg' }) {
  // Close on Escape key
  useEffect(() => {
    if (!isOpen) return;
    const handler = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [isOpen, onClose]);

  // Prevent body scroll when open
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => { document.body.style.overflow = ''; };
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-6 md:p-8 animate-fade-in">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-gradient-to-b from-black/60 via-black/40 to-transparent backdrop-blur-md opacity-95 animate-scale-in"
        onClick={onClose}
      />


      {/* Panel */}
      <div className={`relative ${maxWidth} w-full mx-auto glass-card-hover shadow-2xl p-8 lg:p-10 animate-scale-in max-h-[95vh] overflow-y-auto max-w-4xl`}>
        {/* Decorative top gradient */}
        <div className="absolute -top-4 left-1/2 -translate-x-1/2 w-24 h-6 bg-gradient-to-r from-brand-400/60 to-cyan-500/60 rounded-full blur-xl opacity-80" />
        
        {/* Header */}
        <div className="flex items-center justify-between mb-8 relative z-10">
          <div className="flex items-center gap-3">
            <div className="w-3 h-3 bg-gradient-to-r from-emerald-400 to-emerald-500 rounded-full animate-pulse" />
            <h2 className="text-2xl lg:text-3xl font-black bg-gradient-to-r from-gray-900 via-brand-600 to-cyan-600 bg-clip-text text-transparent drop-shadow-lg">
              {title}
            </h2>
          </div>
          <button
            onClick={onClose}
            className="glass-card-hover p-3 rounded-2xl shadow-lg hover:shadow-brand-500/30 hover:scale-110 hover:rotate-3 transition-all duration-300 group relative overflow-hidden"
            title="Close modal"
          >
            <X className="w-6 h-6 text-gray-500 group-hover:text-brand-600 transition-colors drop-shadow-sm" />
            <span className="absolute inset-0 bg-gradient-to-r from-brand-500/30 rounded-2xl scale-0 group-hover:scale-100 transition-transform duration-300" />
          </button>
        </div>

        {/* Content */}
        <div className="relative z-10 space-y-6">
          {children}
        </div>
        
        {/* Decorative bottom shimmer */}
        <div className="absolute -bottom-4 left-1/2 -translate-x-1/2 w-32 h-4 bg-gradient-to-r from-brand-500/40 to-transparent rounded-full blur-xl opacity-70 animate-shimmer" />
      </div>
    </div>
  );
}

