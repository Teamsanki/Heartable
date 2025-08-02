
export interface GenerateImageParams {
  positivePrompt: string;
  model?: string;
  numberResults?: number;
  outputFormat?: string;
  CFGScale?: number;
  scheduler?: string;
  strength?: number;
  promptWeighting?: "compel" | "sdEmbeds";
  seed?: number | null;
  lora?: string[];
  width?: number;
  height?: number;
}

export interface GeneratedImage {
  imageURL: string;
  positivePrompt: string;
  seed: number;
  NSFWContent: boolean;
  imageUUID: string;
}

export class RunwareService {
  private ws: WebSocket | null = null;
  private apiKey: string = "key_7ad44711cee775b88a8a8bb0c1f69d477aace59494fd752b09d1d2b1dc2042ba0975cbfdb5349f2f1f824d0b3cdf5e941eae8ee9c436dc7633c3d0761cfc0959";
  private connectionSessionUUID: string | null = null;
  private messageCallbacks: Map<string, (data: any) => void> = new Map();
  private isAuthenticated: boolean = false;
  private connectionPromise: Promise<void> | null = null;
  private reconnectAttempts: number = 0;
  private maxReconnectAttempts: number = 5;

  constructor() {
    this.connectionPromise = this.connect();
  }

  private connect(): Promise<void> {
    return new Promise((resolve, reject) => {
      try {
        console.log("🔄 Connecting to Runware WebSocket...");
        this.ws = new WebSocket("wss://ws-api.runware.ai/v1");
        
        this.ws.onopen = () => {
          console.log("✅ WebSocket connected successfully");
          this.reconnectAttempts = 0;
          this.authenticate().then(() => {
            console.log("🎉 Authentication completed successfully");
            resolve();
          }).catch(reject);
        };

        this.ws.onmessage = (event) => {
          try {
            const response = JSON.parse(event.data);
            console.log("📨 WebSocket message received:", response);
            
            if (response.error || response.errors) {
              console.error("❌ WebSocket error response:", response);
              const errorMessage = response.errorMessage || response.errors?.[0]?.message || "Generation failed";
              reject(new Error(errorMessage));
              return;
            }

            if (response.data) {
              response.data.forEach((item: any) => {
                if (item.taskType === "authentication") {
                  console.log("🔐 Authentication successful, session UUID:", item.connectionSessionUUID);
                  this.connectionSessionUUID = item.connectionSessionUUID;
                  this.isAuthenticated = true;
                } else {
                  const callback = this.messageCallbacks.get(item.taskUUID);
                  if (callback) {
                    console.log("✅ Executing callback for task:", item.taskUUID);
                    callback(item);
                    this.messageCallbacks.delete(item.taskUUID);
                  }
                }
              });
            }
          } catch (error) {
            console.error("❌ Error parsing WebSocket message:", error);
            reject(error);
          }
        };

        this.ws.onerror = (error) => {
          console.error("❌ WebSocket error:", error);
          reject(new Error("WebSocket connection failed"));
        };

        this.ws.onclose = (event) => {
          console.log("🔌 WebSocket closed:", event.code, event.reason);
          this.isAuthenticated = false;
          
          if (this.reconnectAttempts < this.maxReconnectAttempts) {
            this.reconnectAttempts++;
            console.log(`🔄 Attempting to reconnect... (${this.reconnectAttempts}/${this.maxReconnectAttempts})`);
            setTimeout(() => {
              this.connectionPromise = this.connect();
            }, 2000 * this.reconnectAttempts);
          }
        };

        setTimeout(() => {
          if (this.ws && this.ws.readyState === WebSocket.CONNECTING) {
            this.ws.close();
            reject(new Error("Connection timeout"));
          }
        }, 15000);

      } catch (error) {
        console.error("❌ Error creating WebSocket connection:", error);
        reject(error);
      }
    });
  }

