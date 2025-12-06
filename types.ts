
export enum MediaType {
  IMAGE = 'IMAGE',
  VIDEO = 'VIDEO'
}

export interface MediaItem {
  id: string;
  type: MediaType;
  url: string;
  mimeType: string;
  prompt: string;
  createdAt: number;
}

export type AspectRatio = '16:9' | '9:16' | '1:1' | '3:4' | '4:3';

export type ImageQuality = 'standard' | 'high' | 'ultra-high';

export interface GenerationConfig {
  aspectRatio: AspectRatio;
  resolution?: '720p' | '1080p'; // For video
  quality?: ImageQuality;
}

export type ViewMode = 'create' | 'edit' | 'animate';
