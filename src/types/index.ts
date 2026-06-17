export type CharsetType = 'classic' | 'dense' | 'sparse' | 'text' | 'custom';
export type ColorMode = 'original' | 'grayscale' | 'bw';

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
