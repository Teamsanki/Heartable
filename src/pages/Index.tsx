
import React, { useState, useEffect } from 'react';
import { useAuth } from '../hooks/useAuth';
import { useCreditSystem } from '../hooks/useCreditSystem';
import { useAdmin } from '../contexts/AdminContext';
import SplashScreen from '../components/SplashScreen';
import AuthScreen from '../components/AuthScreen';
import BanScreen from '../components/BanScreen';
import Sidebar from '../components/Sidebar';
import Dashboard from '../components/Dashboard';
import TextToImage from '../components/TextToImage';
import AiCodeMaker from '../components/AiCodeMaker';
import YouTubeThumbnail from '../components/YouTubeThumbnail';
import Credits from '../components/Credits';
import ComingSoon from '../components/ComingSoon';
import About from '../components/About';
import TextToVideo from '../components/TextToVideo';
import CreditStore from '../components/CreditStore';
import AiChatbot from '../components/AiChatbot';
import AdminPanel from '../components/AdminPanel';
import { AdminProvider } from '../contexts/AdminContext';
import { ChatHistoryProvider } from '../contexts/ChatHistoryContext';

// Separate component that uses useAdmin hook
const MainApp = () => {
  const { user, loading } = useAuth();
  const { credits, showCreditAlert, setShowCreditAlert, useCredits } = useCreditSystem();
  const { getUserBanStatus } = useAdmin();
  const [showSplash, setShowSplash] = useState(true);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [currentPage, setCurrentPage] = useState('home');
  const [showCreditModal, setShowCreditModal] = useState(false);
  const [banData, setBanData] = useState<any>(null);
  const [banStatusChecked, setBanStatusChecked] = useState(false);

  const handleSplashComplete = () => {
    setShowSplash(false);
  };

  // Check ban status when user logs in
  useEffect(() => {
    const checkBanStatus = async () => {
      if (user && !banStatusChecked) {
        try {
          const banStatus = await getUserBanStatus(user.uid);
          setBanData(banStatus);
          console.log('Ban status checked:', banStatus);
        } catch (error) {
          console.error('Error checking ban status:', error);
        } finally {
          setBanStatusChecked(true);
        }
      }
    };

    if (user) {
      checkBanStatus();
    } else {
      setBanStatusChecked(true);
    }
  }, [user, getUserBanStatus, banStatusChecked]);

  // Show credit alert popup when credits are low (only if user is not banned)
  useEffect(() => {
    if (showCreditAlert && user && !banData) {
      setShowCreditModal(true);
      setShowCreditAlert(false);
    }
  }, [showCreditAlert, user, setShowCreditAlert, banData]);

  // Credit Modal Component
  const CreditModal = () => (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-gray-800 rounded-xl p-6 max-w-md w-full border border-gray-700">
        <div className="text-center">
          <div className="w-16 h-16 bg-red-500/20 rounded-full flex items-center justify-center mx-auto mb-4">
            <span className="text-red-400 text-2xl">⚠️</span>
          </div>
          <h3 className="text-white text-xl font-bold mb-2">Credits कम हो गए हैं!</h3>
          <p className="text-gray-300 mb-4">
            आपके पास केवल {credits} credits बचे हैं। Credits section में जाकर free credits पाएं।
          </p>
          <div className="flex space-x-3">
            <button
              onClick={() => {
                setShowCreditModal(false);
                setCurrentPage('credits');
              }}
              className="flex-1 bg-gradient-to-r from-purple-600 to-pink-600 text-white py-2 px-4 rounded-lg font-medium hover:opacity-90"
            >
              Go to Credits
            </button>
            <button
              onClick={() => setShowCreditModal(false)}
              className="flex-1 bg-gray-700 text-gray-300 py-2 px-4 rounded-lg font-medium hover:bg-gray-600"
            >
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  );

  const renderCurrentPage = () => {
    switch (currentPage) {
      case 'home':
        return <Dashboard onNavigate={setCurrentPage} credits={credits} />;
      case 'text-to-image':
        return <TextToImage credits={credits} onUseCredit={() => useCredits('textToImage')} />;
      case 'ai-code-maker':
        return <AiCodeMaker credits={credits} onUseCredit={() => useCredits('pythonCode')} />;
      case 'text-to-video':
        return <TextToVideo credits={credits} onUseCredit={() => useCredits('textToVideo')} />;
      case 'youtube-thumbnail':
        return <YouTubeThumbnail credits={credits} onUseCredit={() => useCredits('youtubeThumnail')} />;
      case 'credits':
        return <Credits onNavigate={setCurrentPage} />;
      case 'credit-store':
        return <CreditStore />;
      case 'ai-chat':
        return <AiChatbot />;
      case 'about':
        return <About />;
      case 'admin':
        return <AdminPanel />;
      default:
        return <Dashboard onNavigate={setCurrentPage} credits={credits} />;
    }
  };

  // Only show loading circle if auth is loading
  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-900 via-purple-800 to-pink-800 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-white"></div>
      </div>
    );
  }

  if (showSplash) {
    return <SplashScreen onComplete={handleSplashComplete} />;
  }

  if (!user) {
    return <AuthScreen />;
  }

  // Show ban screen if user is banned - this takes priority over everything else
  if (banData) {
    return <BanScreen banData={banData} />;
  }

  return (
    <ChatHistoryProvider>
      <div className="min-h-screen bg-gradient-to-br from-gray-900 via-purple-900 to-gray-900">
        <Sidebar
          isOpen={sidebarOpen}
          onToggle={() => setSidebarOpen(!sidebarOpen)}
          currentPage={currentPage}
          onNavigate={setCurrentPage}
          credits={credits}
        />
        
        <div className={`min-h-screen transition-all duration-300 ${sidebarOpen ? 'lg:ml-72' : 'lg:ml-0'}`}>
          <main className="relative pt-16 lg:pt-0">
            {renderCurrentPage()}
          </main>
        </div>

        {showCreditModal && <CreditModal />}
      </div>
    </ChatHistoryProvider>
  );
};

const Index = () => {
  return (
    <AdminProvider>
      <MainApp />
    </AdminProvider>
  );
};

export default Index;