  private authenticate(): Promise<void> {
    return new Promise((resolve, reject) => {
      if (!this.ws || this.ws.readyState !== WebSocket.OPEN) {
        reject(new Error("WebSocket not ready for authentication"));
        return;
      }
      
      try {
        const authMessage = [{
          taskType: "authentication",
          apiKey: this.apiKey,
          ...(this.connectionSessionUUID && { connectionSessionUUID: this.connectionSessionUUID }),
        }];
        
        console.log("🔐 Sending authentication message");
        
        const authTimeout = setTimeout(() => {
          reject(new Error("Authentication timeout"));
        }, 15000);

        const authCallback = (event: MessageEvent) => {
          try {
            const response = JSON.parse(event.data);
            if (response.data?.[0]?.taskType === "authentication") {
              clearTimeout(authTimeout);
              this.ws?.removeEventListener("message", authCallback);
              console.log("✅ Authentication completed successfully");
              resolve();
            }
          } catch (error) {
            clearTimeout(authTimeout);
            reject(error);
          }
        };
        
        this.ws.addEventListener("message", authCallback);
        this.ws.send(JSON.stringify(authMessage));
      } catch (error) {
        console.error("❌ Error during authentication:", error);
        reject(error);
      }
    });
  }

  async generateImage(params: GenerateImageParams): Promise<GeneratedImage> {
    try {
      console.log("🎨 Starting image generation with params:", params);
      
      await this.connectionPromise;

      if (!this.ws || this.ws.readyState !== WebSocket.OPEN || !this.isAuthenticated) {
        console.log("🔄 Reconnecting to WebSocket...");
        this.connectionPromise = this.connect();
        await this.connectionPromise;
      }

      const taskUUID = crypto.randomUUID();
      console.log("🆔 Generated task UUID:", taskUUID);
      
      return new Promise((resolve, reject) => {
        const timeout = setTimeout(() => {
          this.messageCallbacks.delete(taskUUID);
          reject(new Error("Generation timeout - please try again"));
        }, 120000);

        const message = [{
          taskType: "imageInference",
          taskUUID,
          positivePrompt: params.positivePrompt + ", high quality, detailed, professional, masterpiece, Gen-2 model",
          model: params.model || "runware:100@1",
          width: params.width || 1024,
          height: params.height || 1024,
          numberResults: params.numberResults || 1,
          outputFormat: params.outputFormat || "WEBP",
          steps: 8,
          CFGScale: params.CFGScale || 2.0,
          scheduler: params.scheduler || "FlowMatchEulerDiscreteScheduler",
          strength: params.strength || 0.9,
          seed: params.seed || Math.floor(Math.random() * 1000000),
          lora: params.lora || [],
        }];

        console.log("📤 Sending image generation message:", JSON.stringify(message, null, 2));

        this.messageCallbacks.set(taskUUID, (data) => {
          clearTimeout(timeout);
          console.log("📥 Received response for task:", taskUUID, data);
          
          if (data.error || data.errorMessage) {
            reject(new Error(data.errorMessage || data.error || "Generation failed"));
          } else if (data.imageURL) {
            resolve({
              imageURL: data.imageURL,
              positivePrompt: data.positivePrompt || params.positivePrompt,
              seed: data.seed || 0,
              NSFWContent: data.NSFWContent || false,
              imageUUID: data.imageUUID || taskUUID,
            });
          } else {
            reject(new Error("No image URL received"));
          }
        });

        if (this.ws && this.ws.readyState === WebSocket.OPEN) {
          this.ws.send(JSON.stringify(message));
        } else {
          clearTimeout(timeout);
          this.messageCallbacks.delete(taskUUID);
          reject(new Error("WebSocket not ready"));
        }
      });
    } catch (error) {
      console.error("❌ Error in generateImage:", error);
      throw error;
    }
  }

  async addHeartableWatermark(imageUrl: string): Promise<string> {
    try {
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');
      if (!ctx) throw new Error('Canvas not supported');

      const img = new Image();
      img.crossOrigin = 'anonymous';
      
      return new Promise((resolve, reject) => {
        img.onload = () => {
          canvas.width = img.width;
          canvas.height = img.height;
          
          ctx.drawImage(img, 0, 0);
          
          ctx.font = `${Math.max(20, img.width / 35)}px Arial`;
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
              reject(new Error('Failed to create watermarked image'));
            }
          }, 'image/webp', 0.95);
        };
        
        img.onerror = () => reject(new Error('Failed to load image for watermarking'));
        img.src = imageUrl;
      });
    } catch (error) {
      console.error('❌ Error adding watermark:', error);
      return imageUrl;
    }
  }

  isConnected(): boolean {
    return this.ws?.readyState === WebSocket.OPEN && this.isAuthenticated;
  }

  async forceReconnect(): Promise<void> {
    if (this.ws) {
      this.ws.close();
    }
    this.connectionPromise = this.connect();
    await this.connectionPromise;
  }
}
