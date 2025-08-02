import React, { useEffect, useState } from 'react';
import { Image, Video, Music, Monitor, Sparkles, TrendingUp, MessageCircle } from 'lucide-react';
import { useAdmin } from '../contexts/AdminContext';
import { useAuthState } from 'react-firebase-hooks/auth';
import { auth } from '../config/firebase';

interface DashboardProps {
  onNavigate: (page: string) => void;
  credits: number;
}

const Dashboard: React.FC<DashboardProps> = ({ onNavigate, credits }) => {
  const { getBetaSystemStatus, getUserStats } = useAdmin();
  const [user] = useAuthState(auth);
  const [betaEnabled, setBetaEnabled] = useState(true);
  const [loading, setLoading] = useState(true);
  const [userStats, setUserStats] = useState({ generatedToday: 0, totalCreations: 0 });

  useEffect(() => {
    const loadData = async () => {
      try {
        const [status, stats] = await Promise.all([
          getBetaSystemStatus(),
          user ? getUserStats(user.uid) : Promise.resolve({ generatedToday: 0, totalCreations: 0 })
        ]);
        
        setBetaEnabled(status);
        setUserStats(stats);
      } catch (error) {
        console.error('Error loading dashboard data:', error);
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, [getBetaSystemStatus, getUserStats, user]);

  const features = [
    {
      id: 'text-to-image',
      title: 'Text to Image',
      description: 'Generate stunning images from text descriptions',
      icon: Image,
      gradient: 'from-blue-500 to-purple-600',
      cost: 1,
    },
    {
      description: 'Edit images with AI-powered prompts using InstructPix2Pix',
      icon: Image,
      gradient: 'from-green-500 to-blue-600',
      cost: 1,
    },
    {
      id: 'text-to-video',
      title: 'Text to Video',
      description: 'Create amazing videos from text prompts',
      icon: Video,
      gradient: 'from-purple-500 to-pink-600',
      cost: 3,
    },
    {
      id: 'youtube-thumbnail',
      title: 'YouTube Thumbnails',
      description: 'Create eye-catching thumbnails for YouTube videos',
      icon: Monitor,
      gradient: 'from-red-500 to-orange-600',
      cost: 1,
    },
    {
      id: 'ai-chat',
      title: 'Heartable AI Chat',
      description: 'Chat with AI powered by Transformers.js - runs offline in browser',
      icon: MessageCircle,
      gradient: 'from-cyan-500 to-blue-600',
      cost: 0,
    },
  ];

  const [timeLeft, setTimeLeft] = useState(() => {
    // Set launch date to January 15, 2025 at 12:00 PM IST
    const launchDate = new Date('2025-01-15T12:00:00+05:30');
    const now = new Date();
    return Math.max(0, launchDate.getTime() - now.getTime());
  });

  useEffect(() => {
    const interval = setInterval(() => {
      const launchDate = new Date('2025-01-15T12:00:00+05:30');
      const now = new Date();
      const remaining = Math.max(0, launchDate.getTime() - now.getTime());
      
      setTimeLeft(remaining);
      
      if (remaining <= 0) {
        clearInterval(interval);
      }
    }, 1000);
    
    return () => clearInterval(interval);
  }, []);

  const formatTime = (ms: number) => {
    const totalSeconds = Math.floor(ms / 1000);
    const days = Math.floor(totalSeconds / (24 * 60 * 60));
    const hours = Math.floor((totalSeconds % (24 * 60 * 60)) / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;
    return `${days}d ${hours}h ${minutes}m ${seconds}s`;
  };

  if (loading) {
    return (
      <div className="p-6 flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-500"></div>
      </div>
    );
  }

  return (
    <div className="p-6">
      {/* Launch Banner - Only show if beta is enabled */}
      {betaEnabled && (
        <div className="mb-8 text-center">
          <div className="bg-gradient-to-r from-purple-600/20 to-pink-600/20 border border-purple-500/30 rounded-xl p-6 backdrop-blur-sm animate-fade-in">
            <h1 className="text-4xl font-bold text-white inline-flex items-center justify-center gap-2 mb-2">
              <span className="bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent">
                Heartable
              </span>
              <span className="text-xs bg-gradient-to-r from-purple-500 to-pink-500 text-white px-3 py-1 rounded-full uppercase tracking-wide font-medium">
                Beta Launch
              </span>
            </h1>
            <div className="flex items-center justify-center gap-2 mb-3">
              <div className="w-2 h-2 bg-orange-400 rounded-full animate-pulse"></div>
              <p className="text-orange-300 text-sm font-medium">Currently in Development</p>
            </div>
            {timeLeft > 0 ? (
              <div className="bg-black/30 rounded-lg p-4 border border-white/10">
                <p className="text-white/80 text-sm mb-2">Official Launch in</p>
                <p className="text-white font-mono text-lg font-bold">{formatTime(timeLeft)}</p>
                <p className="text-white/60 text-xs mt-1">January 15, 2025 • 12:00 PM IST</p>
              </div>
            ) : (
              <div className="bg-green-500/20 border border-green-500/30 rounded-lg p-4">
                <p className="text-green-300 font-semibold">🎉 Heartable is now live!</p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Welcome Message */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-white mb-2">Welcome to Heartable</h1>
        <p className="text-gray-300">
          Your AI-powered content creation platform. Choose a tool below to get started.
        </p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="bg-gradient-to-r from-purple-600 to-pink-600 rounded-xl p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-white/80 text-sm">Available Credits</p>
              <p className="text-white text-2xl font-bold">{credits}</p>
            </div>
            <Sparkles className="text-white" size={24} />
          </div>
        </div>

        <div className="bg-gradient-to-r from-blue-600 to-purple-600 rounded-xl p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-white/80 text-sm">Generated Today</p>
              <p className="text-white text-2xl font-bold">{userStats.generatedToday}</p>
            </div>
            <TrendingUp className="text-white" size={24} />
          </div>
        </div>

        <div className="bg-gradient-to-r from-pink-600 to-red-600 rounded-xl p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-white/80 text-sm">Total Creations</p>
              <p className="text-white text-2xl font-bold">{userStats.totalCreations}</p>
            </div>
            <Image className="text-white" size={24} />
          </div>
        </div>
      </div>

      {/* Feature Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {features.map((feature) => {
          const Icon = feature.icon;
          return (
            <div
              key={feature.id}
              onClick={() => onNavigate(feature.id)}
              className="bg-gray-800/50 backdrop-blur-sm border border-gray-700 rounded-xl p-6 hover:bg-gray-800/70 transition-all duration-300 cursor-pointer group hover:scale-105"
            >
              <div
                className={`w-12 h-12 bg-gradient-to-r ${feature.gradient} rounded-lg flex items-center justify-center mb-4 group-hover:scale-110 transition-transform`}
              >
                <Icon className="text-white" size={24} />
              </div>

              <h3 className="text-white text-xl font-semibold mb-2">{feature.title}</h3>
              <p className="text-gray-400 mb-4">{feature.description}</p>

              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-500">
                  {feature.cost === 0 ? 'Free' : `Cost: ${feature.cost} credit${feature.cost > 1 ? 's' : ''}`}
                </span>
                <div
                  className={`px-3 py-1 bg-gradient-to-r ${feature.gradient} rounded-full text-white text-sm font-medium`}
                >
                  {feature.cost === 0 ? 'Chat Now' : 'Try Now'}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Quick Start Guide */}
      <div className="mt-12 bg-gray-800/50 backdrop-blur-sm border border-gray-700 rounded-xl p-6">
        <h2 className="text-white text-xl font-semibold mb-4">🚀 Quick Start Guide</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
          <div className="text-center">
            <div className="w-8 h-8 bg-gradient-to-r from-purple-500 to-pink-500 rounded-full flex items-center justify-center text-white font-bold mx-auto mb-2">
              1
            </div>
            <p className="text-gray-300">Choose a generation tool</p>
          </div>
          <div className="text-center">
            <div className="w-8 h-8 bg-gradient-to-r from-purple-500 to-pink-500 rounded-full flex items-center justify-center text-white font-bold mx-auto mb-2">
              2
            </div>
            <p className="text-gray-300">Enter your creative prompt</p>
          </div>
          <div className="text-center">
            <div className="w-8 h-8 bg-gradient-to-r from-purple-500 to-pink-500 rounded-full flex items-center justify-center text-white font-bold mx-auto mb-2">
              3
            </div>
            <p className="text-gray-300">Generate & download your content</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;