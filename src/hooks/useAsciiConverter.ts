import { useState, useCallback, useRef, useEffect } from 'react';
import type { ConvertParams, ConvertResult, UploadedImage } from '@/types';
import { convertImageToAscii, loadImageToCanvas } from '@/utils/asciiConverter';

export const useAsciiConverter = () => {
  const [result, setResult] = useState<ConvertResult | null>(null);
  const [isConverting, setIsConverting] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    canvasRef.current = document.createElement('canvas');
  }, []);

  const convert = useCallback(
    async (image: UploadedImage, params: ConvertParams): Promise<ConvertResult | null> => {
      if (!canvasRef.current) return null;

      setIsConverting(true);
      try {
        const imageData = await loadImageToCanvas(image.dataUrl, canvasRef.current);
        const asciiResult = convertImageToAscii(imageData, params);
        setResult(asciiResult);
        return asciiResult;
      } catch (error) {
        console.error('转换失败:', error);
        return null;
      } finally {
        setIsConverting(false);
      }
    },
    []
  );

  const clearResult = useCallback(() => {
    setResult(null);
  }, []);

  return {
    result,
    isConverting,
    convert,
    clearResult,
    setResult,
  };
};
