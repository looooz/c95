import { useState, useEffect, useCallback } from 'react';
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
  const [lastSavedId, setLastSavedId] = useState<string | null>(null);

  const uploadHook = useImageUpload();
  const converterHook = useAsciiConverter();
  const historyHook = useHistory();

  const handleConvert = useCallback(
    async (image: UploadedImage, convertParams: ConvertParams) => {
      const result = await converterHook.convert(image, convertParams);
      if (result) {
        const id = await historyHook.addToHistory(image, convertParams, result);
        setLastSavedId(id);
      }
    },
    [converterHook, historyHook]
  );

  useEffect(() => {
    if (uploadHook.image) {
      const debounce = setTimeout(() => {
        handleConvert(uploadHook.image!, params);
      }, 150);
      return () => clearTimeout(debounce);
    } else {
      converterHook.clearResult();
    }
  }, [uploadHook.image, params, handleConvert, converterHook]);

  const handleLoadHistory = (item: HistoryItem) => {
    const img = new Image();
    img.onload = () => {
      uploadHook.setImage({
        dataUrl: item.imageData,
        file: new File([], 'restored.png', { type: 'image/png' }),
        width: img.width,
        height: img.height,
      });
      setParams(item.params);
      converterHook.setResult(item.result);
    };
    img.src = item.imageData;
  };

  const handleClearImage = () => {
    uploadHook.clearImage();
    converterHook.clearResult();
  };

  return (
    <div className="min-h-screen bg-terminal-bg text-terminal-text">
      <Header />

      <div className="container mx-auto px-4 py-4">
        <div className="grid grid-cols-12 gap-4 h-[calc(100vh-100px)]">
          <div className="col-span-3 flex flex-col gap-4 overflow-y-auto pr-2">
            <div className="p-4 rounded-lg border border-terminal-border bg-terminal-panel">
              <ImageUploader
                image={uploadHook.image}
                isDragging={uploadHook.isDragging}
                error={uploadHook.error}
                onDrop={uploadHook.handleDrop}
                onDragOver={uploadHook.handleDragOver}
                onDragLeave={uploadHook.handleDragLeave}
                onFileInput={uploadHook.handleFileInput}
                onClear={handleClearImage}
              />
            </div>

            <div className="p-4 rounded-lg border border-terminal-border bg-terminal-panel">
              <ControlPanel
                params={params}
                onChange={setParams}
                disabled={!uploadHook.image || converterHook.isConverting}
              />
            </div>

            <div className="p-4 rounded-lg border border-terminal-border bg-terminal-panel">
              <ExportPanel
                result={converterHook.result}
                params={params}
                disabled={converterHook.isConverting}
              />
            </div>
          </div>

          <div className="col-span-6 rounded-lg border border-terminal-border bg-terminal-panel overflow-hidden relative">
            <AsciiPreview
              result={converterHook.result}
              params={params}
              isConverting={converterHook.isConverting}
              originalImage={uploadHook.image?.dataUrl}
            />
          </div>

          <div className="col-span-3 rounded-lg border border-terminal-border bg-terminal-panel overflow-hidden">
            <HistoryPanel
              history={historyHook.history}
              onLoad={handleLoadHistory}
              onRemove={historyHook.removeFromHistory}
              onClear={historyHook.clearHistory}
            />
          </div>
        </div>
      </div>
    </div>
  );
};
