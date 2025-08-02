import React, { useState } from 'react';
import { Download, Wand2, Sparkles, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { PollinationsService } from '../services/pollinations';
import { toast } from '@/hooks/use-toast';

interface TextToImageProps {
  credits: number;
  onUseCredit: () => Promise<boolean>;
}

const TextToImage: React.FC<TextToImageProps> = ({ credits, onUseCredit }) => {
  const [prompt, setPrompt] = useState('');
  const [generatedImage, setGeneratedImage] = useState<string | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [seed, setSeed] = useState<number | null>(null);

  const pollinationsService = new PollinationsService();

  const handleGenerate = async () => {
    if (!prompt.trim()) {
      toast({
        title: 'Prompt required',
        description: 'Please enter a description for the image',
        variant: 'destructive',
      });
      return;
    }

    const canUseCredit = await onUseCredit();
    if (!canUseCredit) return;

    setIsGenerating(true);

    try {
      const result = await pollinationsService.generateImage({
        prompt,
        seed: Math.floor(Math.random() * 1000000),
      });

      setGeneratedImage(result.imageURL);
      setSeed(result.seed);

      toast({
        title: 'Image generated successfully! 🎨',
        description: `Used 6 credits. Remaining: ${credits - 6}`,
      });
    } catch (error) {
      console.error('❌ Generation failed:', error);
      toast({
        title: 'Generation failed',
        description: 'Please try again with a different prompt',
        variant: 'destructive',
      });
    } finally {
      setIsGenerating(false);
    }
  };

  const handleDownload = () => {
    if (generatedImage) {
      const link = document.createElement('a');
      link.href = generatedImage;
      link.download = `generated-image-${Date.now()}.png`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    }
  };

  return (
    <div className="p-6">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-white mb-2 flex items-center">
          <Wand2 className="mr-3" size={32} />
          Text to Image
        </h1>
        <p className="text-gray-300">
          Create AI-generated images from your own text using Pollinations AI
        </p>
        <div className="mt-4 flex items-center space-x-4">
          <div className="flex items-center space-x-2 bg-blue-500/20 px-4 py-2 rounded-lg">
            <Sparkles className="text-blue-400" size={20} />
            <span className="text-blue-400 font-semibold">Credits: {credits}</span>
          </div>
          <div className="text-gray-400 text-sm">6 credits per image</div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="space-y-6">
          <div className="bg-gray-800/50 backdrop-blur-sm border border-gray-700 rounded-xl p-6">
            <h2 className="text-white text-xl font-semibold mb-4">Generate Image</h2>
            <div className="space-y-4">
              <div>
                <label className="block text-gray-300 mb-2">Describe your image</label>
                <Input
                  value={prompt}
                  onChange={(e) => setPrompt(e.target.value)}
                  placeholder="Example: A Punjabi boy riding a dragon in sky"
                  className="bg-gray-700 border-gray-600 text-white placeholder-gray-400"
                  disabled={isGenerating}
                />
              </div>

              <Button
                onClick={handleGenerate}
                disabled={isGenerating || credits < 6}
                className="w-full bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white font-semibold py-3"
              >
                {isGenerating ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Generating...
                  </>
                ) : (
                  <>
                    <Wand2 className="mr-2 h-4 w-4" />
                    Generate Image (6 credits)
                  </>
                )}
              </Button>

              {credits < 6 && (
                <p className="text-red-400 text-sm text-center">
                  Insufficient credits. Need 6 credits to generate an image.
                </p>
              )}
            </div>
          </div>
        </div>

        <div className="space-y-6">
          <div className="bg-gray-800/50 backdrop-blur-sm border border-gray-700 rounded-xl p-6">
            <h2 className="text-white text-xl font-semibold mb-4">Generated Image</h2>

            {generatedImage ? (
              <div className="space-y-4">
                <img
                  src={generatedImage}
                  alt="Generated"
                  className="w-full h-auto rounded-lg border border-gray-600"
                />
                <div className="flex items-center justify-between">
                  <div className="text-gray-400 text-sm">
                    {seed && `Seed: ${seed}`}
                  </div>
                  <Button
                    onClick={handleDownload}
                    variant="outline"
                    className="border-gray-600 text-gray-300 hover:bg-gray-700"
                  >
                    <Download className="mr-2 h-4 w-4" />
                    Download
                  </Button>
                </div>
              </div>
            ) : (
              <div className="text-center text-gray-400 py-12">
                <Wand2 size={48} className="mx-auto mb-4 opacity-50" />
                <p>Your generated image will appear here</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default TextToImage;
