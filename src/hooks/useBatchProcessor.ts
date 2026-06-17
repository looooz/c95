import { useState, useCallback, useRef } from 'react';
import type { BatchItem, BatchProgress, ConvertParams } from '@/types';
import { convertImageToAscii, loadImageToCanvas } from '@/utils/asciiConverter';

const MAX_BATCH_ITEMS = 20;
const ACCEPTED_TYPES = ['image/jpeg', 'image/png', 'image/gif', 'image/webp'];

const validateFile = (file: File): boolean => {
  if (!ACCEPTED_TYPES.includes(file.type)) return false;
  if (file.size > 10 * 1024 * 1024) return false;
  return true;
};

const loadImageFromFile = (file: File): Promise<{ dataUrl: string; width: number; height: number }> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const dataUrl = e.target?.result as string;
      const img = new Image();
      img.onload = () => {
        resolve({ dataUrl, width: img.width, height: img.height });
      };
      img.onerror = () => reject(new Error('图片加载失败'));
      img.src = dataUrl;
    };
    reader.onerror = () => reject(new Error('文件读取失败'));
    reader.readAsDataURL(file);
  });
};

const generateId = (): string => {
  return `${Date.now()}-${Math.random().toString(36).substring(2, 9)}`;
};

export const useBatchProcessor = () => {
  const [items, setItems] = useState<BatchItem[]>([]);
  const [progress, setProgress] = useState<BatchProgress>({
    total: 0,
    completed: 0,
    failed: 0,
    currentIndex: -1,
    percentage: 0,
  });
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const cancelRef = useRef(false);
  const processIdRef = useRef(0);

  if (typeof document !== 'undefined' && !canvasRef.current) {
    canvasRef.current = document.createElement('canvas');
  }

  const addFiles = useCallback(
    async (files: File[]): Promise<{ added: number; skipped: number; errors: string[] }> => {
      setError(null);
      const errors: string[] = [];
      let added = 0;
      let skipped = 0;

      const remainingSlots = MAX_BATCH_ITEMS - items.length;
      if (remainingSlots <= 0) {
        setError(`最多只能上传 ${MAX_BATCH_ITEMS} 张图片`);
        return { added: 0, skipped: files.length, errors: [`最多只能上传 ${MAX_BATCH_ITEMS} 张图片`] };
      }

      const filesToProcess = files.slice(0, remainingSlots);
      skipped = Math.max(0, files.length - remainingSlots);

      const newItems: BatchItem[] = [];

      for (const file of filesToProcess) {
        if (!validateFile(file)) {
          errors.push(`${file.name}: 不支持的格式或文件过大`);
          skipped++;
          continue;
        }

        try {
          const { dataUrl, width, height } = await loadImageFromFile(file);
          newItems.push({
            id: generateId(),
            file,
            dataUrl,
            width,
            height,
            status: 'pending',
          });
          added++;
        } catch (err) {
          errors.push(`${file.name}: ${err instanceof Error ? err.message : '加载失败'}`);
          skipped++;
        }
      }

      if (newItems.length > 0) {
        setItems((prev) => [...prev, ...newItems]);
      }

      if (errors.length > 0) {
        setError(errors[0]);
      }

      return { added, skipped, errors };
    },
    [items.length]
  );

  const removeItem = useCallback((id: string) => {
    setItems((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const clearAll = useCallback(() => {
    cancelRef.current = true;
    setItems([]);
    setProgress({
      total: 0,
      completed: 0,
      failed: 0,
      currentIndex: -1,
      percentage: 0,
    });
    setIsProcessing(false);
    setError(null);
  }, []);

  const processAll = useCallback(
    async (params: ConvertParams): Promise<{ success: number; failed: number }> => {
      if (!canvasRef.current) return { success: 0, failed: 0 };
      if (items.length === 0) return { success: 0, failed: 0 };

      const currentProcessId = ++processIdRef.current;
      cancelRef.current = false;
      setIsProcessing(true);
      setError(null);

      const total = items.length;
      let completed = 0;
      let failed = 0;

      setProgress({
        total,
        completed: 0,
        failed: 0,
        currentIndex: 0,
        percentage: 0,
      });

      setItems((prev) => prev.map((item) => ({ ...item, status: 'pending', result: undefined, error: undefined })));

      for (let i = 0; i < total; i++) {
        if (cancelRef.current || processIdRef.current !== currentProcessId) break;

        const itemId = items[i].id;
        setItems((prev) => prev.map((item, idx) => (idx === i ? { ...item, status: 'processing' } : item)));
        setProgress({
          total,
          completed,
          failed,
          currentIndex: i,
          percentage: Math.round((i / total) * 100),
        });

        try {
          if (!canvasRef.current) throw new Error('Canvas不可用');
          const imageData = await loadImageToCanvas(items[i].dataUrl, canvasRef.current);
          const result = convertImageToAscii(imageData, params);

          setItems((prev) =>
            prev.map((item) =>
              item.id === itemId ? { ...item, status: 'completed', result } : item
            )
          );
          completed++;
        } catch (err) {
          const message = err instanceof Error ? err.message : '转换失败';
          setItems((prev) =>
            prev.map((item) =>
              item.id === itemId ? { ...item, status: 'error', error: message } : item
            )
          );
          failed++;
        }

        if (i % 3 === 2 || i === total - 1) {
          await new Promise((resolve) => setTimeout(resolve, 10));
        }
      }

      setProgress({
        total,
        completed,
        failed,
        currentIndex: total - 1,
        percentage: 100,
      });
      setIsProcessing(false);
      cancelRef.current = false;

      return { success: completed, failed };
    },
    [items]
  );

  const cancelProcessing = useCallback(() => {
    cancelRef.current = true;
  }, []);

  const getCompletedItems = useCallback((): BatchItem[] => {
    return items.filter((item) => item.status === 'completed' && item.result);
  }, [items]);

  return {
    items,
    progress,
    isProcessing,
    error,
    addFiles,
    removeItem,
    clearAll,
    processAll,
    cancelProcessing,
    getCompletedItems,
    maxItems: MAX_BATCH_ITEMS,
  };
};
