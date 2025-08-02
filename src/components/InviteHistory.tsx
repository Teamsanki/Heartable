
import React, { useState, useEffect } from 'react';
import { Users, Clock, CheckCircle, XCircle, Copy } from 'lucide-react';
import { useAuthState } from 'react-firebase-hooks/auth';
import { auth, database } from '../config/firebase';
import { ref, get, query, orderByChild, equalTo } from 'firebase/database';
import { toast } from '@/hooks/use-toast';

interface InviteHistoryItem {
  id: string;
  inviteeEmail: string;
  inviteeName: string;
  inviteePhotoURL: string;
  timestamp: number;
  creditsAwarded: boolean;
  inviteeSpentCredits: number;
  status: 'pending' | 'completed';
}

const InviteHistory: React.FC = () => {
  const [user] = useAuthState(auth);
  const [inviteHistory, setInviteHistory] = useState<InviteHistoryItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadInviteHistory = async () => {
      if (!user) {
        setLoading(false);
        return;
      }

      try {
        console.log('📋 Loading invite history for user:', user.uid);
        const invitesRef = ref(database, 'invites');
        const invitesQuery = query(invitesRef, orderByChild('inviterUid'), equalTo(user.uid));
        const snapshot = await get(invitesQuery);

        if (snapshot.exists()) {
          const invitesData = snapshot.val();
          console.log('📊 Found invites data:', Object.keys(invitesData).length, 'invites');
          
          const historyPromises = Object.entries(invitesData).map(async ([id, invite]: [string, any]) => {
            try {
              // Use stored data from invite record first, fallback to user data if needed
              let inviteeData: any = {
                email: invite.inviteeEmail || 'Unknown',
                displayName: invite.inviteeName || 'Unknown User',
                photoURL: invite.inviteePhotoURL || ''
              };

              // If stored data is missing, try to fetch from users table
              if (!invite.inviteeEmail && invite.inviteeUid) {
                const inviteeRef = ref(database, `users/${invite.inviteeUid}`);
                const inviteeSnapshot = await get(inviteeRef);
                if (inviteeSnapshot.exists()) {
                  const userData = inviteeSnapshot.val();
                  inviteeData = {
                    email: userData.email || invite.inviteeEmail || 'Unknown',
                    displayName: userData.displayName || invite.inviteeName || 'Unknown User',
                    photoURL: userData.photoURL || invite.inviteePhotoURL || ''
                  };
                }
              }

              return {
                id,
                inviteeEmail: inviteeData.email,
                inviteeName: inviteeData.displayName,
                inviteePhotoURL: inviteeData.photoURL,
                timestamp: invite.timestamp || Date.now(),
                creditsAwarded: Boolean(invite.creditsAwarded),
                inviteeSpentCredits: Number(invite.inviteeSpentCredits) || 0,
                status: (invite.creditsAwarded ? 'completed' : 'pending') as 'pending' | 'completed'
              };
            } catch (error) {
              console.error('❌ Error loading invitee data for invite:', id, error);
              return {
                id,
                inviteeEmail: invite.inviteeEmail || 'Unknown',
                inviteeName: invite.inviteeName || 'Unknown User',
                inviteePhotoURL: invite.inviteePhotoURL || '',
                timestamp: invite.timestamp || Date.now(),
                creditsAwarded: Boolean(invite.creditsAwarded),
                inviteeSpentCredits: Number(invite.inviteeSpentCredits) || 0,
                status: (invite.creditsAwarded ? 'completed' : 'pending') as 'pending' | 'completed'
              };
            }
          });

          const history = await Promise.all(historyPromises);
          const validHistory = history.filter(item => item && item.id);
          validHistory.sort((a, b) => b.timestamp - a.timestamp);
          
          console.log('✅ Processed invite history:', validHistory.length, 'valid invites');
          setInviteHistory(validHistory);
        } else {
          console.log('📭 No invites found for user');
          setInviteHistory([]);
        }
      } catch (error) {
        console.error('❌ Error loading invite history:', error);
        toast({
          title: "Error loading invite history",
          description: "कुछ गलत हुआ है। फिर से try करें।",
          variant: "destructive",
        });
        setInviteHistory([]);
      } finally {
        setLoading(false);
      }
    };

    loadInviteHistory();
  }, [user]);

  const formatDate = (timestamp: number) => {
    try {
      if (!timestamp || isNaN(timestamp)) {
        return 'Invalid Date';
      }
      return new Date(timestamp).toLocaleDateString('hi-IN', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      });
    } catch (error) {
      console.error('Error formatting date:', error);
      return 'Invalid Date';
    }
  };

  if (loading) {
    return (
      <div className="bg-gray-800/50 backdrop-blur-sm border border-gray-700 rounded-xl p-6">
        <div className="flex items-center justify-center py-8">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-purple-500"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-gray-800/50 backdrop-blur-sm border border-gray-700 rounded-xl p-6">
      <div className="flex items-center mb-4">
        <Users className="mr-3 text-purple-400" size={24} />
        <h2 className="text-white text-xl font-semibold">Invite History</h2>
      </div>
      
      {inviteHistory.length > 0 ? (
        <div className="space-y-3 max-h-64 overflow-y-auto">
          {inviteHistory.map((item) => (
            <div
              key={item.id}
              className="flex items-center justify-between p-4 bg-gray-700/50 rounded-lg"
            >
              <div className="flex items-center space-x-3">
                {item.inviteePhotoURL ? (
                  <img 
                    src={item.inviteePhotoURL} 
                    alt={item.inviteeName} 
                    className="w-10 h-10 rounded-full border-2 border-purple-500"
                    onError={(e) => {
                      (e.target as HTMLImageElement).style.display = 'none';
                    }}
                  />
                ) : (
                  <div className="w-10 h-10 bg-gradient-to-r from-purple-500 to-pink-500 rounded-full flex items-center justify-center">
                    <span className="text-white font-bold text-sm">
                      {item.inviteeName ? item.inviteeName.charAt(0).toUpperCase() : '?'}
                    </span>
                  </div>
                )}
                <div>
                  <p className="text-white text-sm font-medium">{item.inviteeName}</p>
                  <p className="text-gray-400 text-xs">{item.inviteeEmail}</p>
                  <p className="text-gray-400 text-xs">{formatDate(item.timestamp)}</p>
                </div>
              </div>
              <div className="flex items-center space-x-3">
                <div className="text-center">
                  <p className="text-gray-400 text-xs">Credits Used</p>
                  <p className="text-white font-bold">{item.inviteeSpentCredits}/5</p>
                </div>
                <div className="flex items-center">
                  {item.status === 'completed' ? (
                    <div className="flex items-center text-green-400">
                      <CheckCircle size={16} className="mr-1" />
                      <span className="text-xs font-medium">+20 Credits</span>
                    </div>
                  ) : (
                    <div className="flex items-center text-yellow-400">
                      <Clock size={16} className="mr-1" />
                      <span className="text-xs font-medium">Pending</span>
                    </div>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="text-center text-gray-400 py-8">
          <Users size={48} className="mx-auto mb-4 opacity-50" />
          <p>No invites yet</p>
          <p className="text-sm mt-1">Share your invite link to start earning credits!</p>
        </div>
      )}
    </div>
  );
};

export default InviteHistory;
