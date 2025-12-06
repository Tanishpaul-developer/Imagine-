
import { GoogleGenAI } from "@google/genai";
import { AspectRatio, ImageQuality } from "../types";

// Helper to get client with fresh key
const getClient = () => {
  const apiKey = process.env.API_KEY;
  if (!apiKey) {
    throw new Error("API Key not found. Please select a project.");
  }
  return new GoogleGenAI({ apiKey });
};

// Check if a paid key is selected (required for Veo and Pro Image)
export const checkApiKeySelection = async (): Promise<boolean> => {
  if (window.aistudio && window.aistudio.hasSelectedApiKey) {
    return await window.aistudio.hasSelectedApiKey();
  }
  return true; // Fallback for dev environments without the studio wrapper
};

export const promptApiKeySelection = async (): Promise<void> => {
  if (window.aistudio && window.aistudio.openSelectKey) {
    await window.aistudio.openSelectKey();
  } else {
    alert("API Key selection is not available in this environment.");
  }
};

/**
 * Generates an image from a text prompt.
 * Uses: gemini-2.5-flash-image for standard quality
 * Uses: gemini-3-pro-image-preview for high (2K) and ultra-high (4K) quality
 */
export const generateImage = async (prompt: string, aspectRatio: AspectRatio = '1:1', quality: ImageQuality = 'standard'): Promise<string> => {
  const ai = getClient();
  
  let model = 'gemini-2.5-flash-image';
  const imageConfig: any = {
    aspectRatio: aspectRatio,
  };

  if (quality !== 'standard') {
    model = 'gemini-3-pro-image-preview';
    if (quality === 'high') {
      imageConfig.imageSize = '2K';
    } else if (quality === 'ultra-high') {
      imageConfig.imageSize = '4K';
    }
  }

  const response = await ai.models.generateContent({
    model,
    contents: {
      parts: [{ text: prompt }]
    },
    config: {
      imageConfig
    }
  });

  // Extract image
  for (const part of response.candidates?.[0]?.content?.parts || []) {
    if (part.inlineData) {
      return `data:image/png;base64,${part.inlineData.data}`;
    }
  }
  throw new Error("No image generated.");
};

/**
 * Edits an image based on a text prompt.
 * Uses: gemini-2.5-flash-image
 */
export const editImage = async (base64Image: string, prompt: string): Promise<string> => {
  const ai = getClient();
  
  // Clean base64 string if it has prefix
  const cleanBase64 = base64Image.replace(/^data:image\/(png|jpeg|jpg|webp);base64,/, '');

  const response = await ai.models.generateContent({
    model: 'gemini-2.5-flash-image',
    contents: {
      parts: [
        {
          inlineData: {
            data: cleanBase64,
            mimeType: 'image/png' // Assuming PNG/JPEG, Flash Image handles standard types
          }
        },
        { text: prompt }
      ]
    }
  });

  for (const part of response.candidates?.[0]?.content?.parts || []) {
    if (part.inlineData) {
      return `data:image/png;base64,${part.inlineData.data}`;
    }
  }
  throw new Error("No edited image generated.");
};

/**
 * Generates a video from an image and optional prompt using Veo.
 * Uses: veo-3.1-fast-generate-preview
 */
export const generateVideo = async (
  base64Image: string, 
  prompt: string, 
  aspectRatio: '16:9' | '9:16' = '16:9'
): Promise<string> => {
  const ai = getClient();
  const cleanBase64 = base64Image.replace(/^data:image\/(png|jpeg|jpg|webp);base64,/, '');

  // Start operation
  let operation = await ai.models.generateVideos({
    model: 'veo-3.1-fast-generate-preview',
    prompt: prompt || "Animate this image", // Prompt is technically optional in some contexts but good for Veo
    image: {
      imageBytes: cleanBase64,
      mimeType: 'image/png',
    },
    config: {
      numberOfVideos: 1,
      resolution: '720p', // Fast preview supports 720p or 1080p, sticking to 720 for speed/compat
      aspectRatio: aspectRatio
    }
  });

  // Poll for completion
  while (!operation.done) {
    await new Promise(resolve => setTimeout(resolve, 5000)); // Poll every 5s
    operation = await ai.operations.getVideosOperation({ operation });
  }

  const videoUri = operation.response?.generatedVideos?.[0]?.video?.uri;
  if (!videoUri) {
    throw new Error("Video generation failed or returned no URI.");
  }

  // Fetch the actual video bytes using the key
  const response = await fetch(`${videoUri}&key=${process.env.API_KEY}`);
  if (!response.ok) {
    throw new Error(`Failed to fetch video: ${response.statusText}`);
  }
  
  const blob = await response.blob();
  return URL.createObjectURL(blob);
};
