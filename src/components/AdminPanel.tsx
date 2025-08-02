import React, { useState, useEffect } from 'react';
import { Shield, Users, Settings, Ban, UserCheck, ToggleLeft, ToggleRight, AlertTriangle, Bell, Send, Search } from 'lucide-react';
import { useAdmin } from '../contexts/AdminContext';
import { toast } from '@/hooks/use-toast';
import { ref, get } from 'firebase/database';
import { database } from '../config/firebase';

const AdminPanel: React.FC = () => {
  const { isAdmin, getBannedUsers, unbanUser, banUser, toggleBetaSystem, getBetaSystemStatus } = useAdmin();
  const [bannedUsers, setBannedUsers] = useState<any[]>([]);
  const [allUsers, setAllUsers] = useState<any[]>([]);
  const [betaEnabled, setBetaEnabled] = useState(true);
  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [banReason, setBanReason] = useState('');
  const [banDuration, setBanDuration] = useState('24 hours');
  const [selectedUser, setSelectedUser] = useState<string | null>(null);

  const banDurationOptions = [
    '1 hour',
    '24 hours',
    '3 days',
    '7 days',
    '30 days',
    'Permanent'
  ];

  useEffect(() => {
    if (isAdmin) {
      loadBannedUsers();
      loadAllUsers();
      loadBetaStatus();
    }
  }, [isAdmin]);

  const loadAllUsers = async () => {
    try {
      const usersRef = ref(database, 'users');
      const snapshot = await get(usersRef);
      if (snapshot.exists()) {
        const usersData = snapshot.val();
        const usersList = Object.entries(usersData).map(([uid, userData]: [string, any]) => ({
          uid,
          ...userData
        }));
        setAllUsers(usersList);
      }
    } catch (error) {
      console.error('Error loading users:', error);
    }
  };

  const loadBannedUsers = async () => {
    try {
      const users = await getBannedUsers();
      setBannedUsers(users.filter(([_, data]: [string, any]) => data.active));
    } catch (error) {
      toast({
        title: "Error loading banned users",
        description: String(error),
        variant: "destructive"
      });
    }
  };

  const loadBetaStatus = async () => {
    try {
      const status = await getBetaSystemStatus();
      setBetaEnabled(status);
    } catch (error) {
      console.error('Error loading beta status:', error);
    }
  };

  const handleBanUser = async (userId: string) => {
    if (!banReason.trim()) {
      toast({
        title: "Error",
        description: "Please provide a reason for banning.",
        variant: "destructive"
      });
      return;
    }

    setLoading(true);
    try {
      await banUser(userId, banReason.trim(), banDuration);
      await loadBannedUsers();
      await loadAllUsers();
      setBanReason('');
      setBanDuration('24 hours');
      setSelectedUser(null);
      toast({
        title: "User banned successfully",
        description: `User has been banned for ${banDuration}.`
      });
    } catch (error) {
      toast({
        title: "Error banning user",
        description: String(error),
        variant: "destructive"
      });
    }
    setLoading(false);
  };

  const handleUnbanUser = async (userId: string) => {
    setLoading(true);
    try {
      await unbanUser(userId);
      await loadBannedUsers();
      await loadAllUsers();
      toast({
        title: "User unbanned successfully",
        description: "User can now access the platform again."
      });
    } catch (error) {
      toast({
        title: "Error unbanning user",
        description: String(error),
        variant: "destructive"
      });
    }
    setLoading(false);
  };

  const handleToggleBeta = async () => {
    setLoading(true);
    try {
      const newStatus = !betaEnabled;
      await toggleBetaSystem(newStatus);
      setBetaEnabled(newStatus);
      toast({
        title: `Beta system ${newStatus ? 'enabled' : 'disabled'}`,
        description: `The platform is now ${newStatus ? 'open' : 'closed'} to users.`
      });
    } catch (error) {
      toast({
        title: "Error toggling beta system",
        description: String(error),
        variant: "destructive"
      });
    }
    setLoading(false);
  };

  const filteredUsers = allUsers.filter(user => 
    user.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    user.displayName?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const isBanned = (userId: string) => {
    return bannedUsers.some(([id]) => id === userId);
  };

  if (!isAdmin) {
    return (
      <div className="p-6 text-center">
        <Shield className="mx-auto mb-4 text-red-400" size={48} />
        <h2 className="text-white text-xl font-bold mb-2">Access Denied</h2>
        <p className="text-gray-400">Only administrators can access this panel.</p>
      </div>
    );
  }

  return (
    <div className="p-6">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-white mb-2 flex items-center">
          <Shield className="mr-3" size={32} />
          Admin Panel
        </h1>
        <p className="text-gray-300">Manage users, moderation, and system settings</p>
      </div>

      {/* System Controls */}
      <div className="bg-gray-800/50 backdrop-blur-sm border border-gray-700 rounded-xl p-6 mb-8">
        <h2 className="text-white text-xl font-semibold mb-4 flex items-center">
          <Settings className="mr-2" size={20} />
          System Controls
        </h2>
        
        <div className="flex items-center justify-between p-4 bg-gray-700/50 rounded-lg">
          <div>
            <h3 className="text-white font-medium">Beta System</h3>
            <p className="text-gray-400 text-sm">Control platform access for users</p>
          </div>
          <button
            onClick={handleToggleBeta}
            disabled={loading}
            className="flex items-center space-x-2 text-white"
          >
            {betaEnabled ? (
              <ToggleRight className="text-green-400" size={32} />
            ) : (
              <ToggleLeft className="text-gray-400" size={32} />
            )}
            <span className={betaEnabled ? 'text-green-400' : 'text-gray-400'}>
              {betaEnabled ? 'Enabled' : 'Disabled'}
            </span>
          </button>
        </div>
      </div>

      {/* User Management */}
      <div className="bg-gray-800/50 backdrop-blur-sm border border-gray-700 rounded-xl p-6 mb-8">
        <h2 className="text-white text-xl font-semibold mb-4 flex items-center">
          <Users className="mr-2 text-blue-400" size={20} />
          User Management ({allUsers.length} users)
        </h2>
        
        {/* Search */}
        <div className="mb-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={16} />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search users by email or name..."
              className="w-full bg-gray-700/50 border border-gray-600 rounded-lg pl-10 pr-4 py-2 text-white placeholder-gray-400 focus:outline-none focus:border-purple-500"
            />
          </div>
        </div>

        {/* Users List */}
        <div className="space-y-3 max-h-96 overflow-y-auto">
          {filteredUsers.map((user) => (
            <div key={user.uid} className="p-4 bg-gray-700/50 rounded-lg flex items-center justify-between">
              <div className="flex items-center space-x-3">
                {user.photoURL ? (
                  <img 
                    src={user.photoURL} 
                    alt={user.displayName || 'User'} 
                    className="w-10 h-10 rounded-full border-2 border-purple-500"
                  />
                ) : (
                  <div className="w-10 h-10 bg-gradient-to-r from-purple-500 to-pink-500 rounded-full flex items-center justify-center">
                    <span className="text-white font-bold text-sm">
                      {user.displayName?.charAt(0) || 'U'}
                    </span>
                  </div>
                )}
                <div>
                  <p className="text-white font-medium">{user.displayName || 'Unknown User'}</p>
                  <p className="text-gray-400 text-sm">{user.email}</p>
                  <p className="text-gray-500 text-xs">
                    Joined: {user.createdAt ? new Date(user.createdAt).toLocaleDateString() : 'Unknown'}
                  </p>
                </div>
              </div>
              
              <div className="flex items-center space-x-3">
                {isBanned(user.uid) ? (
                  <div className="flex items-center space-x-2">
                    <span className="text-red-400 text-sm font-medium">BANNED</span>
                    <button
                      onClick={() => handleUnbanUser(user.uid)}
                      disabled={loading}
                      className="bg-green-600 hover:bg-green-700 text-white px-3 py-1 rounded text-sm flex items-center space-x-1"
                    >
                      <UserCheck size={14} />
                      <span>Unban</span>
                    </button>
                  </div>
                ) : (
                  <div className="flex items-center space-x-2">
                    <span className="text-green-400 text-sm font-medium">ACTIVE</span>
                    <button
                      onClick={() => setSelectedUser(user.uid)}
                      className="bg-red-600 hover:bg-red-700 text-white px-3 py-1 rounded text-sm flex items-center space-x-1"
                    >
                      <Ban size={14} />
                      <span>Ban</span>
                    </button>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Ban User Modal */}
      {selectedUser && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-gray-800 rounded-xl p-6 max-w-md w-full border border-gray-700">
            <h3 className="text-white text-xl font-bold mb-4">Ban User</h3>
            <p className="text-gray-300 mb-4">
              Select ban duration and provide a reason:
            </p>
            
            {/* Ban Duration Selection */}
            <div className="mb-4">
              <label className="block text-gray-300 text-sm font-medium mb-2">
                Ban Duration
              </label>
              <select
                value={banDuration}
                onChange={(e) => setBanDuration(e.target.value)}
                className="w-full bg-gray-700/50 border border-gray-600 rounded-lg px-4 py-2 text-white focus:outline-none focus:border-purple-500"
              >
                {banDurationOptions.map((duration) => (
                  <option key={duration} value={duration}>
                    {duration}
                  </option>
                ))}
              </select>
            </div>

            <textarea
              value={banReason}
              onChange={(e) => setBanReason(e.target.value)}
              placeholder="Enter ban reason..."
              rows={3}
              className="w-full bg-gray-700/50 border border-gray-600 rounded-lg px-4 py-2 text-white placeholder-gray-400 focus:outline-none focus:border-purple-500 resize-none mb-4"
            />
            <div className="flex space-x-3">
              <button
                onClick={() => handleBanUser(selectedUser)}
                disabled={loading || !banReason.trim()}
                className="flex-1 bg-red-600 hover:bg-red-700 disabled:opacity-50 text-white py-2 px-4 rounded-lg font-medium"
              >
                Ban User
              </button>
              <button
                onClick={() => {
                  setSelectedUser(null);
                  setBanReason('');
                  setBanDuration('24 hours');
                }}
                className="flex-1 bg-gray-700 text-gray-300 py-2 px-4 rounded-lg font-medium hover:bg-gray-600"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Banned Users */}
      <div className="bg-gray-800/50 backdrop-blur-sm border border-gray-700 rounded-xl p-6">
        <h2 className="text-white text-xl font-semibold mb-4 flex items-center">
          <Ban className="mr-2 text-red-400" size={20} />
          Banned Users ({bannedUsers.length})
        </h2>
        
        {bannedUsers.length > 0 ? (
          <div className="space-y-3">
            {bannedUsers.map(([userId, data]: [string, any]) => (
              <div key={userId} className="p-4 bg-gray-700/50 rounded-lg flex items-center justify-between">
                <div>
                  <p className="text-white font-medium">User ID: {userId}</p>
                  <p className="text-gray-400 text-sm">Reason: {data.reason}</p>
                  <p className="text-gray-400 text-sm">Duration: {data.banDuration || 'Not specified'}</p>
                  <p className="text-gray-500 text-xs">
                    Banned on: {new Date(data.bannedAt).toLocaleString()}
                  </p>
                  {data.banExpiresAt && (
                    <p className="text-yellow-400 text-xs">
                      Expires: {new Date(data.banExpiresAt).toLocaleString()}
                    </p>
                  )}
                </div>
                <button
                  onClick={() => handleUnbanUser(userId)}
                  disabled={loading}
                  className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg flex items-center space-x-2 transition-colors"
                >
                  <UserCheck size={16} />
                  <span>Unban</span>
                </button>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center text-gray-400 py-8">
            <Users size={48} className="mx-auto mb-4 opacity-50" />
            <p>No banned users</p>
            <p className="text-sm mt-1">All users are currently active</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminPanel;
