import { useState, useCallback } from 'react';
import type { UploadedImage } from '@/types';

const ACCEPTED_TYPES = ['image/jpeg', 'image/png', 'image/gif', 'image/webp'];

export const useImageUpload = () => {
  const [image, setImage] = useState<UploadedImage | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const validateFile = (file: File): boolean => {
    if (!ACCEPTED_TYPES.includes(file.type)) {
      setError('不支持的文件格式，请上传 JPG、PNG、GIF 或 WebP 格式的图片');
      return false;
    }
    if (file.size > 10 * 1024 * 1024) {
      setError('文件过大，请上传小于 10MB 的图片');
      return false;
    }
    return true;
  };

  const loadImage = (file: File): Promise<UploadedImage> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = (e) => {
        const dataUrl = e.target?.result as string;
        const img = new Image();
        img.onload = () => {
          resolve({
            dataUrl,
            file,
            width: img.width,
            height: img.height,
          });
        };
        img.onerror = () => reject(new Error('图片加载失败'));
        img.src = dataUrl;
      };
      reader.onerror = () => reject(new Error('文件读取失败'));
      reader.readAsDataURL(file);
    });
  };

  const handleFile = useCallback(async (file: File) => {
    setError(null);
    if (!validateFile(file)) return;

    try {
      const uploadedImage = await loadImage(file);
      setImage(uploadedImage);
    } catch (err) {
      setError(err instanceof Error ? err.message : '图片处理失败');
    }
  }, []);

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setIsDragging(false);
      const files = e.dataTransfer.files;
      if (files.length > 0) {
        handleFile(files[0]);
      }
    },
    [handleFile]
  );

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  }, []);

  const handleFileInput = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const files = e.target.files;
      if (files && files.length > 0) {
        handleFile(files[0]);
      }
    },
    [handleFile]
  );

  const clearImage = useCallback(() => {
    setImage(null);
    setError(null);
  }, []);

  return {
    image,
    isDragging,
    error,
    handleDrop,
    handleDragOver,
    handleDragLeave,
    handleFileInput,
    handleFile,
    clearImage,
    setImage,
  };
};
