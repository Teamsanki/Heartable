
export interface SunoGenerateRequest {
  prompt: string;
  style: string;
  title: string;
  customMode?: boolean;
  instrumental?: boolean;
  model?: string;
  negativeTags?: string;
  callBackUrl?: string;
}

export interface SunoGenerateResponse {
  id: string;
  status: string;
  audioUrl?: string;
  title: string;
  style: string;
  duration?: number;
  createdAt: string;
  audio_url?: string;
  video_url?: string;
  image_url?: string;
  lyric?: string;
  task_id?: string;
}

export class SunoApiService {
  private baseUrl = 'https://api.suno.ai';
  private apiKey = '6124d6ee8c25d54f28ada94d903ffa1b';

  constructor() {
    console.log('🎵 Suno API Service initialized with official API key');
  }

  setApiKey(apiKey: string) {
    this.apiKey = apiKey;
  }

  async generateMusic(request: SunoGenerateRequest): Promise<SunoGenerateResponse> {
    const songData = {
      prompt: request.prompt,
      style: request.style,
      title: request.title,
      custom_mode: false,
      instrumental: request.instrumental || false,
      model: 'chirp-v3-5',
      tags: request.style,
    };

    console.log('🎵 Official Suno API Request:', JSON.stringify(songData, null, 2));
    console.log('🎵 Using API Key:', this.apiKey.substring(0, 8) + '...');

    try {
      // Use fetch with proper CORS and headers
      const response = await fetch(`${this.baseUrl}/song`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${this.apiKey}`,
          'Accept': 'application/json',
        },
        body: JSON.stringify(songData),
        mode: 'cors', // Enable CORS
      });

      console.log('🎵 Response Status:', response.status);
      console.log('🎵 Response OK:', response.ok);

      const responseText = await response.text();
      console.log('🎵 Raw Response:', responseText);

      if (!response.ok) {
        console.error('❌ Suno API Error:', {
          status: response.status,
          statusText: response.statusText,
          body: responseText
        });
        
        // Handle specific error cases
        if (response.status === 401) {
          throw new Error('Invalid API key - Please check your Suno API key');
        } else if (response.status === 429) {
          throw new Error('Rate limit exceeded - Please wait and try again');
        } else if (response.status === 500) {
          throw new Error('Suno API server error - Please try again later');
        }
        
        throw new Error(`Suno API error ${response.status}: ${responseText}`);
      }

      let data;
      try {
        data = JSON.parse(responseText);
      } catch (parseError) {
        console.error('❌ JSON Parse Error:', parseError);
        throw new Error('Invalid response format from Suno API');
      }
      
      console.log('🎵 Parsed Response:', JSON.stringify(data, null, 2));
      
      // Handle the response format
      const result = {
        id: data.task_id || data.id || 'unknown',
        status: 'pending',
        title: request.title,
        style: request.style,
        audioUrl: data.audio_url,
        audio_url: data.audio_url,
        video_url: data.video_url,
        image_url: data.image_url,
        lyric: data.lyric,
        duration: data.duration,
        createdAt: new Date().toISOString(),
        task_id: data.task_id || data.id
      };
      
      console.log('✅ Final Result:', result);
      return result;
    } catch (error) {
      console.error('❌ Network/Fetch Error:', error);
      
      if (error instanceof TypeError && error.message.includes('fetch')) {
        throw new Error('Network connection failed - Please check your internet connection');
      }
      
      if (error instanceof Error) {
        throw error;
      }
      
      throw new Error('Unknown error occurred during song generation');
    }
  }

  async checkStatus(taskId: string): Promise<SunoGenerateResponse> {
    console.log(`🔍 Checking status for task: ${taskId}`);
    
    try {
      const response = await fetch(`${this.baseUrl}/song/${taskId}`, {
        headers: {
          'Authorization': `Bearer ${this.apiKey}`,
          'Accept': 'application/json',
        },
        mode: 'cors',
      });

      console.log('🔍 Status Response:', response.status, response.ok);

      const responseText = await response.text();
      console.log('🔍 Status Raw Response:', responseText);

      if (!response.ok) {
        console.error('❌ Status check error:', {
          status: response.status,
          statusText: response.statusText,
          body: responseText
        });
        
        throw new Error(`Status check failed ${response.status}: ${responseText}`);
      }

      let result;
      try {
        result = JSON.parse(responseText);
      } catch (parseError) {
        console.error('❌ Status JSON Parse Error:', parseError);
        throw new Error('Invalid status response format');
      }
      
      console.log('📊 Status Parsed Response:', JSON.stringify(result, null, 2));
      
      // Normalize the response
      if (result.audio_url && !result.audioUrl) {
        result.audioUrl = result.audio_url;
      }
      
      return result;
    } catch (error) {
      console.error('❌ Status check error:', error);
      
      if (error instanceof TypeError && error.message.includes('fetch')) {
        throw new Error('Network connection failed during status check');
      }
      
      if (error instanceof Error) {
        throw error;
      }
      
      throw new Error('Unknown error during status check');
    }
  }

  getAudioUrl(taskId: string): string {
    return `${this.baseUrl}/audio/${taskId}`;
  }
}

export const sunoApi = new SunoApiService();
