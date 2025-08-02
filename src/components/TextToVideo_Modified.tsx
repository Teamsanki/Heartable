
import React, { useState } from 'react';
import { Video, Download, Wand2, Play, Heart, Settings } from 'lucide-react';
import { toast } from '@/hooks/use-toast';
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
    { id: 'cinematic', name: 'Cinematic', description: 'Movie-like quality with dramatic lighting and movement' },
    { id: 'cartoon', name: 'Cartoon', description: '2D animation, colorful and playful scenes' }
  ];

  const generateVideo = async () => {
    if (!prompt.trim()) {
      toast({ title: 'Please enter a prompt', variant: 'destructive' });
      return;
    }

    const allowed = await onUseCredit();
    if (!allowed) return;

    setIsGenerating(true);
    setGenerationProgress(10);

    try {
      const response = await fetch('https://api.pollinations.ai/prompt', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt: prompt + ', ' + style,
          duration: duration,
          model: 'stable-diffusion-v1-5',
          format: 'gif'
        })
      });

      setGenerationProgress(70);
      const data = await response.json();

      if (data.output_url) {
        setGeneratedVideo(data.output_url);
        toast({ title: 'Video generated successfully!' });
      } else {
        toast({ title: 'Failed to generate video', variant: 'destructive' });
      }
    } catch (err) {
      toast({ title: 'Error generating video', description: String(err), variant: 'destructive' });
    }

    setGenerationProgress(100);
    setIsGenerating(false);
  };

  return (
    <div className="space-y-4">
      <div>
        <label>Enter Prompt:</label>
        <input
          className="w-full p-2 border rounded"
          type="text"
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          placeholder="A scenic mountain sunset with birds flying"
        />
      </div>

      <div>
        <label>Style:</label>
        <select
          className="w-full p-2 border rounded"
          value={style}
          onChange={(e) => setStyle(e.target.value)}
        >
          {styles.map((s) => (
            <option key={s.id} value={s.id}>{s.name}</option>
          ))}
        </select>
      </div>

      <div>
        <label>Duration (seconds):</label>
        <input
          className="w-full p-2 border rounded"
          type="number"
          value={duration}
          onChange={(e) => setDuration(e.target.value)}
          min={1}
          max={15}
        />
      </div>

      <button
        className="px-4 py-2 bg-blue-600 text-white rounded"
        onClick={generateVideo}
        disabled={isGenerating}
      >
        {isGenerating ? 'Generating...' : 'Generate Video'}
      </button>

      {isGenerating && <Progress value={generationProgress} />}

      {generatedVideo && (
        <div className="mt-4">
          <video src={generatedVideo} controls loop autoPlay className="w-full rounded" />
          <a href={generatedVideo} download className="block mt-2 text-blue-500 underline">Download Video</a>
        </div>
      )}
    </div>
  );
};

export default TextToVideo;
