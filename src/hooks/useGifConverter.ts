import { useState, useCallback, useRef, useEffect } from 'react';
import type { GifData, GifParams, ConvertParams, ConvertResult, GifFrame } from '@/types';
import { parseGif } from '@/utils/gifParser';
import { convertImageToAscii } from '@/utils/asciiConverter';

export const DEFAULT_GIF_PARAMS: GifParams = {
  maxFrames: 50,
  frameRateMode: 'original',
  customFps: 10,
  playbackSpeed: 1,
  isPlaying: false,
  currentFrame: 0,
};

export const useGifConverter = () => {
  const [gifData, setGifData] = useState<GifData | null>(null);
  const [gifParams, setGifParams] = useState<GifParams>(DEFAULT_GIF_PARAMS);
  const [isParsing, setIsParsing] = useState(false);
  const [isConverting, setIsConverting] = useState(false);
  const [conversionProgress, setConversionProgress] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [allFramesConverted, setAllFramesConverted] = useState(false);

  const playIntervalRef = useRef<number | null>(null);
  const convertIdRef = useRef(0);

  const clearPlayInterval = useCallback(() => {
    if (playIntervalRef.current !== null) {
      clearInterval(playIntervalRef.current);
      playIntervalRef.current = null;
    }
  }, []);

  const getEffectiveFps = useCallback(
    (data: GifData, params: GifParams): number => {
      const baseFps = params.frameRateMode === 'custom' ? params.customFps : data.originalFps;
      return Math.max(1, Math.round(baseFps * params.playbackSpeed));
    },
    []
  );

  const updateFrame = useCallback(() => {
    setGifData((prev) => {
      if (!prev) return prev;
      return prev;
    });
    setGifParams((prev) => ({
      ...prev,
      currentFrame: prev.isPlaying && gifData
        ? (prev.currentFrame + 1) % gifData.frames.length
        : prev.currentFrame,
    }));
  }, [gifData]);

  useEffect(() => {
    return () => clearPlayInterval();
  }, [clearPlayInterval]);

  useEffect(() => {
    clearPlayInterval();

    if (gifParams.isPlaying && gifData) {
      const fps = getEffectiveFps(gifData, gifParams);
      const interval = Math.max(16, Math.round(1000 / fps));
      playIntervalRef.current = window.setInterval(updateFrame, interval);
    }

    return clearPlayInterval;
  }, [gifParams.isPlaying, gifParams.playbackSpeed, gifParams.frameRateMode, gifParams.customFps, gifData, getEffectiveFps, updateFrame, clearPlayInterval]);

  const handleUpload = useCallback(
    async (file: File, maxFrames: number = 50): Promise<GifData | null> => {
      setIsParsing(true);
      setError(null);
      setAllFramesConverted(false);
      try {
        const data = await parseGif(file, maxFrames);
        setGifData(data);
        setGifParams((prev) => ({
          ...prev,
          currentFrame: 0,
          isPlaying: false,
          maxFrames,
        }));
        return data;
      } catch (err) {
        const message = err instanceof Error ? err.message : 'GIF解析失败';
        setError(message);
        return null;
      } finally {
        setIsParsing(false);
      }
    },
    []
  );

  const convertAllFrames = useCallback(
    async (params: ConvertParams): Promise<boolean> => {
      if (!gifData) return false;

      const currentId = ++convertIdRef.current;
      setIsConverting(true);
      setConversionProgress(0);
      setError(null);

      try {
        const updatedFrames: GifFrame[] = [];
        const total = gifData.frames.length;

        for (let i = 0; i < total; i++) {
          if (convertIdRef.current !== currentId) return false;

          const frame = gifData.frames[i];
          const asciiResult = convertImageToAscii(frame.imageData, params);
          updatedFrames.push({ ...frame, asciiResult });

          if (i % 2 === 0 || i === total - 1) {
            setConversionProgress(Math.round(((i + 1) / total) * 100));
            setGifData((prev) => {
              if (!prev || convertIdRef.current !== currentId) return prev;
              const newFrames = [...prev.frames];
              for (let j = 0; j <= i; j++) {
                if (updatedFrames[j]) {
                  newFrames[j] = updatedFrames[j];
                }
              }
              return { ...prev, frames: newFrames };
            });
            await new Promise((resolve) => setTimeout(resolve, 0));
          }
        }

        if (convertIdRef.current === currentId) {
          setGifData((prev) => {
            if (!prev) return prev;
            return { ...prev, frames: updatedFrames };
          });
          setAllFramesConverted(true);
          return true;
        }
        return false;
      } catch (err) {
        if (convertIdRef.current === currentId) {
          const message = err instanceof Error ? err.message : '帧转换失败';
          setError(message);
        }
        return false;
      } finally {
        if (convertIdRef.current === currentId) {
          setIsConverting(false);
        }
      }
    },
    [gifData]
  );

  const getCurrentResult = useCallback((): ConvertResult | null => {
    if (!gifData) return null;
    const frame = gifData.frames[gifParams.currentFrame];
    return frame?.asciiResult || null;
  }, [gifData, gifParams.currentFrame]);

  const togglePlay = useCallback(() => {
    setGifParams((prev) => ({ ...prev, isPlaying: !prev.isPlaying }));
  }, []);

  const seekToFrame = useCallback((frameIndex: number) => {
    setGifParams((prev) => {
      const maxFrame = gifData ? Math.max(0, gifData.frames.length - 1) : 0;
      return {
        ...prev,
        currentFrame: Math.max(0, Math.min(frameIndex, maxFrame)),
      };
    });
  }, [gifData]);

  const updateGifParams = useCallback((updates: Partial<GifParams>) => {
    setGifParams((prev) => ({ ...prev, ...updates }));
  }, []);

  const clearGif = useCallback(() => {
    clearPlayInterval();
    setGifData(null);
    setGifParams(DEFAULT_GIF_PARAMS);
    setError(null);
    setAllFramesConverted(false);
    setConversionProgress(0);
  }, [clearPlayInterval]);

  return {
    gifData,
    gifParams,
    isParsing,
    isConverting,
    conversionProgress,
    error,
    allFramesConverted,
    handleUpload,
    convertAllFrames,
    getCurrentResult,
    togglePlay,
    seekToFrame,
    updateGifParams,
    clearGif,
    getEffectiveFps,
  };
};
