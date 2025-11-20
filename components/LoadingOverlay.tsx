import React, { useEffect, useState } from 'react';
import { LOADING_MESSAGES } from '../constants';

const LoadingOverlay: React.FC = () => {
  const [messageIndex, setMessageIndex] = useState(0);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const messageInterval = setInterval(() => {
      setMessageIndex((prev) => (prev + 1) % LOADING_MESSAGES.length);
    }, 2000);

    const progressInterval = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 95) return prev;
        return prev + (Math.random() * 5);
      });
    }, 500);

    return () => {
      clearInterval(messageInterval);
      clearInterval(progressInterval);
    };
  }, []);

  return (
    <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-black/90 backdrop-blur-md text-arch-text transition-all duration-500">
      <div className="w-full max-w-md px-8">
        {/* Logo Pulse */}
        <div className="flex justify-center mb-8">
          <div className="w-16 h-16 border-t-2 border-arch-accent rounded-full animate-spin opacity-80"></div>
        </div>

        {/* Text */}
        <h2 className="text-2xl font-serif text-center text-white mb-2 tracking-wider">
          ARCH<span className="text-arch-accent font-bold">GENIUS</span>
        </h2>
        <p className="text-arch-sub text-sm text-center h-6 font-mono uppercase tracking-widest transition-opacity duration-300">
          {LOADING_MESSAGES[messageIndex]}
        </p>

        {/* Progress Bar */}
        <div className="w-full h-0.5 bg-arch-border mt-8 overflow-hidden">
          <div 
            className="h-full bg-arch-accent transition-all duration-300 ease-out"
            style={{ width: `${progress}%` }}
          />
        </div>
        
        <div className="flex justify-between mt-2 text-xs text-arch-sub font-mono">
          <span>RENDERING</span>
          <span>{Math.floor(progress)}%</span>
        </div>
      </div>
    </div>
  );
};

export default LoadingOverlay;