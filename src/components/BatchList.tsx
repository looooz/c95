import { X, CheckCircle, Circle, AlertCircle, Loader2, Hash } from 'lucide-react';
import type { BatchItem, BatchProgress } from '@/types';

interface BatchListProps {
  items: BatchItem[];
  progress: BatchProgress;
  isProcessing: boolean;
  onRemove: (id: string) => void;
  selectedId: string | null;
  onSelect: (id: string | null) => void;
}

const getStatusIcon = (status: BatchItem['status']) => {
  switch (status) {
    case 'pending':
      return <Circle className="w-3.5 h-3.5 text-terminal-text/30" />;
    case 'processing':
      return <Loader2 className="w-3.5 h-3.5 text-terminal-accent animate-spin" />;
    case 'completed':
      return <CheckCircle className="w-3.5 h-3.5 text-green-400" />;
    case 'error':
      return <AlertCircle className="w-3.5 h-3.5 text-red-400" />;
  }
};

const getStatusText = (status: BatchItem['status']) => {
  switch (status) {
    case 'pending':
      return '等待中';
    case 'processing':
      return '转换中';
    case 'completed':
      return '已完成';
    case 'error':
      return '失败';
  }
};

export const BatchList = ({
  items,
  progress,
  isProcessing,
  onRemove,
  selectedId,
  onSelect,
}: BatchListProps) => {
  if (items.length === 0) return null;

  return (
    <div className="space-y-2">
      {isProcessing && (
        <div className="space-y-1">
          <div className="flex items-center justify-between text-[11px] font-mono">
            <span className="text-terminal-text/60">
              处理中 {progress.currentIndex + 1} / {progress.total}
            </span>
            <span className="text-terminal-accent">{progress.percentage}%</span>
          </div>
          <div className="h-1.5 rounded-full bg-terminal-border overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-terminal-accent to-terminal-cyan transition-all duration-200"
              style={{ width: `${progress.percentage}%` }}
            />
          </div>
        </div>
      )}

      <div className="space-y-1.5 max-h-[220px] overflow-y-auto pr-1 -mr-1">
        {items.map((item, index) => (
          <div
            key={item.id}
            onClick={() => item.status === 'completed' && onSelect(item.id === selectedId ? null : item.id)}
            className={`group relative p-2 rounded border transition-all ${
              selectedId === item.id
                ? 'border-terminal-text bg-terminal-text/10'
                : 'border-terminal-border bg-terminal-panel hover:border-terminal-text/30'
            } ${item.status === 'completed' ? 'cursor-pointer' : 'cursor-default'}`}
          >
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded overflow-hidden bg-terminal-bg flex-shrink-0">
                <img
                  src={item.dataUrl}
                  alt={item.file.name}
                  className="w-full h-full object-cover"
                />
              </div>

              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-1.5">
                  <Hash className="w-3 h-3 text-terminal-text/30" />
                  <span className="text-[10px] font-mono text-terminal-text/40">{index + 1}</span>
                  <div className="ml-auto flex items-center gap-1">
                    {getStatusIcon(item.status)}
                    <span
                      className={`text-[10px] font-mono ${
                        item.status === 'completed'
                          ? 'text-green-400'
                          : item.status === 'error'
                          ? 'text-red-400'
                          : item.status === 'processing'
                          ? 'text-terminal-accent'
                          : 'text-terminal-text/40'
                      }`}
                    >
                      {getStatusText(item.status)}
                    </span>
                  </div>
                </div>
                <p className="text-[11px] font-mono text-terminal-text/70 truncate mt-0.5">
                  {item.file.name}
                </p>
                <div className="flex items-center gap-2 mt-0.5">
                  <span className="text-[9px] font-mono text-terminal-text/40">
                    {item.width}×{item.height}
                  </span>
                  {item.result && (
                    <span className="text-[9px] font-mono text-terminal-text/40">
                      {item.result.stats.chars.toLocaleString()}字
                    </span>
                  )}
                  {item.error && (
                    <span className="text-[9px] font-mono text-red-400/80 truncate">
                      {item.error}
                    </span>
                  )}
                </div>
              </div>

              {!isProcessing && (
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    onRemove(item.id);
                  }}
                  className="w-6 h-6 rounded flex items-center justify-center text-terminal-text/30 hover:text-red-400 hover:bg-red-500/10 transition-all opacity-0 group-hover:opacity-100"
                  aria-label="移除"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
