export type CharsetType = 'classic' | 'dense' | 'sparse' | 'text' | 'custom';
export type ColorMode = 'original' | 'grayscale' | 'bw';
export type WorkMode = 'single' | 'gif' | 'batch';
export type FrameRateMode = 'original' | 'custom';
export type BatchExportFormat = 'zip' | 'txt';

export interface ConvertParams {
  charset: string;
  charsetType: CharsetType;
  customCharset: string;
  width: number;
  contrast: number;
  invert: boolean;
  colorMode: ColorMode;
}

export interface ConvertResult {
  ascii: string;
  colors: string[][];
  stats: {
    chars: number;
    lines: number;
  };
}

export interface HistoryItem {
  id: string;
  timestamp: number;
  imageData: string;
  params: ConvertParams;
  result: ConvertResult;
  thumbnail: string;
}

export interface CharSet {
  name: string;
  type: CharsetType;
  chars: string;
  description: string;
}

export interface UploadedImage {
  dataUrl: string;
  file: File;
  width: number;
  height: number;
}

export interface GifFrame {
  index: number;
  delay: number;
  imageData: ImageData;
  dataUrl: string;
  asciiResult?: ConvertResult;
}

export interface GifData {
  frames: GifFrame[];
  width: number;
  height: number;
  frameCount: number;
  originalFps: number;
  file: File;
  dataUrl: string;
}

export interface GifParams {
  maxFrames: number;
  frameRateMode: FrameRateMode;
  customFps: number;
  playbackSpeed: number;
  isPlaying: boolean;
  currentFrame: number;
}

export interface BatchItem {
  id: string;
  file: File;
  dataUrl: string;
  width: number;
  height: number;
  status: 'pending' | 'processing' | 'completed' | 'error';
  result?: ConvertResult;
  error?: string;
}

export interface BatchProgress {
  total: number;
  completed: number;
  failed: number;
  currentIndex: number;
  percentage: number;
}
