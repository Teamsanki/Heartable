import { useState, useEffect } from 'react';
import { useAuthState } from 'react-firebase-hooks/auth';
import { auth, database } from '../config/firebase';
import { ref, set, get, update, push } from 'firebase/database';
import { toast } from '@/hooks/use-toast';

export interface CreditTransaction {
  type: 'earn' | 'spend';
  amount: number;
  reason: string;
  timestamp: number;
}

export interface InviteData {
  inviterUid: string;
  inviteeUid: string;
  inviteCode: string;
  timestamp: number;
  creditsAwarded: boolean;
  inviteeSpentCredits: number;
  inviteeEmail?: string;
  inviteeName?: string;
  inviteePhotoURL?: string;
}

export const useCreditSystem = () => {
  const [user] = useAuthState(auth);
  const [credits, setCredits] = useState(0);
  const [showCreditAlert, setShowCreditAlert] = useState(false);
  const [inviteLink, setInviteLink] = useState('');
  const [transactions, setTransactions] = useState<CreditTransaction[]>([]);
  const [canClaimDailyBonus, setCanClaimDailyBonus] = useState(false);
  const [lastDailyBonusTime, setLastDailyBonusTime] = useState(0);

  const CREDIT_COSTS = {
    textToImage: 6,
    youtubeThumnail: 6,
    textToVideo: 10,
    pythonCode: 10,
    javaCode: 10,
    textToSong: 8,
    imageEditor: 5,
  };

  const generateInviteCode = () => {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
    let result = '';
    for (let i = 0; i < 8; i++) {
      result += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return result;
  };

  const checkDailyBonus = (userData: any) => {
    const now = Date.now();
    const lastBonus = userData.lastDailyBonus || 0;
    const oneDayInMs = 24 * 60 * 60 * 1000;
    
    const canClaim = now - lastBonus >= oneDayInMs;
    setCanClaimDailyBonus(canClaim);
    setLastDailyBonusTime(lastBonus);
  };

  const claimDailyBonus = async () => {
    if (!user || !canClaimDailyBonus) return false;

    try {
      const userRef = ref(database, `users/${user.uid}`);
      const snapshot = await get(userRef);
      const userData = snapshot.val();
      
      const newCredits = (userData.credits || 0) + 10;
      const now = Date.now();
      
      await update(userRef, {
        credits: newCredits,
        lastDailyBonus: now,
        totalEarned: (userData.totalEarned || 0) + 10,
      });

      setCredits(newCredits);
      setCanClaimDailyBonus(false);
      setLastDailyBonusTime(now);
      
      await addTransaction('earn', 10, 'Daily bonus - 10 free credits');
      
      toast({
        title: "Daily bonus claimed! 🎉",
        description: "आपको 10 free credits मिले हैं!",
      });
      
      return true;
    } catch (error) {
      console.error('Error claiming daily bonus:', error);
      toast({
        title: "Error claiming bonus",
        description: "कुछ गलत हुआ है। फिर से try करें।",
        variant: "destructive",
      });
      return false;
    }
  };

  useEffect(() => {
    const initializeUser = async () => {
      if (user) {
        const userRef = ref(database, `users/${user.uid}`);
        const snapshot = await get(userRef);
        
        if (!snapshot.exists()) {
          const urlParams = new URLSearchParams(window.location.search);
          const inviteCode = urlParams.get('invite');
          
          let initialCredits = 125; // Monthly free credits
          const userInviteCode = generateInviteCode();
          
          const userData = {
            email: user.email,
            displayName: user.displayName,
            photoURL: user.photoURL,
            credits: initialCredits,
            createdAt: Date.now(),
            generationCount: 0,
            inviteCode: userInviteCode,
            totalEarned: initialCredits,
            totalSpent: 0,
            lastDailyBonus: 0,
          };

          await set(userRef, userData);
          setCredits(initialCredits);
          checkDailyBonus(userData);

          if (inviteCode) {
            await processInviteCode(inviteCode, user.uid);
          }

          await addTransaction('earn', initialCredits, 'Monthly free credits (125 credits)');
          
          setInviteLink(`${window.location.origin}?invite=${userInviteCode}`);
          
        } else {
          const userData = snapshot.val();
          setCredits(userData.credits || 0);
          checkDailyBonus(userData);
          
          if (userData.credits <= 10) {
            setShowCreditAlert(true);
          }
          
          const userInviteCode = userData.inviteCode || generateInviteCode();
          if (!userData.inviteCode) {
            await update(userRef, { inviteCode: userInviteCode });
          }
          setInviteLink(`${window.location.origin}?invite=${userInviteCode}`);
        }
        
        loadTransactions();
      }
    };

    if (user) {
      initializeUser();
    }
  }, [user]);

  // Check daily bonus every minute for real-time sync
  useEffect(() => {
    if (!user) return;

    const interval = setInterval(async () => {
      const userRef = ref(database, `users/${user.uid}`);
      const snapshot = await get(userRef);
      if (snapshot.exists()) {
        const userData = snapshot.val();
        checkDailyBonus(userData);
        
        // Update credits if they changed
        if (userData.credits !== credits) {
          setCredits(userData.credits || 0);
        }
      }
    }, 60000); // Check every minute

    return () => clearInterval(interval);
  }, [user, credits]);

  const processInviteCode = async (inviteCode: string, newUserUid: string) => {
    try {
      console.log('🔗 Processing invite code:', inviteCode);
      const usersRef = ref(database, 'users');
      const snapshot = await get(usersRef);
      
      if (snapshot.exists()) {
        const users = snapshot.val();
        let inviterUid = null;
        
        for (const uid in users) {
          if (users[uid].inviteCode === inviteCode && uid !== newUserUid) {
            inviterUid = uid;
            break;
          }
        }
        
        if (inviterUid) {
          // Get new user data to store in invite record
          const newUserRef = ref(database, `users/${newUserUid}`);
          const newUserSnapshot = await get(newUserRef);
          const newUserData = newUserSnapshot.val();
          
          const inviteRef = push(ref(database, 'invites'));
          await set(inviteRef, {
            inviterUid,
            inviteeUid: newUserUid,
            inviteCode,
            timestamp: Date.now(),
            creditsAwarded: false,
            inviteeSpentCredits: 0,
            inviteeEmail: newUserData?.email || '',
            inviteeName: newUserData?.displayName || 'Unknown User',
            inviteePhotoURL: newUserData?.photoURL || '',
          });
          
          console.log('✅ Invite record created successfully');
          
          toast({
            title: "Invite code applied! 🎉",
            description: "आपके inviter को 20 credits मिलेंगे जब आप 5 credits use करेंगे।",
          });
        } else {
          console.log('❌ Invalid invite code or self-invite');
        }
      }
    } catch (error) {
      console.error('❌ Error processing invite code:', error);
    }
  };

  const checkInviteCredits = async (spentAmount: number) => {
    if (!user) return;

    try {
      console.log('🔍 Checking invite credits for user:', user.uid);
      const invitesRef = ref(database, 'invites');
      const snapshot = await get(invitesRef);
      
      if (snapshot.exists()) {
        const invites = snapshot.val();
        
        for (const inviteId in invites) {
          const invite = invites[inviteId];
          
          if (invite.inviteeUid === user.uid && !invite.creditsAwarded) {
            const newSpentCredits = invite.inviteeSpentCredits + spentAmount;
            
            // Update spent credits in invite record
            await update(ref(database, `invites/${inviteId}`), {
              inviteeSpentCredits: newSpentCredits
            });
            
            console.log(`💰 Updated spent credits: ${newSpentCredits}/5`);
            
            // Award credits when threshold is reached
            if (newSpentCredits >= 5) {
              const inviterRef = ref(database, `users/${invite.inviterUid}`);
              const inviterSnapshot = await get(inviterRef);
              
              if (inviterSnapshot.exists()) {
                const inviterData = inviterSnapshot.val();
                const newCredits = (inviterData.credits || 0) + 20;
                
                await update(inviterRef, {
                  credits: newCredits,
                  totalEarned: (inviterData.totalEarned || 0) + 20,
                });
                
                await update(ref(database, `invites/${inviteId}`), {
                  creditsAwarded: true
                });
                
                await addTransactionForUser(invite.inviterUid, 'earn', 20, 'Invite bonus - friend used 5 credits');
                
                console.log('🎉 Invite credits awarded successfully!');
                
                toast({
                  title: "Invite bonus earned! 🎉",
                  description: "आपको 20 credits मिले invite करने के लिए!",
                });
              }
            }
          }
        }
      }
    } catch (error) {
      console.error('❌ Error checking invite credits:', error);
    }
  };

  const addTransaction = async (type: 'earn' | 'spend', amount: number, reason: string) => {
    if (!user) return;
    
    const transactionRef = push(ref(database, `transactions/${user.uid}`));
    const transaction: CreditTransaction = {
      type,
      amount,
      reason,
      timestamp: Date.now(),
    };
    
    await set(transactionRef, transaction);
    setTransactions(prev => [transaction, ...prev]);
  };

  const addTransactionForUser = async (uid: string, type: 'earn' | 'spend', amount: number, reason: string) => {
    const transactionRef = push(ref(database, `transactions/${uid}`));
    const transaction: CreditTransaction = {
      type,
      amount,
      reason,
      timestamp: Date.now(),
    };
    
    await set(transactionRef, transaction);
  };

  const loadTransactions = async () => {
    if (!user) return;
    
    try {
      const transactionsRef = ref(database, `transactions/${user.uid}`);
      const snapshot = await get(transactionsRef);
      
      if (snapshot.exists()) {
        const transactionsData = snapshot.val();
        const transactionsList = Object.values(transactionsData) as CreditTransaction[];
        transactionsList.sort((a, b) => b.timestamp - a.timestamp);
        setTransactions(transactionsList);
      }
    } catch (error) {
      console.error('Error loading transactions:', error);
    }
  };

  const useCredits = async (feature: keyof typeof CREDIT_COSTS, amount?: number) => {
    if (!user) {
      toast({
        title: "Please login first",
        description: "आपको पहले login करना होगा",
        variant: "destructive",
      });
      return false;
    }

    const cost = amount || CREDIT_COSTS[feature];
    
    if (credits < cost) {
      setShowCreditAlert(true);
      toast({
        title: "Insufficient credits 💳",
        description: `आपको ${cost} credits की जरूरत है। Credits section में जाकर free credits पाएं।`,
        variant: "destructive",
      });
      return false;
    }

    const newCredits = credits - cost;
    setCredits(newCredits);
    
    const userRef = ref(database, `users/${user.uid}`);
    const snapshot = await get(userRef);
    const userData = snapshot.val();
    
    await update(userRef, {
      credits: newCredits,
      generationCount: (userData.generationCount || 0) + 1,
      totalSpent: (userData.totalSpent || 0) + cost,
    });

    await addTransaction('spend', cost, `Used for ${feature}`);
    
    await checkInviteCredits(cost);
    
    if (newCredits <= 10) {
      setShowCreditAlert(true);
    }

    return true;
  };

  const copyInviteLink = () => {
    navigator.clipboard.writeText(inviteLink);
    toast({
      title: "Invite link copied! 📋",
      description: "अपने friends को share करें और 20 credits पाएं जब वे 5 credits use करें",
    });
  };

  return {
    credits,
    showCreditAlert,
    setShowCreditAlert,
    inviteLink,
    copyInviteLink,
    useCredits,
    transactions,
    CREDIT_COSTS,
    loadTransactions,
    canClaimDailyBonus,
    claimDailyBonus,
    lastDailyBonusTime,
  };
};
