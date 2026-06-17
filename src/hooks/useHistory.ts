import { useState, useEffect, useCallback } from 'react';
import type { HistoryItem, ConvertParams, ConvertResult, UploadedImage } from '@/types';
import { generateThumbnail } from '@/utils/asciiConverter';

const STORAGE_KEY = 'ascii-art-history';
const MAX_HISTORY = 10;

export const useHistory = () => {
  const [history, setHistory] = useState<HistoryItem[]>([]);

  useEffect(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        setHistory(JSON.parse(stored));
      }
    } catch (e) {
      console.error('加载历史记录失败:', e);
    }
  }, []);

  const saveHistory = useCallback((items: HistoryItem[]) => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch (e) {
      console.error('保存历史记录失败:', e);
    }
  }, []);

  const addToHistory = useCallback(
    async (
      image: UploadedImage,
      params: ConvertParams,
      result: ConvertResult
    ): Promise<string | null> => {
      try {
        const thumbnail = await generateThumbnail(image.dataUrl, 80);
        const id = Date.now().toString(36) + Math.random().toString(36).substr(2);

        const newItem: HistoryItem = {
          id,
          timestamp: Date.now(),
          imageData: image.dataUrl,
          params,
          result,
          thumbnail,
        };

        setHistory((prev) => {
          const updated = [newItem, ...prev].slice(0, MAX_HISTORY);
          saveHistory(updated);
          return updated;
        });

        return id;
      } catch (e) {
        console.error('添加历史记录失败:', e);
        return null;
      }
    },
    [saveHistory]
  );

  const removeFromHistory = useCallback(
    (id: string) => {
      setHistory((prev) => {
        const updated = prev.filter((item) => item.id !== id);
        saveHistory(updated);
        return updated;
      });
    },
    [saveHistory]
  );

  const clearHistory = useCallback(() => {
    setHistory([]);
    localStorage.removeItem(STORAGE_KEY);
  }, []);

  const getHistoryItem = useCallback(
    (id: string): HistoryItem | undefined => {
      return history.find((item) => item.id === id);
    },
    [history]
  );

  return {
    history,
    addToHistory,
    removeFromHistory,
    clearHistory,
    getHistoryItem,
  };
};
