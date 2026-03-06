import { useEffect, useState } from 'react';
import gymPointLogo from '@/assets/gympoint-logo.png';

export default function PageLoader({ onComplete }: { onComplete: () => void }) {
  const [progress, setProgress] = useState(0);
  const [hiding, setHiding] = useState(false);

  useEffect(() => {
    const steps = [
      { target: 30, delay: 200 },
      { target: 60, delay: 500 },
      { target: 85, delay: 800 },
      { target: 100, delay: 1200 },
    ];

    steps.forEach(({ target, delay }) => {
      setTimeout(() => setProgress(target), delay);
    });

    setTimeout(() => setHiding(true), 1600);
    setTimeout(() => onComplete(), 2200);
  }, [onComplete]);

  return (
    <div className={`loader-overlay ${hiding ? 'hidden' : ''}`}>
      {/* Animated background particles */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute top-1/4 left-1/4 w-64 h-64 bg-primary/10 rounded-full blur-[100px] floating" />
        <div className="absolute bottom-1/4 right-1/4 w-80 h-80 bg-secondary/10 rounded-full blur-[120px] floating-delayed" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-primary/5 rounded-full blur-[150px] floating-slow" />
      </div>

      <div className="relative z-10 flex flex-col items-center">
        {/* Logo with pulse ring */}
        <div className="relative mb-8">
          <div className="absolute inset-0 rounded-2xl bg-primary/20" style={{ animation: 'pulse-ring 1.5s ease-out infinite' }} />
          <div className="w-24 h-24 rounded-2xl gradient-primary flex items-center justify-center shadow-neon p-3">
            <img src={gymPointLogo} alt="GymPoint" className="w-full h-full object-contain" />
          </div>
        </div>

        {/* Brand name */}
        <h1 className="font-display text-3xl font-bold text-primary-foreground mb-2 tracking-tight">
          Gym<span className="text-gradient-neon">Point</span>
        </h1>
        <p className="text-sm text-primary-foreground/50 mb-8 tracking-widest uppercase">
          AI-Powered Gym Management
        </p>

        {/* Circular spinner */}
        <svg className="loader-spinner mb-4" viewBox="25 25 50 50">
          <circle cx="50" cy="50" r="20" fill="none" strokeWidth="3" />
        </svg>

        {/* Progress bar */}
        <div className="loader-bar">
          <div className="loader-bar-fill" style={{ width: `${progress}%` }} />
        </div>

        <p className="text-xs text-primary-foreground/40 mt-4 font-mono">
          {progress < 100 ? 'Loading GymPoint...' : 'Ready!'}
        </p>
      </div>
    </div>
  );
}
