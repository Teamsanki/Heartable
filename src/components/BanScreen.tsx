
import React from 'react';
import { Shield, LogOut, Clock, AlertTriangle } from 'lucide-react';
import { signOut } from 'firebase/auth';
import { auth } from '../config/firebase';
import { toast } from '@/hooks/use-toast';
import Logo from './Logo';

interface BanScreenProps {
  banData: {
    reason: string;
    bannedAt: number;
    banDuration?: string;
    banExpiresAt?: number;
  };
}

const BanScreen: React.FC<BanScreenProps> = ({ banData }) => {
  const handleLogout = async () => {
    try {
      await signOut(auth);
      toast({
        title: "Logged out successfully",
        description: "Try logging in with a different account.",
      });
    } catch (error) {
      toast({
        title: "Logout failed",
        description: "Please try again.",
        variant: "destructive",
      });
    }
  };

  const formatDate = (timestamp: number) => {
    return new Date(timestamp).toLocaleString();
  };

  const isBanExpired = () => {
    if (!banData.banExpiresAt) return false;
    return Date.now() > banData.banExpiresAt;
  };

  const getRemainingTime = () => {
    if (!banData.banExpiresAt) return null;
    const remaining = banData.banExpiresAt - Date.now();
    if (remaining <= 0) return null;
    
    const days = Math.floor(remaining / (1000 * 60 * 60 * 24));
    const hours = Math.floor((remaining % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
    const minutes = Math.floor((remaining % (1000 * 60 * 60)) / (1000 * 60));
    
    if (days > 0) return `${days} days, ${hours} hours`;
    if (hours > 0) return `${hours} hours, ${minutes} minutes`;
    return `${minutes} minutes`;
  };

  const remainingTime = getRemainingTime();

  return (
    <div className="min-h-screen bg-gradient-to-br from-red-900 via-red-800 to-gray-900 flex items-center justify-center p-4">
      <div className="bg-gray-800/90 backdrop-blur-lg rounded-2xl p-8 max-w-md w-full border border-red-500/50 shadow-2xl">
        <div className="text-center mb-8">
          <Logo size="lg" className="justify-center mb-4" />
          <div className="w-20 h-20 bg-red-500/20 rounded-full flex items-center justify-center mx-auto mb-4">
            <Shield className="text-red-400" size={40} />
          </div>
          <h1 className="text-3xl font-bold text-white mb-2">Account Banned</h1>
          <p className="text-red-300">
            Your account has been suspended
          </p>
        </div>

        <div className="bg-red-900/30 border border-red-500/50 rounded-lg p-4 mb-6">
          <div className="flex items-start space-x-3">
            <AlertTriangle className="text-red-400 mt-1" size={20} />
            <div>
              <h3 className="text-white font-semibold mb-2">Ban Details</h3>
              <div className="space-y-2 text-sm">
                <div>
                  <span className="text-gray-300">Reason: </span>
                  <span className="text-white">{banData.reason}</span>
                </div>
                <div>
                  <span className="text-gray-300">Banned on: </span>
                  <span className="text-white">{formatDate(banData.bannedAt)}</span>
                </div>
                {banData.banDuration && (
                  <div>
                    <span className="text-gray-300">Duration: </span>
                    <span className="text-white">{banData.banDuration}</span>
                  </div>
                )}
                {remainingTime && (
                  <div className="flex items-center space-x-2">
                    <Clock className="text-yellow-400" size={16} />
                    <span className="text-gray-300">Time remaining: </span>
                    <span className="text-yellow-400 font-medium">{remainingTime}</span>
                  </div>
                )}
                {banData.banDuration === 'Permanent' && (
                  <div className="text-red-400 font-medium">
                    This is a permanent ban
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        <div className="space-y-3">
          <button
            onClick={handleLogout}
            className="w-full bg-gray-700 hover:bg-gray-600 text-white font-semibold py-3 px-4 rounded-lg transition-colors flex items-center justify-center space-x-2"
          >
            <LogOut size={20} />
            <span>Logout</span>
          </button>
          
          <button
            onClick={handleLogout}
            className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 px-4 rounded-lg transition-colors"
          >
            Try with Different Account
          </button>
        </div>

        <div className="mt-6 text-center text-gray-400 text-sm">
          <p>If you believe this is a mistake, please contact support.</p>
        </div>
      </div>
    </div>
  );
};

export default BanScreen;
