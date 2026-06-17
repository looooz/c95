import { useRef, useState } from 'react';
import { Upload, Layers, AlertCircle } from 'lucide-react';
import type { BatchItem } from '@/types';

interface BatchUploaderProps {
  items: BatchItem[];
  maxItems: number;
  error: string | null;
  isProcessing: boolean;
  onUpload: (files: File[]) => void;
  onClear: () => void;
}

export const BatchUploader = ({
  items,
  maxItems,
  error,
  isProcessing,
  onUpload,
  onClear,
}: BatchUploaderProps) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);

  const handleClick = () => {
    if (!isProcessing && items.length < maxItems) fileInputRef.current?.click();
  };

  const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files.length > 0) {
      onUpload(Array.from(files));
    }
    e.target.value = '';
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const files = e.dataTransfer.files;
    if (files.length > 0) {
      onUpload(Array.from(files));
    }
  };

  const canAddMore = items.length < maxItems;
  const slotInfo = `${items.length} / ${maxItems}`;

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Layers className="w-5 h-5 text-terminal-text" />
          <h2 className="text-sm font-semibold text-terminal-text font-mono">
            批量上传
          </h2>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-xs font-mono text-terminal-text/60">{slotInfo}</span>
          {items.length > 0 && !isProcessing && (
            <button
              onClick={onClear}
              className="text-xs font-mono text-red-400 hover:text-red-300 transition-colors"
            >
              清空
            </button>
          )}
        </div>
      </div>

      {error && (
        <div className="p-3 rounded border border-red-500/50 bg-red-500/10 text-red-400 text-sm font-mono flex items-start gap-2">
          <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      <div
        onClick={handleClick}
        onDrop={handleDrop}
        onDragOver={(e) => {
          e.preventDefault();
          if (canAddMore) setIsDragging(true);
        }}
        onDragLeave={() => setIsDragging(false)}
        className={`relative h-40 rounded-lg border-2 border-dashed flex flex-col items-center justify-center transition-all ${
          isDragging
            ? 'border-terminal-text bg-terminal-text/10 cursor-copy'
            : canAddMore
            ? 'border-terminal-border hover:border-terminal-text/50 bg-terminal-panel cursor-pointer'
            : 'border-terminal-border/50 bg-terminal-panel/50 cursor-not-allowed opacity-50'
        }`}
      >
        <input
          ref={fileInputRef}
          type="file"
          accept="image/jpeg,image/png,image/gif,image/webp"
          multiple
          onChange={handleFileInput}
          className="hidden"
          disabled={!canAddMore || isProcessing}
        />
        <Upload
          className={`w-10 h-10 mb-3 transition-all ${
            isDragging ? 'text-terminal-text scale-110' : 'text-terminal-text/50'
          }`}
        />
        <p className="text-terminal-text/70 font-mono text-sm text-center px-4">
          {isDragging ? '释放以上传图片' : canAddMore ? '拖拽多张图片到此处，或点击选择' : '已达到最大数量'}
        </p>
        <p className="text-terminal-text/40 font-mono text-xs mt-1">
          JPG / PNG / GIF / WebP，最多 {maxItems} 张
        </p>
        <div className="absolute inset-0 pointer-events-none overflow-hidden rounded-lg opacity-10">
          <div className="absolute inset-0 bg-[linear-gradient(0deg,transparent_24%,rgba(0,255,136,0.1)_25%,rgba(0,255,136,0.1)_26%,transparent_27%,transparent_74%,rgba(0,255,136,0.1)_75%,rgba(0,255,136,0.1)_76%,transparent_77%,transparent),linear-gradient(90deg,transparent_24%,rgba(0,255,136,0.1)_25%,rgba(0,255,136,0.1)_26%,transparent_27%,transparent_74%,rgba(0,255,136,0.1)_75%,rgba(0,255,136,0.1)_76%,transparent_77%,transparent)] bg-[length:20px_20px]"></div>
        </div>
      </div>
    </div>
  );
};
