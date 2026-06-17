import { useState, useEffect, useCallback, useRef } from 'react';
import { Header } from '@/components/Header';
import { ImageUploader } from '@/components/ImageUploader';
import { ControlPanel } from '@/components/ControlPanel';
import { AsciiPreview } from '@/components/AsciiPreview';
import { ExportPanel } from '@/components/ExportPanel';
import { HistoryPanel } from '@/components/HistoryPanel';
import { useImageUpload } from '@/hooks/useImageUpload';
import { useAsciiConverter } from '@/hooks/useAsciiConverter';
import { useHistory } from '@/hooks/useHistory';
import type { ConvertParams, HistoryItem, UploadedImage } from '@/types';

const DEFAULT_PARAMS: ConvertParams = {
  charset: '',
  charsetType: 'classic',
  customCharset: '',
  width: 100,
  contrast: 1.0,
  invert: false,
  colorMode: 'original',
};

export const Home = () => {
  const [params, setParams] = useState<ConvertParams>(DEFAULT_PARAMS);
  const loadingFromHistoryRef = useRef(false);
  const isConvertingRef = useRef(false);
  const lastImageDataUrlRef = useRef<string | null>(null);
  const lastParamsHashRef = useRef<string | null>(null);
  const lastSavedImageDataUrlRef = useRef<string | null>(null);

  const {
    image,
    isDragging,
    error,
    handleDrop,
    handleDragOver,
    handleDragLeave,
    handleFileInput,
    clearImage,
    setImage,
  } = useImageUpload();

  const {
    result,
    isConverting,
    convert,
    clearResult,
    setResult,
  } = useAsciiConverter();

  const {
    history,
    addToHistory,
    removeFromHistory,
    clearHistory,
  } = useHistory();

  const paramsRef = useRef(params);
  paramsRef.current = params;

  const getParamsHash = (p: ConvertParams): string => {
    return `${p.charsetType}-${p.customCharset}-${p.width}-${p.contrast}-${p.invert}-${p.colorMode}`;
  };

  const handleConvert = useCallback(
    async (img: UploadedImage, convertParams: ConvertParams) => {
      if (isConvertingRef.current) return;
      isConvertingRef.current = true;

      try {
        const res = await convert(img, convertParams);
        if (res) {
          const isNewImage = img.dataUrl !== lastSavedImageDataUrlRef.current;
          if (isNewImage) {
            await addToHistory(img, convertParams, res);
            lastSavedImageDataUrlRef.current = img.dataUrl;
          }
        }
      } finally {
        isConvertingRef.current = false;
      }
    },
    [convert, addToHistory]
  );

  useEffect(() => {
    if (loadingFromHistoryRef.current) {
      loadingFromHistoryRef.current = false;
      lastImageDataUrlRef.current = image?.dataUrl || null;
      lastParamsHashRef.current = image ? getParamsHash(params) : null;
      return;
    }

    if (!image) {
      clearResult();
      lastImageDataUrlRef.current = null;
      lastParamsHashRef.current = null;
      lastSavedImageDataUrlRef.current = null;
      return;
    }

    const imageChanged = image.dataUrl !== lastImageDataUrlRef.current;
    const paramsChanged = getParamsHash(params) !== lastParamsHashRef.current;

    if (!imageChanged && !paramsChanged) {
      return;
    }

    lastImageDataUrlRef.current = image.dataUrl;
    lastParamsHashRef.current = getParamsHash(params);

    const debounce = setTimeout(() => {
      handleConvert(image, params);
    }, 200);

    return () => clearTimeout(debounce);
  }, [image, params, clearResult, handleConvert]);

  const handleLoadHistory = useCallback((item: HistoryItem) => {
    loadingFromHistoryRef.current = true;
    const img = new Image();
    img.onload = () => {
      const restoredImage: UploadedImage = {
        dataUrl: item.imageData,
        file: new File([], 'restored.png', { type: 'image/png' }),
        width: img.width,
        height: img.height,
      };
      setImage(restoredImage);
      setParams(item.params);
      setResult(item.result);
      lastSavedImageDataUrlRef.current = item.imageData;
    };
    img.src = item.imageData;
  }, [setImage, setResult]);

  const handleClearImage = useCallback(() => {
    clearImage();
    clearResult();
  }, [clearImage, clearResult]);

  return (
    <div className="min-h-screen bg-terminal-bg text-terminal-text">
      <Header />

      <div className="container mx-auto px-4 py-4">
        <div className="grid grid-cols-12 gap-4 h-[calc(100vh-100px)]">
          <div className="col-span-3 flex flex-col gap-4 overflow-y-auto pr-2">
            <div className="p-4 rounded-lg border border-terminal-border bg-terminal-panel">
              <ImageUploader
                image={image}
                isDragging={isDragging}
                error={error}
                onDrop={handleDrop}
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onFileInput={handleFileInput}
                onClear={handleClearImage}
              />
            </div>

            <div className="p-4 rounded-lg border border-terminal-border bg-terminal-panel">
              <ControlPanel
                params={params}
                onChange={setParams}
                disabled={!image || isConverting}
              />
            </div>

            <div className="p-4 rounded-lg border border-terminal-border bg-terminal-panel">
              <ExportPanel
                result={result}
                params={params}
                disabled={isConverting}
              />
            </div>
          </div>

          <div className="col-span-6 rounded-lg border border-terminal-border bg-terminal-panel overflow-hidden">
            <AsciiPreview
              result={result}
              params={params}
              isConverting={isConverting}
              originalImage={image?.dataUrl}
            />
          </div>

          <div className="col-span-3 rounded-lg border border-terminal-border bg-terminal-panel overflow-hidden">
            <HistoryPanel
              history={history}
              onLoad={handleLoadHistory}
              onRemove={removeFromHistory}
              onClear={clearHistory}
            />
          </div>
        </div>
      </div>
    </div>
  );
};
