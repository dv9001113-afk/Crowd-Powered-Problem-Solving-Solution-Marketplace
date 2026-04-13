import { createContext, useContext, useState, useCallback } from 'react';
import { CheckCircle, XCircle, AlertTriangle, Info, X } from 'lucide-react';

const ToastContext = createContext(null);

let toastId = 0;

const ICONS = {
  success: <CheckCircle className="w-5 h-5 text-emerald-400 drop-shadow-lg animate-bounce-gentle" />,
  error: <XCircle className="w-5 h-5 text-red-400 drop-shadow-lg animate-pulse" />,
  warning: <AlertTriangle className="w-5 h-5 text-amber-400 drop-shadow-lg animate-ping" />,
  info: <Info className="w-5 h-5 text-brand-400 drop-shadow-lg animate-spin-slow" />,
};

const BG = {
  success: 'border-emerald-500/40 bg-gradient-to-r from-emerald-950/90 to-emerald-900/90 shadow-emerald-500/25',
  error: 'border-red-500/40 bg-gradient-to-r from-red-950/90 to-red-900/90 shadow-red-500/25',
  warning: 'border-amber-500/40 bg-gradient-to-r from-amber-950/90 to-amber-900/90 shadow-amber-500/25',
  info: 'border-brand-500/40 bg-gradient-to-r from-brand-950/90 to-brand-900/90 shadow-brand-500/25',
};


export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);

  const addToast = useCallback((message, type = 'info', duration = 5000) => {
    const id = ++toastId;
    setToasts((prev) => [...prev, { id, message, type, progress: 100 }]);
    
    const interval = setInterval(() => {
      setToasts((prev) => prev.map((toast) =>
        toast.id === id ? { ...toast, progress: Math.max(0, toast.progress - 2) } : toast
      ));
    }, 100);
    
    setTimeout(() => {
      clearInterval(interval);
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, duration);
  }, []);


  const toast = {
    success: (msg) => addToast(msg, 'success'),
    error: (msg) => addToast(msg, 'error'),
    warning: (msg) => addToast(msg, 'warning'),
    info: (msg) => addToast(msg, 'info'),
  };

  return (
    <ToastContext.Provider value={toast}>
      {children}

      {/* Toast Container */}
      <div className="fixed top-6 right-6 z-[9999] flex flex-col gap-3 max-w-md w-full pr-4 pointer-events-none">
        {toasts.map((t, index) => (
          <div
            key={t.id}
            className={`pointer-events-auto glass-card-hover shadow-2xl shadow-black/20 border-0 p-5 rounded-2xl text-white font-semibold text-base backdrop-blur-3xl animate-slide-down origin-top-right animate-pulse-glow ${BG[t.type]} relative overflow-hidden`}
            style={{ animationDelay: `${index * 0.1}s` }}
          >
            {/* Progress bar */}
            <div className="absolute bottom-0 left-0 h-1 bg-gradient-to-r from-transparent via-white/60 to-transparent">
              <div 
                className="h-full bg-gradient-to-r from-white to-transparent rounded-t-full shadow-lg" 
                style={{ width: `${t.progress}%` }}
              />
            </div>
            
            <div className="flex items-center gap-4 relative z-10">
              {ICONS[t.type]}
              <span className="flex-1 min-h-[1.25rem]">{t.message}</span>
              <button
                className="glass-card p-1.5 rounded-xl hover:scale-110 hover:rotate-180 transition-all duration-300 opacity-80 hover:opacity-100 ml-auto"
                onClick={() => setToasts((prev) => prev.filter((toast) => toast.id !== t.id))}
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            
            {/* Glow effect */}
            <div className="absolute inset-0 bg-gradient-to-r from-current/10 to-transparent rounded-2xl blur opacity-0 animate-pulse group-hover:opacity-100" />
          </div>
        ))}
      </div>

    </ToastContext.Provider>
  );
}

export const useToast = () => {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error('useToast must be used within ToastProvider');
  return ctx;
};
