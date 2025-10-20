
import React from 'react';

export const LoadingSpinner: React.FC = () => (
  <div className="flex items-center justify-center space-x-2">
    <div className="w-2.5 h-2.5 rounded-full bg-amber-300 animate-pulse [animation-delay:-0.3s]"></div>
    <div className="w-2.5 h-2.5 rounded-full bg-amber-300 animate-pulse [animation-delay:-0.15s]"></div>
    <div className="w-2.5 h-2.5 rounded-full bg-amber-300 animate-pulse"></div>
  </div>
);
