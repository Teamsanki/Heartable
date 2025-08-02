
import React from 'react';
import { Video, Music, Clock, Image } from 'lucide-react';

interface ComingSoonProps {
  type: 'video' | 'music' | 'image';
  title: string;
  description: string;
}

const ComingSoon: React.FC<ComingSoonProps> = ({ type, title, description }) => {
  const getIcon = () => {
    switch (type) {
      case 'video':
        return Video;
      case 'music':
        return Music;
      case 'image':
        return Image;
      default:
        return Video;
    }
  };

  const Icon = getIcon();
  
  const getGradient = () => {
    switch (type) {
      case 'video':
        return 'from-purple-500 to-pink-600';
      case 'music':
        return 'from-pink-500 to-red-600';
      case 'image':
        return 'from-blue-500 to-purple-600';
      default:
        return 'from-purple-500 to-pink-600';
    }
  };

  const gradient = getGradient();

  return (
    <div className="p-6">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-white mb-2 flex items-center">
          <Icon className="mr-3" size={32} />
          {title}
        </h1>
        <p className="text-gray-300">{description}</p>
      </div>

      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center max-w-md">
          <div className={`w-24 h-24 bg-gradient-to-r ${gradient} rounded-full flex items-center justify-center mx-auto mb-6`}>
            <Clock className="text-white" size={48} />
          </div>
          
          <h2 className="text-2xl font-bold text-white mb-4">Coming Soon!</h2>
          <p className="text-gray-300 mb-6">
            We're working hard to bring you amazing {type} generation capabilities. 
            This feature will be available soon with support for cutting-edge AI models.
          </p>
          
          <div className="bg-gray-800/50 backdrop-blur-sm border border-gray-700 rounded-xl p-6">
            <h3 className="text-white font-semibold mb-3">What to expect:</h3>
            <ul className="text-left text-gray-300 space-y-2">
              {type === 'video' ? (
                <>
                  <li>• Generate videos from text descriptions</li>
                  <li>• Multiple video styles and formats</li>
                  <li>• HD quality output</li>
                  <li>• Integration with Runway, Pika Labs</li>
                </>
              ) : type === 'music' ? (
                <>
                  <li>• Create songs from text prompts</li>
                  <li>• Multiple music genres and styles</li>
                  <li>• High-quality audio output</li>
                  <li>• Integration with Suno, Udio</li>
                </>
              ) : (
                <>
                  <li>• Edit images with AI-powered tools</li>
                  <li>• Background removal and replacement</li>
                  <li>• Object removal and enhancement</li>
                  <li>• Style transfer and filters</li>
                </>
              )}
            </ul>
          </div>
          
          <div className="mt-6 text-sm text-gray-400">
            Stay tuned for updates!
          </div>
        </div>
      </div>
    </div>
  );
};

export default ComingSoon;
