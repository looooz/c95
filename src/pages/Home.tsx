import { useState, useEffect, useCallback, useRef, useMemo } from 'react';
import { Header } from '@/components/Header';
import { ImageUploader } from '@/components/ImageUploader';
import { ControlPanel } from '@/components/ControlPanel';
import { AsciiPreview } from '@/components/AsciiPreview';
import { ExportPanel } from '@/components/ExportPanel';
import { HistoryPanel } from '@/components/HistoryPanel';
import { ModeSelector } from '@/components/ModeSelector';
import { GifUploader } from '@/components/GifUploader';
import { GifControlPanel } from '@/components/GifControlPanel';
import { BatchUploader } from '@/components/BatchUploader';
import { BatchList } from '@/components/BatchList';
import { useImageUpload } from '@/hooks/useImageUpload';
import { useAsciiConverter } from '@/hooks/useAsciiConverter';
import { useHistory } from '@/hooks/useHistory';
import { useGifConverter } from '@/hooks/useGifConverter';
import { useBatchProcessor } from '@/hooks/useBatchProcessor';
import {
  exportGifFramesAsTxt,
  exportGifAsAnimatedHtml,
  exportGifAsPngZip,
  exportGifAsWebm,
  exportBatchAsZip,
  exportBatchAsTxt,
} from '@/utils/exporter';
import type {
  ConvertParams,
  HistoryItem,
  UploadedImage,
  ConvertResult,
  WorkMode,
} from '@/types';
import { Play, Loader2, RefreshCw, XCircle, Download, FileText, Archive, Video, AlertCircle } from 'lucide-react';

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
  const [workMode, setWorkMode] = useState<WorkMode>('single');
  const loadingFromHistoryRef = useRef(false);
  const isConvertingRef = useRef(false);
  const lastImageDataUrlRef = useRef<string | null>(null);
  const lastParamsHashRef = useRef<string | null>(null);
  const lastSavedImageDataUrlRef = useRef<string | null>(null);
  const lastGifConvertParamsHashRef = useRef<string | null>(null);

  const singleImage = useImageUpload();
  const singleConverter = useAsciiConverter();
  const history = useHistory();

  const {
    gifData,
    gifParams,
    isParsing,
    isConverting: isGifConverting,
    conversionProgress: gifConvertProgress,
    error: gifError,
    allFramesConverted,
    handleUpload: handleGifUpload,
    convertAllFrames,
    getCurrentResult,
    togglePlay,
    seekToFrame,
    updateGifParams,
    clearGif,
    getEffectiveFps,
  } = useGifConverter();

  const batchProcessor = useBatchProcessor();
  const [selectedBatchId, setSelectedBatchId] = useState<string | null>(null);
  const [gifExportLoading, setGifExportLoading] = useState<string | null>(null);
  const [batchExportLoading, setBatchExportLoading] = useState<string | null>(null);
  const [exportError, setExportError] = useState<string | null>(null);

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
        const res = await singleConverter.convert(img, convertParams);
        if (res) {
          const isNewImage = img.dataUrl !== lastSavedImageDataUrlRef.current;
          if (isNewImage) {
            await history.addToHistory(img, convertParams, res);
            lastSavedImageDataUrlRef.current = img.dataUrl;
          }
        }
      } finally {
        isConvertingRef.current = false;
      }
    },
    [singleConverter.convert, history.addToHistory]
  );

  useEffect(() => {
    if (workMode !== 'single') return;

    if (loadingFromHistoryRef.current) {
      loadingFromHistoryRef.current = false;
      lastImageDataUrlRef.current = singleImage.image?.dataUrl || null;
      lastParamsHashRef.current = singleImage.image ? getParamsHash(params) : null;
      return;
    }

    if (!singleImage.image) {
      singleConverter.clearResult();
      lastImageDataUrlRef.current = null;
      lastParamsHashRef.current = null;
      lastSavedImageDataUrlRef.current = null;
      return;
    }

    const imageChanged = singleImage.image.dataUrl !== lastImageDataUrlRef.current;
    const paramsChanged = getParamsHash(params) !== lastParamsHashRef.current;

    if (!imageChanged && !paramsChanged) {
      return;
    }

    lastImageDataUrlRef.current = singleImage.image.dataUrl;
    lastParamsHashRef.current = getParamsHash(params);

    const debounce = setTimeout(() => {
      handleConvert(singleImage.image!, params);
    }, 200);

    return () => clearTimeout(debounce);
  }, [singleImage.image, params, singleConverter.clearResult, handleConvert, workMode]);

  useEffect(() => {
    if (workMode !== 'gif' || !gifData) return;

    const currentHash = getParamsHash(params);
    if (currentHash === lastGifConvertParamsHashRef.current && allFramesConverted) {
      return;
    }

    lastGifConvertParamsHashRef.current = currentHash;

    const debounce = setTimeout(() => {
      convertAllFrames(params);
    }, 300);

    return () => clearTimeout(debounce);
  }, [params, gifData, convertAllFrames, workMode, allFramesConverted]);

  const handleLoadHistory = useCallback((item: HistoryItem) => {
    setWorkMode('single');
    loadingFromHistoryRef.current = true;
    const img = new Image();
    img.onload = () => {
      const restoredImage: UploadedImage = {
        dataUrl: item.imageData,
        file: new File([], 'restored.png', { type: 'image/png' }),
        width: img.width,
        height: img.height,
      };
      singleImage.setImage(restoredImage);
      setParams(item.params);
      singleConverter.setResult(item.result);
      lastSavedImageDataUrlRef.current = item.imageData;
    };
    img.src = item.imageData;
  }, [singleImage.setImage, singleConverter.setResult]);

  const handleClearSingleImage = useCallback(() => {
    singleImage.clearImage();
    singleConverter.clearResult();
  }, [singleImage.clearImage, singleConverter.clearResult]);

  const handleModeChange = useCallback((newMode: WorkMode) => {
    setWorkMode(newMode);
    setSelectedBatchId(null);
  }, []);

  const handleGifFile = useCallback(
    (file: File) => {
      lastGifConvertParamsHashRef.current = null;
      setExportError(null);
      handleGifUpload(file, gifParams.maxFrames);
    },
    [handleGifUpload, gifParams.maxFrames]
  );

  const handleBatchStart = useCallback(async () => {
    await batchProcessor.processAll(params);
  }, [batchProcessor.processAll, params]);

  const previewResult: ConvertResult | null = useMemo(() => {
    if (workMode === 'single') {
      return singleConverter.result;
    }
    if (workMode === 'gif') {
      return getCurrentResult();
    }
    if (workMode === 'batch' && selectedBatchId) {
      const item = batchProcessor.items.find((i) => i.id === selectedBatchId);
      return item?.result || null;
    }
    return null;
  }, [workMode, singleConverter.result, getCurrentResult, selectedBatchId, batchProcessor.items]);

  const previewIsConverting = useMemo(() => {
    if (workMode === 'single') return singleConverter.isConverting;
    if (workMode === 'gif') return isGifConverting;
    if (workMode === 'batch') return batchProcessor.isProcessing;
    return false;
  }, [workMode, singleConverter.isConverting, isGifConverting, batchProcessor.isProcessing]);

  const previewOriginalImage = useMemo(() => {
    if (workMode === 'single') return singleImage.image?.dataUrl;
    if (workMode === 'gif') {
      const frame = gifData?.frames[gifParams.currentFrame];
      return frame?.dataUrl;
    }
    if (workMode === 'batch' && selectedBatchId) {
      const item = batchProcessor.items.find((i) => i.id === selectedBatchId);
      return item?.dataUrl;
    }
    return undefined;
  }, [workMode, singleImage.image?.dataUrl, gifData, gifParams.currentFrame, selectedBatchId, batchProcessor.items]);

  const effectiveGifFps = useMemo(() => {
    if (!gifData) return 10;
    return getEffectiveFps(gifData, gifParams);
  }, [gifData, gifParams, getEffectiveFps]);

  const completedBatchItems = useMemo(
    () => batchProcessor.items.filter((i) => i.status === 'completed' && i.result),
    [batchProcessor.items]
  );

  const handleGifExport = async (type: 'txt' | 'html' | 'pngzip' | 'webm') => {
    if (!gifData || !allFramesConverted) return;
    setGifExportLoading(type);
    setExportError(null);
    try {
      switch (type) {
        case 'txt':
          exportGifFramesAsTxt(gifData.frames, 'ascii-animation-frames.txt');
          break;
        case 'html':
          exportGifAsAnimatedHtml(gifData.frames, params, effectiveGifFps);
          break;
        case 'pngzip':
          await exportGifAsPngZip(gifData.frames, params);
          break;
        case 'webm':
          await exportGifAsWebm(gifData.frames, params, effectiveGifFps);
          break;
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : '导出失败';
      setExportError(msg);
      console.error('GIF导出错误:', err);
    } finally {
      setTimeout(() => setGifExportLoading(null), 500);
    }
  };

  const handleBatchExport = async (type: 'zip' | 'txt') => {
    if (completedBatchItems.length === 0) return;
    setBatchExportLoading(type);
    try {
      if (type === 'zip') {
        await exportBatchAsZip(batchProcessor.items, params);
      } else {
        exportBatchAsTxt(batchProcessor.items);
      }
    } finally {
      setTimeout(() => setBatchExportLoading(null), 500);
    }
  };

  return (
    <div className="min-h-screen bg-terminal-bg text-terminal-text">
      <Header />

      <div className="container mx-auto px-4 py-4">
        <div className="grid grid-cols-12 gap-4 h-[calc(100vh-100px)]">
          <div className="col-span-3 flex flex-col gap-4 overflow-y-auto pr-2">
            <div className="p-4 rounded-lg border border-terminal-border bg-terminal-panel">
              <ModeSelector mode={workMode} onChange={handleModeChange} />
            </div>

            {workMode === 'single' && (
              <>
                <div className="p-4 rounded-lg border border-terminal-border bg-terminal-panel">
                  <ImageUploader
                    image={singleImage.image}
                    isDragging={singleImage.isDragging}
                    error={singleImage.error}
                    onDrop={singleImage.handleDrop}
                    onDragOver={singleImage.handleDragOver}
                    onDragLeave={singleImage.handleDragLeave}
                    onFileInput={singleImage.handleFileInput}
                    onClear={handleClearSingleImage}
                  />
                </div>
                <div className="p-4 rounded-lg border border-terminal-border bg-terminal-panel">
                  <ControlPanel
                    params={params}
                    onChange={setParams}
                    disabled={!singleImage.image || singleConverter.isConverting}
                  />
                </div>
                <div className="p-4 rounded-lg border border-terminal-border bg-terminal-panel">
                  <ExportPanel
                    result={singleConverter.result}
                    params={params}
                    disabled={singleConverter.isConverting}
                  />
                </div>
              </>
            )}

            {workMode === 'gif' && (
              <>
                <div className="p-4 rounded-lg border border-terminal-border bg-terminal-panel">
                  <GifUploader
                    gifData={gifData}
                    isParsing={isParsing}
                    error={gifError}
                    onUpload={handleGifFile}
                    onClear={clearGif}
                  />
                </div>

                {gifData && (
                  <div className="p-4 rounded-lg border border-terminal-border bg-terminal-panel space-y-4">
                    <GifControlPanel
                      gifParams={gifParams}
                      gifData={gifData}
                      isConverting={isGifConverting}
                      onChange={updateGifParams}
                      onTogglePlay={togglePlay}
                      onSeekFrame={seekToFrame}
                      effectiveFps={effectiveGifFps}
                    />
                  </div>
                )}

                <div className="p-4 rounded-lg border border-terminal-border bg-terminal-panel">
                  <ControlPanel
                    params={params}
                    onChange={setParams}
                    disabled={!gifData || isGifConverting}
                  />
                </div>

                {gifData && isGifConverting && (
                  <div className="p-4 rounded-lg border border-terminal-accent/30 bg-terminal-accent/5">
                    <div className="flex items-center gap-2 mb-2">
                      <Loader2 className="w-4 h-4 text-terminal-accent animate-spin" />
                      <span className="text-xs font-mono text-terminal-accent">正在转换帧...</span>
                      <span className="ml-auto text-xs font-mono text-terminal-accent">{gifConvertProgress}%</span>
                    </div>
                    <div className="h-1.5 rounded-full bg-terminal-border overflow-hidden">
                      <div
                        className="h-full bg-gradient-to-r from-terminal-accent to-terminal-cyan transition-all duration-200"
                        style={{ width: `${gifConvertProgress}%` }}
                      />
                    </div>
                  </div>
                )}

                {gifData && (
                  <div className="p-4 rounded-lg border border-terminal-border bg-terminal-panel space-y-3">
                    <div className="flex items-center gap-2">
                      <Download className="w-5 h-5 text-terminal-text" />
                      <h2 className="text-sm font-semibold text-terminal-text font-mono">导出</h2>
                    </div>
                    {exportError && (
                      <div className="p-2.5 rounded border border-red-500/50 bg-red-500/10 text-red-400 text-xs font-mono flex items-start gap-2">
                        <AlertCircle className="w-3.5 h-3.5 flex-shrink-0 mt-0.5" />
                        <span>{exportError}</span>
                      </div>
                    )}
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        onClick={() => handleGifExport('txt')}
                        disabled={!allFramesConverted || gifExportLoading !== null}
                        className="relative p-2.5 rounded border bg-terminal-panel transition-all group overflow-hidden disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        <div className="relative flex items-center gap-2">
                          <FileText className={`w-4 h-4 text-terminal-text ${gifExportLoading === 'txt' ? 'animate-pulse' : ''}`} />
                          <div className="text-left">
                            <div className="text-xs font-mono font-semibold text-terminal-text">TXT序列</div>
                            <div className="text-[10px] text-terminal-text/50 font-mono">帧文本</div>
                          </div>
                        </div>
                      </button>
                      <button
                        onClick={() => handleGifExport('html')}
                        disabled={!allFramesConverted || gifExportLoading !== null}
                        className="relative p-2.5 rounded border bg-terminal-panel transition-all group overflow-hidden disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        <div className="relative flex items-center gap-2">
                          <Play className={`w-4 h-4 text-terminal-accent ${gifExportLoading === 'html' ? 'animate-pulse' : ''}`} />
                          <div className="text-left">
                            <div className="text-xs font-mono font-semibold text-terminal-accent">HTML</div>
                            <div className="text-[10px] text-terminal-text/50 font-mono">动画网页</div>
                          </div>
                        </div>
                      </button>
                      <button
                        onClick={() => handleGifExport('pngzip')}
                        disabled={!allFramesConverted || gifExportLoading !== null}
                        className="relative p-2.5 rounded border bg-terminal-panel transition-all group overflow-hidden disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        <div className="relative flex items-center gap-2">
                          <Archive className={`w-4 h-4 text-terminal-purple ${gifExportLoading === 'pngzip' ? 'animate-pulse' : ''}`} />
                          <div className="text-left">
                            <div className="text-xs font-mono font-semibold text-terminal-purple">PNG ZIP</div>
                            <div className="text-[10px] text-terminal-text/50 font-mono">帧图片</div>
                          </div>
                        </div>
                      </button>
                      <button
                        onClick={() => handleGifExport('webm')}
                        disabled={!allFramesConverted || gifExportLoading !== null}
                        className="relative p-2.5 rounded border bg-terminal-panel transition-all group overflow-hidden disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        <div className="relative flex items-center gap-2">
                          <Video className={`w-4 h-4 text-terminal-cyan ${gifExportLoading === 'webm' ? 'animate-pulse' : ''}`} />
                          <div className="text-left">
                            <div className="text-xs font-mono font-semibold text-terminal-cyan">WEBM</div>
                            <div className="text-[10px] text-terminal-text/50 font-mono">视频</div>
                          </div>
                        </div>
                      </button>
                    </div>
                  </div>
                )}
              </>
            )}

            {workMode === 'batch' && (
              <>
                <div className="p-4 rounded-lg border border-terminal-border bg-terminal-panel">
                  <BatchUploader
                    items={batchProcessor.items}
                    maxItems={batchProcessor.maxItems}
                    error={batchProcessor.error}
                    isProcessing={batchProcessor.isProcessing}
                    onUpload={batchProcessor.addFiles}
                    onClear={batchProcessor.clearAll}
                  />
                </div>

                {batchProcessor.items.length > 0 && (
                  <div className="p-4 rounded-lg border border-terminal-border bg-terminal-panel">
                    <BatchList
                      items={batchProcessor.items}
                      progress={batchProcessor.progress}
                      isProcessing={batchProcessor.isProcessing}
                      onRemove={batchProcessor.removeItem}
                      selectedId={selectedBatchId}
                      onSelect={setSelectedBatchId}
                    />
                  </div>
                )}

                <div className="p-4 rounded-lg border border-terminal-border bg-terminal-panel">
                  <ControlPanel
                    params={params}
                    onChange={setParams}
                    disabled={batchProcessor.isProcessing || batchProcessor.items.length === 0}
                  />
                </div>

                {batchProcessor.items.length > 0 && (
                  <div className="p-4 rounded-lg border border-terminal-border bg-terminal-panel space-y-3">
                    <div className="flex items-center gap-2">
                      <RefreshCw className="w-5 h-5 text-terminal-text" />
                      <h2 className="text-sm font-semibold text-terminal-text font-mono">批量操作</h2>
                    </div>
                    <div className="space-y-2">
                      {!batchProcessor.isProcessing ? (
                        <button
                          onClick={handleBatchStart}
                          className="w-full p-3 rounded bg-gradient-to-r from-terminal-accent/20 to-terminal-cyan/20 border border-terminal-accent/30 text-terminal-accent font-mono text-sm font-semibold hover:from-terminal-accent/30 hover:to-terminal-cyan/30 transition-all flex items-center justify-center gap-2"
                        >
                          <Play className="w-4 h-4" />
                          开始批量转换 ({batchProcessor.items.length} 张)
                        </button>
                      ) : (
                        <button
                          onClick={batchProcessor.cancelProcessing}
                          className="w-full p-3 rounded bg-gradient-to-r from-red-500/20 to-orange-500/20 border border-red-500/30 text-red-400 font-mono text-sm font-semibold hover:from-red-500/30 hover:to-orange-500/30 transition-all flex items-center justify-center gap-2"
                        >
                          <XCircle className="w-4 h-4" />
                          取消处理
                        </button>
                      )}
                    </div>
                  </div>
                )}

                {completedBatchItems.length > 0 && (
                  <div className="p-4 rounded-lg border border-terminal-border bg-terminal-panel space-y-3">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Download className="w-5 h-5 text-terminal-text" />
                        <h2 className="text-sm font-semibold text-terminal-text font-mono">导出</h2>
                      </div>
                      <span className="text-xs font-mono text-green-400">{completedBatchItems.length} 项完成</span>
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        onClick={() => handleBatchExport('txt')}
                        disabled={batchExportLoading !== null}
                        className="relative p-3 rounded border bg-terminal-panel transition-all group overflow-hidden disabled:opacity-50"
                      >
                        <div className="relative flex items-center gap-2">
                          <FileText className={`w-5 h-5 text-terminal-text ${batchExportLoading === 'txt' ? 'animate-pulse' : ''}`} />
                          <div className="text-left">
                            <div className="text-sm font-mono font-semibold text-terminal-text">TXT</div>
                            <div className="text-[10px] text-terminal-text/50 font-mono">合并文本</div>
                          </div>
                        </div>
                      </button>
                      <button
                        onClick={() => handleBatchExport('zip')}
                        disabled={batchExportLoading !== null}
                        className="relative p-3 rounded border bg-terminal-panel transition-all group overflow-hidden disabled:opacity-50"
                      >
                        <div className="relative flex items-center gap-2">
                          <Archive className={`w-5 h-5 text-terminal-purple ${batchExportLoading === 'zip' ? 'animate-pulse' : ''}`} />
                          <div className="text-left">
                            <div className="text-sm font-mono font-semibold text-terminal-purple">ZIP</div>
                            <div className="text-[10px] text-terminal-text/50 font-mono">TXT+PNG</div>
                          </div>
                        </div>
                      </button>
                    </div>
                  </div>
                )}
              </>
            )}
          </div>

          <div className="col-span-6 rounded-lg border border-terminal-border bg-terminal-panel overflow-hidden">
            <AsciiPreview
              result={previewResult}
              params={params}
              isConverting={previewIsConverting}
              originalImage={previewOriginalImage}
            />
          </div>

          <div className="col-span-3 rounded-lg border border-terminal-border bg-terminal-panel overflow-hidden">
            <HistoryPanel
              history={history.history}
              onLoad={handleLoadHistory}
              onRemove={history.removeFromHistory}
              onClear={history.clearHistory}
            />
          </div>
        </div>
      </div>
    </div>
  );
};
