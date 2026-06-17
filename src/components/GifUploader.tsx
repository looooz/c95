import { useRef, useState } from 'react';
import { Upload, Film, X, Loader2 } from 'lucide-react';
import type { GifData } from '@/types';

interface GifUploaderProps {
  gifData: GifData | null;
  isParsing: boolean;
  error: string | null;
  onUpload: (file: File) => void;
  onClear: () => void;
}

export const GifUploader = ({
  gifData,
  isParsing,
  error,
  onUpload,
  onClear,
}: GifUploaderProps) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);

  const handleClick = () => {
    if (!isParsing) fileInputRef.current?.click();
  };

  const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files.length > 0) {
      onUpload(files[0]);
    }
    e.target.value = '';
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const files = e.dataTransfer.files;
    if (files.length > 0) {
      onUpload(files[0]);
    }
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center gap-2">
        <Film className="w-5 h-5 text-terminal-text" />
        <h2 className="text-sm font-semibold text-terminal-text font-mono">
          上传 GIF 动图
        </h2>
      </div>

      {error && (
        <div className="p-3 rounded border border-red-500/50 bg-red-500/10 text-red-400 text-sm font-mono">
          ! {error}
        </div>
      )}

      {!gifData ? (
        <div
          onClick={handleClick}
          onDrop={handleDrop}
          onDragOver={(e) => {
            e.preventDefault();
            setIsDragging(true);
          }}
          onDragLeave={() => setIsDragging(false)}
          className={`relative h-48 rounded-lg border-2 border-dashed flex flex-col items-center justify-center cursor-pointer transition-all ${
            isDragging
              ? 'border-terminal-text bg-terminal-text/10'
              : 'border-terminal-border hover:border-terminal-text/50 bg-terminal-panel'
          } ${isParsing ? 'opacity-60 cursor-wait' : ''}`}
        >
          <input
            ref={fileInputRef}
            type="file"
            accept="image/gif"
            onChange={handleFileInput}
            className="hidden"
          />
          {isParsing ? (
            <>
              <Loader2 className="w-10 h-10 mb-3 text-terminal-text animate-spin" />
              <p className="text-terminal-text/70 font-mono text-sm">正在解析 GIF...</p>
            </>
          ) : (
            <>
              <Upload
                className={`w-10 h-10 mb-3 transition-all ${
                  isDragging ? 'text-terminal-text scale-110' : 'text-terminal-text/50'
                }`}
              />
              <p className="text-terminal-text/70 font-mono text-sm">
                {isDragging ? '释放以上传 GIF' : '拖拽 GIF 到此处，或点击选择'}
              </p>
              <p className="text-terminal-text/40 font-mono text-xs mt-1">
                仅支持 GIF 格式，最大 10MB
              </p>
            </>
          )}
          <div className="absolute inset-0 pointer-events-none overflow-hidden rounded-lg opacity-10">
            <div className="absolute inset-0 bg-[linear-gradient(0deg,transparent_24%,rgba(0,255,136,0.1)_25%,rgba(0,255,136,0.1)_26%,transparent_27%,transparent_74%,rgba(0,255,136,0.1)_75%,rgba(0,255,136,0.1)_76%,transparent_77%,transparent),linear-gradient(90deg,transparent_24%,rgba(0,255,136,0.1)_25%,rgba(0,255,136,0.1)_26%,transparent_27%,transparent_74%,rgba(0,255,136,0.1)_75%,rgba(0,255,136,0.1)_76%,transparent_77%,transparent)] bg-[length:20px_20px]"></div>
          </div>
        </div>
      ) : (
        <div className="relative rounded-lg overflow-hidden border border-terminal-border bg-terminal-panel">
          <div className="p-3 border-b border-terminal-border flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Film className="w-4 h-4 text-terminal-accent/70" />
              <span className="text-xs text-terminal-text/70 font-mono truncate max-w-[180px]">
                {gifData.file.name}
              </span>
            </div>
            <button
              onClick={onClear}
              disabled={isParsing}
              className="w-7 h-7 rounded flex items-center justify-center text-terminal-text/50 hover:text-red-400 hover:bg-red-500/10 transition-all disabled:opacity-30"
              aria-label="移除GIF"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
          <div className="p-3">
            <div className="relative rounded overflow-hidden bg-terminal-bg">
              <img
                src={gifData.dataUrl}
                alt="上传的GIF"
                className="w-full h-auto max-h-48 object-contain"
              />
            </div>
            <div className="mt-2 flex flex-wrap gap-2 text-[10px] text-terminal-text/50 font-mono">
              <span className="px-2 py-0.5 rounded bg-terminal-border/50">{gifData.width} × {gifData.height}</span>
              <span className="px-2 py-0.5 rounded bg-terminal-border/50">{gifData.frameCount} 帧</span>
              <span className="px-2 py-0.5 rounded bg-terminal-border/50">{gifData.originalFps} FPS</span>
              <span className="px-2 py-0.5 rounded bg-terminal-border/50">{(gifData.file.size / 1024).toFixed(1)} KB</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
