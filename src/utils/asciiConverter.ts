import type { ConvertParams, ConvertResult } from '@/types';
import { getCharsetByType } from './charSets';

export const convertImageToAscii = (
  imageData: ImageData,
  params: ConvertParams
): ConvertResult => {
  const { width, height, data } = imageData;
  const outputWidth = params.width;
  const aspectRatio = 0.5;
  const outputHeight = Math.max(1, Math.floor((height / Math.max(1, width)) * outputWidth * aspectRatio));

  const stepX = Math.max(1, Math.floor(width / outputWidth));
  const stepY = Math.max(1, Math.floor(height / outputHeight));

  const charset = getCharsetByType(params.charsetType, params.customCharset);
  const charsetLength = charset.length;

  const asciiLines: string[] = [];
  const colorLines: string[][] = [];

  for (let y = 0; y < outputHeight; y++) {
    let line = '';
    const colorLine: string[] = [];

    for (let x = 0; x < outputWidth; x++) {
      const px = Math.floor(x * stepX);
      const py = Math.floor(y * stepY);
      const idx = (py * width + px) * 4;

      let r = data[idx];
      let g = data[idx + 1];
      let b = data[idx + 2];
      const a = data[idx + 3];

      if (a === 0) {
        line += ' ';
        colorLine.push('transparent');
        continue;
      }

      if (params.invert) {
        r = 255 - r;
        g = 255 - g;
        b = 255 - b;
      }

      let gray = 0.299 * r + 0.587 * g + 0.114 * b;
      gray = (gray - 128) * params.contrast + 128;
      gray = Math.max(0, Math.min(255, gray));

      const charIndex = Math.floor((gray / 255) * (charsetLength - 1));
      line += charset[charIndex];

      let color: string;
      switch (params.colorMode) {
        case 'original':
          color = `rgb(${Math.round(r)}, ${Math.round(g)}, ${Math.round(b)})`;
          break;
        case 'grayscale':
          const gVal = Math.round(gray);
          color = `rgb(${gVal}, ${gVal}, ${gVal})`;
          break;
        case 'bw':
          color = gray > 128 ? '#ffffff' : '#000000';
          break;
        default:
          color = '#00ff88';
      }
      colorLine.push(color);
    }

    asciiLines.push(line);
    colorLines.push(colorLine);
  }

  const asciiText = asciiLines.join('\n');
  const totalChars = asciiText.replace(/\n/g, '').length;

  return {
    ascii: asciiText,
    colors: colorLines,
    stats: {
      chars: totalChars,
      lines: asciiLines.length,
    },
  };
};

export const loadImageToCanvas = (
  imageSrc: string,
  canvas: HTMLCanvasElement
): Promise<ImageData> => {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        reject(new Error('无法获取Canvas上下文'));
        return;
      }
      canvas.width = img.width;
      canvas.height = img.height;
      ctx.drawImage(img, 0, 0);
      const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
      resolve(imageData);
    };
    img.onerror = () => reject(new Error('图片加载失败'));
    img.src = imageSrc;
  });
};

export const generateThumbnail = (imageSrc: string, size: number = 100): Promise<string> => {
  return new Promise((resolve, reject) => {
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      reject(new Error('无法获取Canvas上下文'));
      return;
    }

    const img = new Image();
    img.onload = () => {
      const scale = size / Math.max(img.width, img.height);
      const w = Math.floor(img.width * scale);
      const h = Math.floor(img.height * scale);
      canvas.width = w;
      canvas.height = h;
      ctx.drawImage(img, 0, 0, w, h);
      resolve(canvas.toDataURL('image/jpeg', 0.8));
    };
    img.onerror = () => reject(new Error('缩略图生成失败'));
    img.src = imageSrc;
  });
};
