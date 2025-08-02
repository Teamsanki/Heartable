
export interface PollinationsImageParams {
  prompt: string;
  width?: number;
  height?: number;
  seed?: number;
  model?: string;
}

export interface GeneratedImage {
  imageURL: string;
  prompt: string;
  seed: number;
}

export class PollinationsService {
  private baseUrl = 'https://image.pollinations.ai/prompt';

  async generateImage(params: PollinationsImageParams): Promise<GeneratedImage> {
    try {
      console.log('🎨 Generating image with Pollinations AI:', params);
      
      const { prompt, width = 1024, height = 1024, seed, model = 'flux' } = params;
      
      // Clean and enhance the prompt
      const enhancedPrompt = this.enhancePrompt(prompt);
      
      // Build URL with parameters
      const url = new URL(this.baseUrl);
      url.pathname = `/prompt/${encodeURIComponent(enhancedPrompt)}`;
      
      // Add query parameters
      const searchParams = new URLSearchParams({
        width: width.toString(),
        height: height.toString(),
        model: model,
        nologo: 'true',
        enhance: 'true'
      });
      
      if (seed) {
        searchParams.append('seed', seed.toString());
      }
      
      url.search = searchParams.toString();
      
      console.log('📤 Pollinations URL:', url.toString());
      
      // Test image accessibility
      const response = await fetch(url.toString());
      if (!response.ok) {
        throw new Error('Failed to generate image');
      }
      
      const finalSeed = seed || Math.floor(Math.random() * 1000000);
      
      // Add Heartable watermark
      const watermarkedUrl = await this.addHeartableWatermark(url.toString());
      
      return {
        imageURL: watermarkedUrl,
        prompt: enhancedPrompt,
        seed: finalSeed
      };
    } catch (error) {
      console.error('❌ Pollinations generation error:', error);
      throw new Error('Image generation failed. Please try again.');
    }
  }

  private enhancePrompt(prompt: string): string {
    // Add quality enhancers while preserving user intent
    const qualityTerms = 'high quality, detailed, professional, masterpiece';
    
    // Check if prompt already has quality terms
    const hasQualityTerms = /high.?quality|detailed|professional|masterpiece|4k|hd/i.test(prompt);
    
    if (hasQualityTerms) {
      return prompt;
    } else {
      return `${prompt}, ${qualityTerms}`;
    }
  }

  async addHeartableWatermark(imageUrl: string): Promise<string> {
    try {
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');
      if (!ctx) return imageUrl;

      const img = new Image();
      img.crossOrigin = 'anonymous';
      
      return new Promise((resolve) => {
        img.onload = () => {
          canvas.width = img.width;
          canvas.height = img.height;
          
          // Draw original image
          ctx.drawImage(img, 0, 0);
          
          // Add watermark
          const fontSize = Math.max(20, img.width / 35);
          ctx.font = `${fontSize}px Arial`;
          ctx.fillStyle = 'rgba(255, 255, 255, 0.9)';
          ctx.strokeStyle = 'rgba(0, 0, 0, 0.9)';
          ctx.lineWidth = 3;
          
          const watermarkText = '💖 Heartable AI';
          const textWidth = ctx.measureText(watermarkText).width;
          const x = img.width - textWidth - 25;
          const y = img.height - 25;
          
          ctx.strokeText(watermarkText, x, y);
          ctx.fillText(watermarkText, x, y);
          
          canvas.toBlob((blob) => {
            if (blob) {
              const watermarkedUrl = URL.createObjectURL(blob);
              resolve(watermarkedUrl);
            } else {
              resolve(imageUrl);
            }
          }, 'image/webp', 0.95);
        };
        
        img.onerror = () => resolve(imageUrl);
        img.src = imageUrl;
      });
    } catch (error) {
      console.error('❌ Error adding watermark:', error);
      return imageUrl;
    }
  }
}
