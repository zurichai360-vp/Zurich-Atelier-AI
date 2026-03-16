
export type AspectRatio = '9:16' | '16:9';

export interface AppState {
  garment: string | null;
  model: string | null;
  background: string | null;
  backgroundDescription: string;
  logo: string | null;
  description: string;
  aspectRatio: AspectRatio;
  isGenerating: boolean;
  resultImage: string | null;
  error: string | null;
}
