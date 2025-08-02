
import React from 'react';
import { 
  Home, 
  Image, 
  Edit, 
  Code, 
  Video, 
  Youtube, 
  Heart,
  Info,
  LogOut,
  Menu,
  X,
  Sparkles,
  ShoppingCart,
  MessageCircle,
  ChevronLeft,
  ChevronRight
} from 'lucide-react';
import Logo from './Logo';
import { auth } from '../config/firebase';
import { signOut } from 'firebase/auth';
import { toast } from '@/hooks/use-toast';
import { useAuthState } from 'react-firebase-hooks/auth';

interface SidebarProps {
  isOpen: boolean;
  onToggle: () => void;
  currentPage: string;
  onNavigate: (page: string) => void;
  credits: number;
}

const Sidebar: React.FC<SidebarProps> = ({ 
  isOpen, 
  onToggle, 
  currentPage, 
  onNavigate,
  credits 
}) => {
  const [user] = useAuthState(auth);
  const isAdmin = user?.email === 'schoudhary11256@gmail.com';

  const handleLogout = async () => {
    try {
      await signOut(auth);
      toast({
        title: "Logged out successfully",
        description: "आप successfully logout हो गए हैं।",
      });
    } catch (error) {
      toast({
        title: "Logout failed",
        description: "कुछ गलत हुआ है। फिर से try करें।",
        variant: "destructive",
      });
    }
  };

  const menuItems = [
    { id: 'home', label: 'Dashboard', icon: Home },
    { id: 'ai-chat', label: 'AI Chat', icon: MessageCircle },
    { id: 'text-to-image', label: 'Text to Image', icon: Image },
    { id: 'ai-code-maker', label: 'AI Code Maker', icon: Code },
    { id: 'text-to-video', label: 'Text to Video', icon: Video },
    { id: 'youtube-thumbnail', label: 'YouTube Thumbnails', icon: Youtube },
    { id: 'credits', label: 'Credits', icon: Heart },
    { id: 'about', label: 'About', icon: Info },
    ...(isAdmin ? [{ id: 'admin', label: 'Admin Panel', icon: ShoppingCart }] : []),
  ];

  return (
    <>
      {/* Mobile menu button */}
      <button
        onClick={onToggle}
        className="lg:hidden fixed top-4 right-4 z-50 p-2 bg-gray-800 text-white rounded-lg"
      >
        {isOpen ? <X size={24} /> : <Menu size={24} />}
      </button>

      {/* Desktop toggle button - Fixed positioning */}
      <button
        onClick={onToggle}
        className={`hidden lg:block fixed top-4 z-50 p-2 bg-gray-800 text-white rounded-lg hover:bg-gray-700 transition-all duration-300 ${
          isOpen ? 'right-[284px]' : 'right-4'
        }`}
      >
        {isOpen ? <ChevronLeft size={20} /> : <ChevronRight size={20} />}
      </button>

      {/* Backdrop for mobile */}
      {isOpen && (
        <div 
          className="lg:hidden fixed inset-0 bg-black bg-opacity-50 z-30"
          onClick={onToggle}
        />
      )}

      {/* Sidebar */}
      <div className={`fixed right-0 top-0 h-full w-72 bg-gray-900 border-r border-gray-800 z-40 transform transition-transform duration-300 ${
        isOpen ? 'translate-x-0' : '-translate-x-full'
      } lg:${isOpen ? 'translate-x-0' : '-translate-x-full'}`}>
        <div className="flex flex-col h-full">
          {/* Logo */}
          <div className="p-6 border-b border-gray-800">
            <Logo />
          </div>

          {/* User info and credits */}
          <div className="p-4 border-b border-gray-800">
            <div className="flex items-center space-x-3 mb-3">
              {user?.photoURL ? (
                <img 
                  src={user.photoURL} 
                  alt={user.displayName || 'User'} 
                  className="w-10 h-10 rounded-full border-2 border-purple-500"
                />
              ) : (
                <div className="w-10 h-10 bg-gradient-to-r from-purple-500 to-pink-500 rounded-full flex items-center justify-center">
                  <span className="text-white font-bold text-sm">
                    {user?.displayName?.charAt(0) || 'U'}
                  </span>
                </div>
              )}
              <div>
                <p className="text-white font-medium text-sm">{user?.displayName || 'User'}</p>
                <p className="text-gray-400 text-xs">{user?.email}</p>
              </div>
            </div>
            
            {/* Credits display */}
            <div className="bg-gradient-to-r from-purple-600 to-pink-600 rounded-lg p-3 mb-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <Sparkles className="text-white" size={16} />
                  <span className="text-white text-sm font-medium">Credits</span>
                </div>
                <span className="text-white font-bold">{credits}</span>
              </div>
            </div>

            {/* Buy Credits button */}
            <button
              onClick={() => onNavigate('credit-store')}
              className="w-full bg-gradient-to-r from-green-600 to-blue-600 hover:from-green-700 hover:to-blue-700 text-white font-medium py-2 px-4 rounded-lg flex items-center justify-center space-x-2 transition-all"
            >
              <ShoppingCart size={16} />
              <span>Buy Credits</span>
            </button>
          </div>

          {/* Navigation */}
          <nav className="flex-1 overflow-y-auto p-4">
            <ul className="space-y-2">
              {menuItems.map((item) => {
                const Icon = item.icon;
                const isActive = currentPage === item.id;
                
                return (
                  <li key={item.id}>
                    <button
                      onClick={() => {
                        onNavigate(item.id);
                        // Close sidebar on mobile after navigation
                        if (window.innerWidth < 1024) {
                          onToggle();
                        }
                      }}
                      className={`w-full flex items-center space-x-3 px-4 py-3 rounded-lg transition-colors ${
                        isActive 
                          ? 'bg-gradient-to-r from-purple-600 to-pink-600 text-white' 
                          : 'text-gray-300 hover:bg-gray-800 hover:text-white'
                      }`}
                    >
                      <Icon size={20} />
                      <span className="font-medium">{item.label}</span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </nav>

          {/* Logout */}
          <div className="p-4 border-t border-gray-800">
            <button
              onClick={handleLogout}
              className="w-full flex items-center space-x-3 px-4 py-3 text-gray-300 hover:bg-gray-800 hover:text-white rounded-lg transition-colors"
            >
              <LogOut size={20} />
              <span className="font-medium">Logout</span>
            </button>
          </div>
        </div>
      </div>
    </>
  );
};

export default Sidebar;