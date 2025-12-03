export interface LogoVersion {
  id: string;
  imageUrl: string;
  base64Data: string;
  prompt: string;
  timestamp: number;
  mode: 'creation' | 'adjustment';
}

export interface GenerationConfig {
  aspectRatio: '1:1' | '16:9' | '4:3' | '3:4' | '9:16';
  imageSize: '1K' | '2K';
}

// Augment window for AI Studio key selection
declare global {
  interface AIStudio {
    hasSelectedApiKey: () => Promise<boolean>;
    openSelectKey: () => Promise<void>;
  }

  interface Window {
    aistudio: AIStudio;
  }
}