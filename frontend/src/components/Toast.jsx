import React, { useEffect } from 'react';
import { CheckCircle2, AlertCircle, X } from 'lucide-react';

export const Toast = ({ id, message, type = 'success', onClose }) => {
  useEffect(() => {
    const timer = setTimeout(() => {
      onClose(id);
    }, 4000); // Auto close after 4 seconds
    return () => clearTimeout(timer);
  }, [id, onClose]);

  return (
    <div className={`toast toast-${type}`} role="alert" style={{ pointerEvents: 'auto' }}>
      <div className="toast-content">
        {type === 'success' ? (
          <CheckCircle2 className="toast-icon success" size={18} />
        ) : (
          <AlertCircle className="toast-icon error" size={18} />
        )}
        <span className="toast-message">{message}</span>
      </div>
      <button className="toast-close" onClick={() => onClose(id)} aria-label="Close notification">
        <X size={14} />
      </button>
    </div>
  );
};

export const ToastContainer = ({ toasts = [], onClose }) => {
  return (
    <div className="toast-container">
      {toasts.map((toast) => (
        <Toast key={toast.id} {...toast} onClose={onClose} />
      ))}
    </div>
  );
};
export default ToastContainer;
