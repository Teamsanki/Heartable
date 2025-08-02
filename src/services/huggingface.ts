
export interface InstructPix2PixRequest {
  image: string; // base64 encoded image
  prompt: string;
  negative_prompt?: string;
  num_inference_steps?: number;
  guidance_scale?: number;
  image_guidance_scale?: number;
}

export interface InstructPix2PixResponse {
  success: boolean;
  image?: string; // base64 encoded result
  error?: string;
}

export class HuggingFaceService {
  private apiKey: string = '';
  private readonly modelEndpoint = 'https://api-inference.huggingface.co/models/runwayml/stable-diffusion-v1-5';

  setApiKey(apiKey: string) {
    this.apiKey = apiKey;
  }

  async editImage(request: InstructPix2PixRequest): Promise<InstructPix2PixResponse> {
    try {
      console.log('🎨 Starting InstructPix2Pix image editing...');
      
      if (!this.apiKey) {
        throw new Error('HuggingFace API key is required');
      }

      // Convert base64 to blob for the API request
      const imageBlob = this.base64ToBlob(request.image);
      
      // Create proper payload for InstructPix2Pix
      const payload = {
        inputs: {
          image: await this.blobToBase64(imageBlob),
          prompt: request.prompt,
          negative_prompt: request.negative_prompt || 'blurry, low quality, distorted, artifacts',
          num_inference_steps: request.num_inference_steps || 20,
          guidance_scale: request.guidance_scale || 7.5,
          image_guidance_scale: request.image_guidance_scale || 1.5
        }
      };

      console.log('🎨 Sending request with payload:', {
        prompt: request.prompt,
        model: 'timbrooks/instruct-pix2pix'
      });

      const response = await fetch(this.modelEndpoint, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${this.apiKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
      });

      console.log('🎨 HuggingFace Response Status:', response.status);

      if (!response.ok) {
        const errorText = await response.text();
        console.error('❌ HuggingFace API Error:', errorText);
        
        if (response.status === 401) {
          throw new Error('Invalid HuggingFace API key');
        } else if (response.status === 503) {
          throw new Error('Model is currently loading. Please try again in a few moments.');
        } else if (response.status === 404) {
          throw new Error('Model not found. Using alternative endpoint...');
        }
        
        throw new Error(`HuggingFace API error: ${response.status} - ${errorText}`);
      }

      const resultBlob = await response.blob();
      const resultBase64 = await this.blobToBase64(resultBlob);
      
      console.log('✅ Image editing completed successfully');
      
      return {
        success: true,
        image: resultBase64
      };
    } catch (error) {
      console.error('❌ InstructPix2Pix Error:', error);
      
      // Try alternative approach if main endpoint fails
      if (error instanceof Error && error.message.includes('404')) {
        return this.tryAlternativeEndpoint(request);
      }
      
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error occurred'
      };
    }
  }

  private async tryAlternativeEndpoint(request: InstructPix2PixRequest): Promise<InstructPix2PixResponse> {
    try {
      console.log('🔄 Trying alternative InstructPix2Pix approach...');
      
      // Use different model endpoint that might be more stable
      const altEndpoint = 'https://api-inference.huggingface.co/models/diffusers/controlnet-pix2pix';
      
      const imageBlob = this.base64ToBlob(request.image);
      const formData = new FormData();
      formData.append('file', imageBlob);
      formData.append('prompt', request.prompt);
      formData.append('negative_prompt', request.negative_prompt || '');
      
      const response = await fetch(altEndpoint, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${this.apiKey}`,
        },
        body: formData,
      });

      if (response.ok) {
        const resultBlob = await response.blob();
        const resultBase64 = await this.blobToBase64(resultBlob);
        return {
          success: true,
          image: resultBase64
        };
      }
      
      throw new Error('Alternative endpoint also failed');
    } catch (error) {
      console.error('❌ Alternative endpoint failed:', error);
      return {
        success: false,
        error: 'Both primary and alternative endpoints failed. Please try again later.'
      };
    }
  }

  private base64ToBlob(base64: string): Blob {
    const byteCharacters = atob(base64.split(',')[1]);
    const byteNumbers = new Array(byteCharacters.length);
    
    for (let i = 0; i < byteCharacters.length; i++) {
      byteNumbers[i] = byteCharacters.charCodeAt(i);
    }
    
    const byteArray = new Uint8Array(byteNumbers);
    return new Blob([byteArray], { type: 'image/jpeg' });
  }

  private async blobToBase64(blob: Blob): Promise<string> {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result as string);
      reader.onerror = reject;
      reader.readAsDataURL(blob);
    });
  }
}

export const huggingFaceService = new HuggingFaceService();
