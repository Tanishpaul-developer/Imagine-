import React from 'react';

interface LoadingOverlayProps {
  message: string;
  subMessage?: string;
}

export const LoadingOverlay: React.FC<LoadingOverlayProps> = ({ message, subMessage }) => {
  return (
    <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-slate-900/80 backdrop-blur-sm">
      <div className="relative w-24 h-24 mb-6">
        <div className="absolute inset-0 border-4 border-slate-700 rounded-full"></div>
        <div className="absolute inset-0 border-4 border-t-accent-500 border-r-transparent border-b-transparent border-l-transparent rounded-full animate-spin"></div>
        <div className="absolute inset-2 border-4 border-t-brand-400 border-r-transparent border-b-transparent border-l-transparent rounded-full animate-spin-slow"></div>
      </div>
      <h3 className="text-xl font-bold text-white mb-2 animate-pulse">{message}</h3>
      {subMessage && <p className="text-slate-300 text-sm max-w-xs text-center">{subMessage}</p>}
    </div>
  );
};
