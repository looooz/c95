import { History, Trash2, RotateCcw, Clock, X } from 'lucide-react';
import type { HistoryItem } from '@/types';

interface HistoryPanelProps {
  history: HistoryItem[];
  onLoad: (item: HistoryItem) => void;
  onRemove: (id: string) => void;
  onClear: () => void;
}

export const HistoryPanel = ({ history, onLoad, onRemove, onClear }: HistoryPanelProps) => {
  const formatTime = (timestamp: number) => {
    const date = new Date(timestamp);
    const now = new Date();
    const diff = now.getTime() - date.getTime();

    if (diff < 60000) return '刚刚';
    if (diff < 3600000) return `${Math.floor(diff / 60000)} 分钟前`;
    if (diff < 86400000) return `${Math.floor(diff / 3600000)} 小时前`;
    return date.toLocaleDateString('zh-CN', { month: 'short', day: 'numeric' });
  };

  return (
    <div className="h-full flex flex-col">
      <div className="flex items-center justify-between p-3 border-b border-terminal-border bg-terminal-panel">
        <div className="flex items-center gap-2">
          <History className="w-5 h-5 text-terminal-text" />
          <h2 className="text-sm font-semibold text-terminal-text font-mono">
            历史记录
          </h2>
          <span className="px-1.5 py-0.5 rounded bg-terminal-text/10 text-terminal-text text-[10px] font-mono">
            {history.length}/10
          </span>
        </div>
        {history.length > 0 && (
          <button
            onClick={onClear}
            className="text-xs text-terminal-text/50 hover:text-red-400 font-mono transition-colors"
          >
            清空
          </button>
        )}
      </div>

      <div className="flex-1 overflow-auto p-2 space-y-2">
        {history.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center gap-3 text-terminal-text/30">
            <Clock className="w-10 h-10" />
            <p className="font-mono text-xs">&gt; 暂无转换记录</p>
          </div>
        ) : (
          history.map((item) => (
            <div
              key={item.id}
              className="group relative rounded border border-terminal-border bg-terminal-panel overflow-hidden hover:border-terminal-text/30 transition-all"
            >
              <div className="p-2 flex gap-2">
                <div className="w-12 h-12 rounded overflow-hidden bg-terminal-bg flex-shrink-0">
                  <img
                    src={item.thumbnail}
                    alt="缩略图"
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] text-terminal-text/50 font-mono">
                      {formatTime(item.timestamp)}
                    </span>
                    <button
                      onClick={() => onRemove(item.id)}
                      className="opacity-0 group-hover:opacity-100 w-5 h-5 rounded flex items-center justify-center text-terminal-text/50 hover:text-red-400 hover:bg-red-500/10 transition-all"
                      aria-label="删除"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </div>
                  <div className="text-xs text-terminal-text/70 font-mono truncate mt-1">
                    {item.params.width} chars · {item.result.stats.lines} lines
                  </div>
                  <div className="text-[10px] text-terminal-text/40 font-mono mt-0.5">
                    {item.params.charsetType}
                  </div>
                </div>
              </div>
              <div className="border-t border-terminal-border/50">
                <button
                  onClick={() => onLoad(item)}
                  className="w-full px-2 py-1.5 flex items-center justify-center gap-1 text-[10px] text-terminal-text/70 hover:text-terminal-text hover:bg-terminal-text/5 font-mono transition-all"
                >
                  <RotateCcw className="w-3 h-3" />
                  重新加载
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};
