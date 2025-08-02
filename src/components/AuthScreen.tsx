
import React from 'react';
import { signInWithPopup } from 'firebase/auth';
import { auth, googleProvider } from '../config/firebase';
import { toast } from '@/hooks/use-toast';
import Logo from './Logo';

import { useState } from 'react';

const AuthScreen: React.FC = () => {
  const [agreedToTerms, setAgreedToTerms] = useState(false);
  const [agreedToPrivacy, setAgreedToPrivacy] = useState(false);

  const handleGoogleLogin = async () => {
    try {
      await signInWithPopup(auth, googleProvider);
      toast({
        title: "Welcome to Heartable!",
        description: "You've been granted 10 free credits to start creating.",
      });
    } catch (error) {
      console.error('Login error:', error);
      toast({
        title: "Login Failed",
        description: "Please try again later.",
        variant: "destructive",
      });
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-900 via-purple-800 to-pink-800 flex items-center justify-center p-4">
      <div className="bg-white/10 backdrop-blur-lg rounded-2xl p-8 max-w-md w-full border border-white/20">
        
      <div className="space-y-4 mb-6 text-sm text-white">
        <label className="flex items-center space-x-2">
          <input type="checkbox" checked={agreedToTerms} onChange={(e) => setAgreedToTerms(e.target.checked)} />
          <span>I agree to the <a href="/terms" target="_blank" className="underline text-blue-300">Terms & Conditions</a></span>
        </label>
        <label className="flex items-center space-x-2">
          <input type="checkbox" checked={agreedToPrivacy} onChange={(e) => setAgreedToPrivacy(e.target.checked)} />
          <span>I agree to the <a href="/privacy" target="_blank" className="underline text-blue-300">Privacy Policy</a></span>
        </label>
      </div>

      <div className="text-center mb-8">

          <Logo size="lg" className="justify-center mb-4" />
          <h1 className="text-3xl font-bold text-white mb-2">Welcome to Heartable</h1>
          <p className="text-white/80">
            AI Content Generation Platform
          </p>
          <p className="text-white/60 text-sm mt-2">
            Generate images, videos, music & more with AI
          </p>
        </div>

        <button
          onClick={handleGoogleLogin}
          className="w-full bg-white hover:bg-gray-100 text-gray-900 font-semibold py-3 px-4 rounded-lg transition-colors flex items-center justify-center space-x-3"
        >
          <svg className="w-5 h-5" viewBox="0 0 24 24">
            <path
              fill="currentColor"
              d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
            />
            <path
              fill="currentColor"
              d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
            />
            <path
              fill="currentColor"
              d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
            />
            <path
              fill="currentColor"
              d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
            />
          </svg>
          <span>Continue with Google</span>
        </button>

        <div className="mt-6 text-center text-white/60 text-sm">
          <p>🎁 Get 10 free credits after login</p>
          <p className="mt-2">Built with Love & AI | Created by <span className="text-white/80 font-medium">Sumit Kumar</span></p>
        </div>
      </div>
    </div>
  );
};

export default AuthScreen;
