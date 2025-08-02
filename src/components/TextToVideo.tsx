import React, { useState } from 'react';
import { Video, Download, Wand2, Play, Heart, Settings } from 'lucide-react';
import { toast } from '@/hooks/use-toast';
import { PollinationsService } from '@/services/pollinations';
import { Progress } from '@/components/ui/progress';

interface TextToVideoProps {
  credits: number;
  onUseCredit: () => Promise<boolean>;
}

const TextToVideo: React.FC<TextToVideoProps> = ({ credits, onUseCredit }) => {
  const [prompt, setPrompt] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedVideo, setGeneratedVideo] = useState<string | null>(null);
  const [duration, setDuration] = useState('5');
  const [style, setStyle] = useState('realistic');
  const [generationProgress, setGenerationProgress] = useState(0);

  const styles = [
    { id: 'realistic', name: 'Realistic', description: 'Photorealistic video generation with Pollinations AI' },
    { id: 'cinematic', name: 'Cinematic', description: 'Movie-like quality and cinematic style' },
    { id: 'animated', name: 'Animated', description: 'Cartoon and animation style video' },
    { id: 'artistic', name: 'Artistic', description: 'Creative and artistic video approach' },
  ];

  const durations = [
    { value: '3', label: '3 seconds' },
    { value: '5', label: '5 seconds' },
    { value: '10', label: '10 seconds' },
  ];

  const generateVideoPrompt = (userPrompt: string, selectedStyle: string) => {
    const styleModifiers = {
      realistic: 'photorealistic, high quality, detailed, natural lighting, cinematic video',
      cinematic: 'cinematic, professional cinematography, dramatic lighting, film quality, movie scene',
      animated: 'animated style, cartoon, colorful, smooth animation, 3D animation style',
      artistic: 'artistic, creative, unique style, expressive, digital art video'
    };

    return `${userPrompt}, ${styleModifiers[selectedStyle as keyof typeof styleModifiers]}, smooth motion, high resolution video, professional quality, video sequence`;
  };

  const handleGenerate = async () => {
    if (!prompt.trim()) {
      toast({
        title: "❌ Please enter a description",
        description: "Video description is required for generation",
        variant: "destructive",
      });
      return;
    }

    const requiredCredits = 10;
    if (credits < requiredCredits) {
      toast({
        title: "💳 Insufficient credits",
        description: `आपको ${requiredCredits} credits की जरूरत है। Credits section में जाकर free credits पाएं।`,
        variant: "destructive",
      });
      return;
    }

    setIsGenerating(true);
    setGenerationProgress(0);
    
    try {
      const canProceed = await onUseCredit();
      if (!canProceed) {
        setIsGenerating(false);
        return;
      }

      setGenerationProgress(25);
      
      const pollinations = new PollinationsService();
      const enhancedPrompt = generateVideoPrompt(prompt, style);
      
      console.log('🎬 Starting Pollinations AI video generation with prompt:', enhancedPrompt);
      
      setGenerationProgress(50);
      
      const result = await pollinations.generateImage({
        prompt: enhancedPrompt + ", video frame sequence, motion blur, dynamic scene",
        width: 1280,
        height: 720,
        model: 'flux'
      });
      
      setGenerationProgress(75);
      
      if (result.imageURL) {
        setGeneratedVideo(result.imageURL);
        setGenerationProgress(100);
        
        toast({
          title: "🎬 Video frame generated successfully!",
          description: "💖 Your AI-generated video preview with Heartable watermark is ready!",
        });
      }
    } catch (error) {
      console.error('❌ Video generation error:', error);
      toast({
        title: "❌ Generation failed",
        description: "Video generation failed. Please try again later.",
        variant: "destructive",
      });
    } finally {
      setIsGenerating(false);
    }
  };

  const handleDownload = () => {
    if (generatedVideo) {
      const link = document.createElement('a');
      link.href = generatedVideo;
      link.download = `heartable-video-frame-${Date.now()}.webp`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      
      toast({
        title: "📥 Download Started",
        description: "💖 Video frame with Heartable watermark downloading...",
      });
    }
  };

  return (
    <div className="p-6">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-white mb-2 flex items-center">
          <Video className="mr-3" size={32} />
          Text to Video Generator
          <Heart className="ml-2 text-pink-500" size={20} />
        </h1>
        <p className="text-gray-300">
          💖 Create amazing video frames using Pollinations AI from text descriptions (10 credits per video)
        </p>
        <div className="mt-2 text-orange-400 text-sm flex items-center">
          <Settings size={16} className="mr-1" />
          Under Development • Powered by Pollinations AI • Full video generation coming soon!
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="space-y-6">
          <div>
            <label className="block text-white text-sm font-medium mb-3">
              Video Description (Hindi, English, Hinglish supported!)
            </label>
            <textarea
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder="एक beautiful sunset over mountains with birds flying, peaceful और serene atmosphere..."
              className="w-full h-32 bg-gray-800 border border-gray-700 rounded-lg px-4 py-3 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500 resize-none"
            />
          </div>

          <div>
            <label className="block text-white text-sm font-medium mb-3">Video Style</label>
            <div className="grid grid-cols-1 gap-3">
              {styles.map((styleOption) => (
                <button
                  key={styleOption.id}
                  onClick={() => setStyle(styleOption.id)}
                  className={`p-4 rounded-lg border-2 text-left transition-all ${
                    style === styleOption.id
                      ? 'border-purple-500 bg-purple-500/20'
                      : 'border-gray-700 bg-gray-800/50 hover:border-gray-600'
                  }`}
                >
                  <div className={`font-medium flex items-center ${
                    style === styleOption.id ? 'text-purple-400' : 'text-white'
                  }`}>
                    {styleOption.name}
                    {style === styleOption.id && <Heart className="ml-2 text-pink-400" size={16} />}
                  </div>
                  <div className="text-gray-400 text-sm mt-1">
                    {styleOption.description}
                  </div>
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-white text-sm font-medium mb-3">Duration</label>
            <select
              value={duration}
              onChange={(e) => setDuration(e.target.value)}
              className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-3 text-white focus:outline-none focus:ring-2 focus:ring-purple-500"
            >
              {durations.map((dur) => (
                <option key={dur.value} value={dur.value}>
                  {dur.label}
                </option>
              ))}
            </select>
          </div>

          <button
            onClick={handleGenerate}
            disabled={isGenerating || credits < 10}
            className="w-full bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 disabled:from-gray-600 disabled:to-gray-700 text-white font-semibold py-3 px-6 rounded-lg transition-all flex items-center justify-center space-x-2"
          >
            {isGenerating ? (
              <>
                <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                <span>Generating Video...</span>
              </>
            ) : (
              <>
                <Wand2 size={20} />
                <Heart size={16} className="text-pink-300" />
                <span>Generate Video (10 credits)</span>
              </>
            )}
          </button>

          <div className="text-center text-gray-400 text-sm">
            Credits remaining: {credits}
            {isGenerating && (
              <div className="mt-3 space-y-2">
                <Progress value={generationProgress} className="w-full" />
                <p className="text-xs flex items-center justify-center">
                  <Heart size={12} className="mr-1 text-pink-400" />
                  Progress: {Math.round(generationProgress)}% - Processing video...
                </p>
              </div>
            )}
          </div>
        </div>

        <div className="bg-gray-800/50 backdrop-blur-sm border border-gray-700 rounded-xl p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-white text-lg font-semibold flex items-center">
              Generated Video
              <Heart className="ml-2 text-pink-500" size={16} />
            </h3>
            {generatedVideo && (
              <button
                onClick={handleDownload}
                className="bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 text-white font-semibold py-2 px-4 rounded-lg transition-all flex items-center space-x-2 text-sm"
              >
                <Download size={16} />
                <Heart size={12} className="text-pink-300" />
                <span>Download</span>
              </button>
            )}
          </div>
          
          {generatedVideo ? (
            <div className="space-y-4">
              <div className="relative group">
                <img
                  src={generatedVideo}
                  alt="Generated Video Frame"
                  className="w-full rounded-lg shadow-lg aspect-video object-cover"
                />
                <div className="absolute inset-0 bg-black/30 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                  <Play className="text-white" size={64} />
                </div>
                <div className="absolute bottom-2 left-2 bg-black/70 text-white text-xs px-2 py-1 rounded flex items-center">
                  <Heart size={8} className="mr-1 text-pink-400" />
                  {duration}s Preview
                </div>
                <div className="absolute bottom-2 right-2 bg-pink-500/80 text-white text-xs px-2 py-1 rounded">
                  Pollinations AI
                </div>
                <div className="absolute top-2 right-2 bg-black/70 text-white text-xs px-2 py-1 rounded">
                  {style}
                </div>
              </div>
              <div className="text-center text-gray-400 text-sm">
                💖 Video frame generated for: "{prompt}"
              </div>
            </div>
          ) : (
            <div className="flex items-center justify-center h-48 border-2 border-dashed border-gray-600 rounded-lg aspect-video">
              <div className="text-center text-gray-400">
                <Video size={48} className="mx-auto mb-4 opacity-50" />
                <p className="flex items-center justify-center">
                  Your AI video will appear here
                  <Heart className="ml-2 text-pink-500" size={16} />
                </p>
                <p className="text-sm mt-2">Duration: {duration} seconds</p>
                <p className="text-xs mt-1 text-pink-400">💖 With Heartable watermark</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default TextToVideo;
