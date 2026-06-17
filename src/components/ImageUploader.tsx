import { useRef } from 'react';
import { Upload, Image as ImageIcon, X, FileImage } from 'lucide-react';
import type { UploadedImage } from '@/types';

interface ImageUploaderProps {
  image: UploadedImage | null;
  isDragging: boolean;
  error: string | null;
  onDrop: (e: React.DragEvent) => void;
  onDragOver: (e: React.DragEvent) => void;
  onDragLeave: (e: React.DragEvent) => void;
  onFileInput: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onClear: () => void;
}

export const ImageUploader = ({
  image,
  isDragging,
  error,
  onDrop,
  onDragOver,
  onDragLeave,
  onFileInput,
  onClear,
}: ImageUploaderProps) => {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleClick = () => {
    fileInputRef.current?.click();
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center gap-2">
        <FileImage className="w-5 h-5 text-terminal-text" />
        <h2 className="text-sm font-semibold text-terminal-text font-mono">
          上传图片
        </h2>
      </div>

      {error && (
        <div className="p-3 rounded border border-red-500/50 bg-red-500/10 text-red-400 text-sm font-mono">
          ! {error}
        </div>
      )}

      {!image ? (
        <div
          onClick={handleClick}
          onDrop={onDrop}
          onDragOver={onDragOver}
          onDragLeave={onDragLeave}
          className={`relative h-48 rounded-lg border-2 border-dashed flex flex-col items-center justify-center cursor-pointer transition-all ${
            isDragging
              ? 'border-terminal-text bg-terminal-text/10'
              : 'border-terminal-border hover:border-terminal-text/50 bg-terminal-panel'
          }`}
        >
          <input
            ref={fileInputRef}
            type="file"
            accept="image/jpeg,image/png,image/gif,image/webp"
            onChange={onFileInput}
            className="hidden"
          />
          <Upload
            className={`w-10 h-10 mb-3 transition-all ${
              isDragging ? 'text-terminal-text scale-110' : 'text-terminal-text/50'
            }`}
          />
          <p className="text-terminal-text/70 font-mono text-sm">
            {isDragging ? '释放以上传图片' : '拖拽图片到此处，或点击选择'}
          </p>
          <p className="text-terminal-text/40 font-mono text-xs mt-1">
            支持 JPG / PNG / GIF / WebP，最大 10MB
          </p>
          <div className="absolute inset-0 pointer-events-none overflow-hidden rounded-lg opacity-10">
            <div className="absolute inset-0 bg-[linear-gradient(0deg,transparent_24%,rgba(0,255,136,0.1)_25%,rgba(0,255,136,0.1)_26%,transparent_27%,transparent_74%,rgba(0,255,136,0.1)_75%,rgba(0,255,136,0.1)_76%,transparent_77%,transparent),linear-gradient(90deg,transparent_24%,rgba(0,255,136,0.1)_25%,rgba(0,255,136,0.1)_26%,transparent_27%,transparent_74%,rgba(0,255,136,0.1)_75%,rgba(0,255,136,0.1)_76%,transparent_77%,transparent)] bg-[length:20px_20px]"></div>
          </div>
        </div>
      ) : (
        <div className="relative rounded-lg overflow-hidden border border-terminal-border bg-terminal-panel">
          <div className="p-3 border-b border-terminal-border flex items-center justify-between">
            <div className="flex items-center gap-2">
              <ImageIcon className="w-4 h-4 text-terminal-text/70" />
              <span className="text-xs text-terminal-text/70 font-mono truncate max-w-[180px]">
                {image.file.name}
              </span>
            </div>
            <button
              onClick={onClear}
              className="w-7 h-7 rounded flex items-center justify-center text-terminal-text/50 hover:text-red-400 hover:bg-red-500/10 transition-all"
              aria-label="移除图片"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
          <div className="p-3">
            <div className="relative rounded overflow-hidden bg-terminal-bg">
              <img
                src={image.dataUrl}
                alt="上传的图片"
                className="w-full h-auto max-h-48 object-contain"
              />
            </div>
            <div className="mt-2 flex items-center justify-between text-xs text-terminal-text/50 font-mono">
              <span>{image.width} × {image.height} px</span>
              <span>{(image.file.size / 1024).toFixed(1)} KB</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
