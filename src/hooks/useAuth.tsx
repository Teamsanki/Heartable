
import { useState, useEffect } from 'react';
import { useAuthState } from 'react-firebase-hooks/auth';
import { auth, database } from '../config/firebase';
import { ref, set, get } from 'firebase/database';

export const useAuth = () => {
  const [user, loading, error] = useAuthState(auth);
  const [credits, setCredits] = useState(0);

  useEffect(() => {
    const initializeUser = async () => {
      if (user) {
        const userRef = ref(database, `users/${user.uid}`);
        const snapshot = await get(userRef);
        
        if (!snapshot.exists()) {
          // New user - give them 100 free credits
          const userData = {
            email: user.email,
            displayName: user.displayName,
            photoURL: user.photoURL,
            credits: 100,
            createdAt: Date.now(),
            generationCount: 0,
            totalEarned: 100,
            totalSpent: 0,
          };
          await set(userRef, userData);
          setCredits(100);
        } else {
          // Existing user - get their credits
          const userData = snapshot.val();
          setCredits(userData.credits || 0);
        }
      }
    };

    if (user) {
      initializeUser();
    }
  }, [user]);

  // This function is kept for backward compatibility but the new useCreditSystem should be used
  const useCredit = async () => {
    if (user && credits > 0) {
      const newCredits = credits - 1;
      setCredits(newCredits);
      
      const userRef = ref(database, `users/${user.uid}`);
      const snapshot = await get(userRef);
      const userData = snapshot.val();
      
      await set(userRef, {
        ...userData,
        credits: newCredits,
        generationCount: (userData.generationCount || 0) + 1,
      });
    }
  };

  return {
    user,
    loading,
    error,
    credits,
    useCredit,
  };
};
