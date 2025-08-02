import React, { createContext, useContext, useState, useEffect } from 'react';
import { useAuthState } from 'react-firebase-hooks/auth';
import { auth, database } from '../config/firebase';
import { ref, get, set } from 'firebase/database';

interface AdminContextType {
  isAdmin: boolean;
  banUser: (userId: string, reason: string, duration: string) => Promise<void>;
  unbanUser: (userId: string) => Promise<void>;
  getBannedUsers: () => Promise<any[]>;
  getUserBanStatus: (userId: string) => Promise<any>;
  moderateMessage: (userId: string, message: string) => Promise<boolean>;
  toggleBetaSystem: (enabled: boolean) => Promise<void>;
  getBetaSystemStatus: () => Promise<boolean>;
  getUserStats: (userId: string) => Promise<{ generatedToday: number; totalCreations: number }>;
  incrementUserStats: (userId: string, type: string) => Promise<void>;
}

const AdminContext = createContext<AdminContextType | null>(null);

export const useAdmin = () => {
  const context = useContext(AdminContext);
  if (!context) {
    throw new Error('useAdmin must be used within AdminProvider');
  }
  return context;
};

export const AdminProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user] = useAuthState(auth);
  const [isAdmin, setIsAdmin] = useState(false);

  const ADMIN_EMAIL = 'schoudhary11256@gmail.com';

  useEffect(() => {
    if (user) {
      setIsAdmin(user.email === ADMIN_EMAIL);
    } else {
      setIsAdmin(false);
    }
  }, [user]);

  const calculateBanExpiry = (duration: string) => {
    const now = Date.now();
    switch (duration) {
      case '1 hour': return now + (1 * 60 * 60 * 1000);
      case '24 hours': return now + (24 * 60 * 60 * 1000);
      case '3 days': return now + (3 * 24 * 60 * 60 * 1000);
      case '7 days': return now + (7 * 24 * 60 * 60 * 1000);
      case '30 days': return now + (30 * 24 * 60 * 60 * 1000);
      case 'Permanent': return null;
      default: return null;
    }
  };

  const banUser = async (userId: string, reason: string, duration: string) => {
    if (!isAdmin) return;
    
    const banExpiresAt = calculateBanExpiry(duration);
    
    const banRef = ref(database, `banned_users/${userId}`);
    await set(banRef, {
      bannedAt: Date.now(),
      bannedBy: user?.email,
      reason: reason,
      banDuration: duration,
      banExpiresAt: banExpiresAt,
      active: true
    });
  };

  const unbanUser = async (userId: string) => {
    if (!isAdmin) return;
    
    const banRef = ref(database, `banned_users/${userId}`);
    await set(banRef, {
      unbannedAt: Date.now(),
      unbannedBy: user?.email,
      active: false
    });
  };

  const getBannedUsers = async () => {
    if (!isAdmin) return [];
    
    const bannedRef = ref(database, 'banned_users');
    const snapshot = await get(bannedRef);
    return snapshot.exists() ? Object.entries(snapshot.val()) : [];
  };

  const getUserBanStatus = async (userId: string) => {
    const banRef = ref(database, `banned_users/${userId}`);
    const snapshot = await get(banRef);
    
    if (snapshot.exists()) {
      const banData = snapshot.val();
      if (banData.active) {
        // Check if ban has expired
        if (banData.banExpiresAt && Date.now() > banData.banExpiresAt) {
          // Auto-unban expired bans
          await unbanUser(userId);
          return null;
        }
        return banData;
      }
    }
    return null;
  };

  const moderateMessage = async (userId: string, message: string) => {
    const inappropriateKeywords = [
      'adult', 'illegal', 'hack', 'drug', 'violence', 'sex', 'porn'
    ];
    
    const isInappropriate = inappropriateKeywords.some(keyword => 
      message.toLowerCase().includes(keyword)
    );

    if (isInappropriate) {
      const warningRef = ref(database, `user_warnings/${userId}`);
      const warningsSnapshot = await get(warningRef);
      const currentWarnings = warningsSnapshot.exists() ? warningsSnapshot.val().count || 0 : 0;
      
      if (currentWarnings >= 2) {
        await banUser(userId, 'Multiple inappropriate messages', '24 hours');
        return false;
      } else {
        await set(warningRef, {
          count: currentWarnings + 1,
          lastWarning: Date.now(),
          message: message
        });
        return false;
      }
    }
    
    return true;
  };

  const toggleBetaSystem = async (enabled: boolean) => {
    if (!isAdmin) return;
    
    const betaRef = ref(database, 'system_settings/beta_enabled');
    await set(betaRef, enabled);
  };

  const getBetaSystemStatus = async () => {
    const betaRef = ref(database, 'system_settings/beta_enabled');
    const snapshot = await get(betaRef);
    return snapshot.exists() ? snapshot.val() : true;
  };

  const getUserStats = async (userId: string) => {
    const statsRef = ref(database, `user_stats/${userId}`);
    const snapshot = await get(statsRef);
    
    if (snapshot.exists()) {
      const stats = snapshot.val();
      const today = new Date().toDateString();
      
      return {
        generatedToday: stats.dailyStats?.[today] || 0,
        totalCreations: stats.totalCreations || 0
      };
    }
    
    return { generatedToday: 0, totalCreations: 0 };
  };

  const incrementUserStats = async (userId: string, type: string) => {
    const today = new Date().toDateString();
    const statsRef = ref(database, `user_stats/${userId}`);
    const snapshot = await get(statsRef);
    
    let currentStats = { totalCreations: 0, dailyStats: {} };
    if (snapshot.exists()) {
      currentStats = snapshot.val();
    }
    
    const updatedStats = {
      ...currentStats,
      totalCreations: (currentStats.totalCreations || 0) + 1,
      dailyStats: {
        ...currentStats.dailyStats,
        [today]: ((currentStats.dailyStats && currentStats.dailyStats[today]) || 0) + 1
      }
    };
    
    await set(statsRef, updatedStats);
  };

  return (
    <AdminContext.Provider value={{
      isAdmin,
      banUser,
      unbanUser,
      getBannedUsers,
      getUserBanStatus,
      moderateMessage,
      toggleBetaSystem,
      getBetaSystemStatus,
      getUserStats,
      incrementUserStats
    }}>
      {children}
    </AdminContext.Provider>
  );
};
