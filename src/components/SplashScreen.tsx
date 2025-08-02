
import React, { useState, useEffect } from 'react';
import Logo from './Logo';

interface SplashScreenProps {
  onComplete: () => void;
}

const SplashScreen: React.FC<SplashScreenProps> = ({ onComplete }) => {
  const [isVisible, setIsVisible] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => {
      setIsVisible(false);
      setTimeout(onComplete, 500); // smooth transition
    }, 3000); // ⏱ 3 seconds (reduced from 5)

    return () => clearTimeout(timer);
  }, [onComplete]);

  return (
    <div
      className={`fixed inset-0 bg-gradient-to-br from-purple-900 via-purple-800 to-pink-800 flex items-center justify-center z-50 transition-opacity duration-500 ${
        isVisible ? 'opacity-100' : 'opacity-0'
      }`}
    >
      <div className="text-center animate-fade-in">
        <div className="animate-scale-in">
          <Logo size="lg" className="justify-center mb-6" />
        </div>

        {/* Platform Name + Beta */}
        <div className="text-white/80 text-lg animate-pulse">
          AI Content Generation Platform <span className="text-sm bg-white/10 text-white px-2 py-0.5 rounded ml-2">Beta</span>
        </div>

        {/* Under Development Message */}
        <div className="mt-2 text-sm text-white/70 font-medium">
          🚧 Under Development
        </div>

        {/* Footer */}
        <div className="mt-4 text-sm text-white/60">
          Built with Love & AI | Created by Sumit Kumar
        </div>
      </div>
    </div>
  );
};

export default SplashScreen;
