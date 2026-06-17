import { useState, useCallback, useRef, useEffect } from 'react';
import type { ConvertParams, ConvertResult, UploadedImage } from '@/types';
import { convertImageToAscii, loadImageToCanvas } from '@/utils/asciiConverter';

export const useAsciiConverter = () => {
  const [result, setResult] = useState<ConvertResult | null>(null);
  const [isConverting, setIsConverting] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const convertIdRef = useRef(0);

  useEffect(() => {
    canvasRef.current = document.createElement('canvas');
  }, []);

  const convert = useCallback(
    async (image: UploadedImage, params: ConvertParams): Promise<ConvertResult | null> => {
      if (!canvasRef.current) return null;

      const currentId = ++convertIdRef.current;

      setIsConverting(true);
      try {
        const imageData = await loadImageToCanvas(image.dataUrl, canvasRef.current);
        if (currentId !== convertIdRef.current) return null;

        const asciiResult = convertImageToAscii(imageData, params);
        if (currentId !== convertIdRef.current) return null;

        setResult(asciiResult);
        return asciiResult;
      } catch (error) {
        if (currentId === convertIdRef.current) {
          console.error('转换失败:', error);
        }
        return null;
      } finally {
        if (currentId === convertIdRef.current) {
          setIsConverting(false);
        }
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
