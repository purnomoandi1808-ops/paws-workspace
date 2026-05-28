import { useState, useCallback, useEffect } from 'react';
import { X, Check, AlertCircle, Info } from 'lucide-react';

const toastTypes = {
  success: { icon: Check, color: 'text-green-400', border: 'border-green-900/50', bg: 'bg-green-900/20' },
  error: { icon: AlertCircle, color: 'text-red-400', border: 'border-red-900/50', bg: 'bg-red-900/20' },
  info: { icon: Info, color: 'text-blue-400', border: 'border-blue-900/50', bg: 'bg-blue-900/20' },
};

function Toast({ message, type = 'info', onClose }) {
  const config = toastTypes[type];
  const Icon = config.icon;

  useEffect(() => {
    const timer = setTimeout(onClose, 4000);
    return () => clearTimeout(timer);
  }, [onClose]);

  return (
    <div className={`flex items-center gap-3 px-4 py-3 rounded-xl border ${config.border} ${config.bg}
      animate-slide-up shadow-soft backdrop-blur-sm
    `}>
      <Icon className={`w-4 h-4 flex-shrink-0 ${config.color}`} />
      <span className="text-sm text-text-primary flex-1">{message}</span>
      <button onClick={onClose} className="text-text-muted hover:text-text-primary flex-shrink-0">
        <X className="w-3.5 h-3.5" />
      </button>
    </div>
  );
}

export default Toast;
