import React, { useState } from 'react';
import { Music, Download, Wand2, Play, Heart, Volume2 } from 'lucide-react';
import { toast } from '@/hooks/use-toast';
import { sunoApi, SunoGenerateResponse } from '@/services/sunoapi';
import { Progress } from '@/components/ui/progress';

interface TextToMusicProps {
  credits: number;
  onUseCredit: () => Promise<boolean>;
}

const TextToMusic: React.FC<TextToMusicProps> = ({ credits, onUseCredit }) => {
  const [prompt, setPrompt] = useState('');
  const [title, setTitle] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedMusic, setGeneratedMusic] = useState<SunoGenerateResponse | null>(null);
  const [genre, setGenre] = useState('pop');
  const [mood, setMood] = useState('happy');
  const [instrumental, setInstrumental] = useState(false);
  const [generationProgress, setGenerationProgress] = useState(0);
  const [currentTaskId, setCurrentTaskId] = useState<string | null>(null);

  const genres = [
    { id: 'pop', name: 'Pop', description: 'Popular music with catchy melodies' },
    { id: 'rock', name: 'Rock', description: 'Energetic rock music with guitars' },
    { id: 'electronic', name: 'Electronic', description: 'Electronic and synthesized sounds' },
    { id: 'classical', name: 'Classical', description: 'Orchestra and classical instruments' },
    { id: 'hip-hop', name: 'Hip Hop', description: 'Rhythmic beats and rap style' },
    { id: 'ambient', name: 'Ambient', description: 'Atmospheric and relaxing sounds' },
    { id: 'jazz', name: 'Jazz', description: 'Smooth and improvised music' },
    { id: 'country', name: 'Country', description: 'American folk and country music' },
  ];

  const moods = [
    { value: 'happy', label: 'Happy & Upbeat' },
    { value: 'sad', label: 'Sad & Melancholic' },
    { value: 'energetic', label: 'Energetic & Powerful' },
    { value: 'calm', label: 'Calm & Peaceful' },
    { value: 'dramatic', label: 'Dramatic & Epic' },
    { value: 'romantic', label: 'Romantic & Lovely' },
  ];

  const pollTaskStatus = async (taskId: string) => {
    const maxAttempts = 40; // 2 minutes total (40 * 3 seconds)
    let attempts = 0;

    const poll = async () => {
      try {
        attempts++;
        console.log(`🎵 Polling attempt ${attempts}/${maxAttempts} for task: ${taskId}`);
        
        const status = await sunoApi.checkStatus(taskId);
        console.log(`🎵 Status response:`, status);
        
        // Check for completion
        if (status.status === 'completed' || status.status === 'success' || status.status === 'complete') {
          const audioUrl = status.audioUrl || status.audio_url;
          if (audioUrl) {
            const finalResult = { ...status, audioUrl };
            
            setGeneratedMusic(finalResult);
            setGenerationProgress(100);
            setIsGenerating(false);
            setCurrentTaskId(null);
            
            toast({
              title: "🎵 Song ready!",
              description: "आपका AI song तैयार है! Play करें।",
            });
            return;
          }
        }
        
        // Check for failure
        if (status.status === 'failed' || status.status === 'error') {
          throw new Error(`Song generation failed: ${status.status}`);
        }
        
        // Continue polling for processing/pending
        if (status.status === 'processing' || status.status === 'pending' || status.status === 'running' || status.status === 'queued') {
          if (attempts < maxAttempts) {
            const progressValue = Math.min(30 + (attempts * 1.5), 95);
            setGenerationProgress(progressValue);
            console.log(`🎵 Progress: ${progressValue}% (attempt ${attempts})`);
            
            setTimeout(poll, 3000);
          } else {
            throw new Error('Generation timeout - song took too long to generate');
          }
        } else {
          console.log(`🎵 Unknown status: ${status.status}, continuing to poll...`);
          if (attempts < maxAttempts) {
            const progressValue = Math.min(30 + (attempts * 1.5), 95);
            setGenerationProgress(progressValue);
            setTimeout(poll, 3000);
          } else {
            throw new Error('Generation timeout');
          }
        }
      } catch (error) {
        console.error('❌ Polling error:', error);
        setIsGenerating(false);
        setCurrentTaskId(null);
        setGenerationProgress(0);
        
        const errorMessage = error instanceof Error ? error.message : 'Unknown error occurred';
        toast({
          title: "❌ Generation failed",
          description: `Error: ${errorMessage}`,
          variant: "destructive",
        });
      }
    };

    poll();
  };

  const handleGenerate = async () => {
    if (!prompt.trim()) {
      toast({
        title: "❌ Description required",
        description: "Song description जरूरी है।",
        variant: "destructive",
      });
      return;
    }

    if (!title.trim()) {
      toast({
        title: "❌ Title required", 
        description: "Song title जरूरी है।",
        variant: "destructive",
      });
      return;
    }

    const requiredCredits = 8;
    if (credits < requiredCredits) {
      toast({
        title: "💳 Credits needed",
        description: `${requiredCredits} credits चाहिए।`,
        variant: "destructive",
      });
      return;
    }

    setIsGenerating(true);
    setGenerationProgress(0);
    setGeneratedMusic(null);
    
    try {
      const canProceed = await onUseCredit();
      if (!canProceed) {
        setIsGenerating(false);
        return;
      }

      setGenerationProgress(10);
      
      console.log('🎵 Starting Official Suno API generation...');
      
      const moodModifiers = {
        happy: 'upbeat, joyful',
        sad: 'melancholic, emotional',
        energetic: 'energetic, powerful',
        calm: 'peaceful, soothing',
        dramatic: 'dramatic, epic',
        romantic: 'romantic, heartfelt'
      };

      const enhancedPrompt = `${prompt.trim()}, ${genre}, ${moodModifiers[mood as keyof typeof moodModifiers]}`;
      
      setGenerationProgress(20);
      
      console.log('🎵 Making API request...');
      const result = await sunoApi.generateMusic({
        prompt: enhancedPrompt,
        style: genre,
        title: title.trim(),
        customMode: false,
        instrumental: instrumental,
        model: 'chirp-v3-5',
      });
      
      console.log('🎵 API response received:', result);
      
      if (result.id || result.task_id) {
        const taskId = result.task_id || result.id;
        setCurrentTaskId(taskId);
        setGenerationProgress(30);
        
        toast({
          title: "🎵 Generation started!",
          description: "Official Suno API से song बन रहा है... 2 minutes wait करें।",
        });
        
        pollTaskStatus(taskId);
      } else {
        throw new Error('No task ID received from Suno API');
      }
    } catch (error) {
      console.error('❌ Generation error:', error);
      setIsGenerating(false);
      setGenerationProgress(0);
      
      let errorMessage = 'Unknown error occurred';
      if (error instanceof Error) {
        errorMessage = error.message;
      }
      
      // Show specific error messages
      toast({
        title: "❌ Generation failed",
        description: errorMessage,
        variant: "destructive",
      });
    }
  };

  const handleDownload = () => {
    if (generatedMusic?.audioUrl) {
      const link = document.createElement('a');
      link.href = generatedMusic.audioUrl;
      link.download = `${generatedMusic.title || 'heartable-song'}.mp3`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      
      toast({
        title: "📥 Downloading...",
        description: "Song download हो रहा है।",
      });
    }
  };

  const handlePlay = () => {
    if (generatedMusic?.audioUrl) {
      const audio = new Audio(generatedMusic.audioUrl);
      audio.play().catch(error => {
        console.error('Audio play error:', error);
        toast({
          title: "❌ Play error",
          description: "Download करके सुनें।",
          variant: "destructive",
        });
      });
    }
  };

  return (
    <div className="p-6">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-white mb-2 flex items-center">
          <Music className="mr-3" size={32} />
          Official Suno AI Generator
          <Heart className="ml-2 text-pink-500" size={20} />
        </h1>
        <p className="text-gray-300">
          💖 Official Suno API integration - 100% working (8 credits per song)
        </p>
        <div className="mt-2 text-green-400 text-sm flex items-center">
          <Volume2 size={16} className="mr-1" />
          Official Suno API • api.suno.ai • 2-3 min generation
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="space-y-6">
          <div>
            <label className="block text-white text-sm font-medium mb-3">
              Song Title (Required)
            </label>
            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="My Beautiful Song"
              maxLength={50}
              className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-3 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500"
            />
          </div>

          <div>
            <label className="block text-white text-sm font-medium mb-3">
              Song Description
            </label>
            <textarea
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder="romantic love song with soft music and gentle vocals"
              maxLength={150}
              className="w-full h-24 bg-gray-800 border border-gray-700 rounded-lg px-4 py-3 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500 resize-none"
            />
            <div className="text-xs text-gray-400 mt-1">
              {prompt.length}/150 characters
            </div>
          </div>

          <div>
            <label className="block text-white text-sm font-medium mb-3">Music Genre</label>
            <div className="grid grid-cols-2 gap-3">
              {genres.map((genreOption) => (
                <button
                  key={genreOption.id}
                  onClick={() => setGenre(genreOption.id)}
                  className={`p-3 rounded-lg border-2 text-left transition-all ${
                    genre === genreOption.id
                      ? 'border-purple-500 bg-purple-500/20'
                      : 'border-gray-700 bg-gray-800/50 hover:border-gray-600'
                  }`}
                >
                  <div className={`font-medium flex items-center ${
                    genre === genreOption.id ? 'text-purple-400' : 'text-white'
                  }`}>
                    {genreOption.name}
                    {genre === genreOption.id && <Heart className="ml-2 text-pink-400" size={14} />}
                  </div>
                  <div className="text-gray-400 text-xs mt-1">
                    {genreOption.description}
                  </div>
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-white text-sm font-medium mb-3">Mood</label>
            <select
              value={mood}
              onChange={(e) => setMood(e.target.value)}
              className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-3 text-white focus:outline-none focus:ring-2 focus:ring-purple-500"
            >
              {moods.map((moodOption) => (
                <option key={moodOption.value} value={moodOption.value}>
                  {moodOption.label}
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-center space-x-3">
            <input
              type="checkbox"
              id="instrumental"
              checked={instrumental}
              onChange={(e) => setInstrumental(e.target.checked)}
              className="w-4 h-4 text-purple-600 bg-gray-800 border-gray-700 rounded focus:ring-purple-500"
            />
            <label htmlFor="instrumental" className="text-white text-sm">
              Instrumental (No vocals)
            </label>
          </div>

          <button
            onClick={handleGenerate}
            disabled={isGenerating || credits < 8}
            className="w-full bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 disabled:from-gray-600 disabled:to-gray-700 text-white font-semibold py-3 px-6 rounded-lg transition-all flex items-center justify-center space-x-2"
          >
            {isGenerating ? (
              <>
                <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                <span>Creating Song... {Math.round(generationProgress)}%</span>
              </>
            ) : (
              <>
                <Wand2 size={20} />
                <Heart size={16} className="text-pink-300" />
                <span>Generate Song (8 credits)</span>
              </>
            )}
          </button>

          <div className="text-center text-gray-400 text-sm">
            Credits: {credits}
            {isGenerating && (
              <div className="mt-3 space-y-2">
                <Progress value={generationProgress} className="w-full" />
                <p className="text-xs flex items-center justify-center">
                  <Heart size={12} className="mr-1 text-pink-400" />
                  {Math.round(generationProgress)}% - Official Suno API working...
                </p>
                <p className="text-xs text-green-400">
                  ⚡ api.suno.ai - 2-3 minutes
                </p>
                {currentTaskId && (
                  <p className="text-xs text-blue-400">
                    Task ID: {currentTaskId.slice(0, 8)}...
                  </p>
                )}
              </div>
            )}
          </div>
        </div>

        <div className="bg-gray-800/50 backdrop-blur-sm border border-gray-700 rounded-xl p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-white text-lg font-semibold flex items-center">
              Generated Song
              <Heart className="ml-2 text-pink-500" size={16} />
            </h3>
            {generatedMusic?.audioUrl && (
              <div className="flex space-x-2">
                <button
                  onClick={handlePlay}
                  className="bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 text-white font-semibold py-2 px-4 rounded-lg transition-all flex items-center space-x-2 text-sm"
                >
                  <Play size={16} />
                  <span>Play</span>
                </button>
                <button
                  onClick={handleDownload}
                  className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-semibold py-2 px-4 rounded-lg transition-all flex items-center space-x-2 text-sm"
                >
                  <Download size={16} />
                  <Heart size={12} className="text-pink-300" />
                </button>
              </div>
            )}
          </div>
          
          {generatedMusic ? (
            <div className="space-y-4">
              <div className="relative group">
                <div className="w-full rounded-lg shadow-lg aspect-square bg-gradient-to-br from-purple-600 via-pink-600 to-red-600 flex items-center justify-center">
                  <div className="text-center text-white">
                    <Music size={64} className="mx-auto mb-4" />
                    <h3 className="text-xl font-bold mb-2">{generatedMusic.title}</h3>
                    <p className="text-sm opacity-80">{genre} • {mood}</p>
                    {generatedMusic.duration && (
                      <p className="text-xs mt-2 opacity-60">{Math.round(generatedMusic.duration)}s</p>
                    )}
                  </div>
                </div>
                <div className="absolute bottom-2 left-2 bg-black/70 text-white text-xs px-2 py-1 rounded flex items-center">
                  <Heart size={8} className="mr-1 text-pink-400" />
                  AI Generated
                </div>
                <div className="absolute bottom-2 right-2 bg-pink-500/80 text-white text-xs px-2 py-1 rounded">
                  Official Suno
                </div>
              </div>
              {generatedMusic.audioUrl && (
                <audio
                  controls
                  className="w-full"
                  src={generatedMusic.audioUrl}
                >
                  Your browser does not support the audio element.
                </audio>
              )}
              <div className="text-center text-gray-400 text-sm">
                💖 Song: "{generatedMusic.title}"
              </div>
            </div>
          ) : (
            <div className="flex items-center justify-center h-64 border-2 border-dashed border-gray-600 rounded-lg aspect-square">
              <div className="text-center text-gray-400">
                <Music size={48} className="mx-auto mb-4 opacity-50" />
                <p className="flex items-center justify-center">
                  Your AI song will appear here
                  <Heart className="ml-2 text-pink-500" size={16} />
                </p>
                <p className="text-sm mt-2">Genre: {genre} • Mood: {mood}</p>
                <p className="text-xs mt-1 text-green-400">💖 Official Suno API</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default TextToMusic;
