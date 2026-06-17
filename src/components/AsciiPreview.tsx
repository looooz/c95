import { useState, useMemo } from 'react';
import { Eye, ZoomIn, ZoomOut, Maximize, Hash, AlignLeft, Loader2 } from 'lucide-react';
import type { ConvertResult, ConvertParams } from '@/types';

interface AsciiPreviewProps {
  result: ConvertResult | null;
  params: ConvertParams;
  isConverting: boolean;
  originalImage?: string;
}

export const AsciiPreview = ({ result, params, isConverting, originalImage }: AsciiPreviewProps) => {
  const [viewMode, setViewMode] = useState<'ascii' | 'original'>('ascii');
  const [zoom, setZoom] = useState(1);

  const handleZoomIn = () => setZoom((z) => Math.min(2, z + 0.25));
  const handleZoomOut = () => setZoom((z) => Math.max(0.5, z - 0.25));
  const handleZoomReset = () => setZoom(1);

  const renderedAscii = useMemo(() => {
    if (!result) return null;
    const lines = result.ascii.split('\n');

    return lines.map((line, y) => (
      <div key={y} className="whitespace-pre leading-[1.2]" style={{ userSelect: 'text', WebkitUserSelect: 'text' }}>
        {line.split('').map((char, x) => {
          const color = result.colors[y]?.[x] || '#00ff88';
          if (char === ' ') {
            return <span key={x} style={{ userSelect: 'text', WebkitUserSelect: 'text' }}>&nbsp;</span>;
          }
          return (
            <span key={x} style={{ color, userSelect: 'text', WebkitUserSelect: 'text' }}>
              {char}
            </span>
          );
        })}
      </div>
    ));
  }, [result]);

  return (
    <div className="h-full flex flex-col relative">
      <div className="flex-shrink-0 flex items-center justify-between p-3 border-b border-terminal-border bg-terminal-panel relative z-20">
        <div className="flex items-center gap-2">
          <Eye className="w-5 h-5 text-terminal-text" />
          <h2 className="text-sm font-semibold text-terminal-text font-mono">
            实时预览
          </h2>
        </div>

        <div className="flex items-center gap-4">
          {result && (
            <div className="flex items-center gap-4 text-xs text-terminal-text/60 font-mono">
              <div className="flex items-center gap-1">
                <Hash className="w-3.5 h-3.5" />
                <span>{result.stats.chars.toLocaleString()} 字符</span>
              </div>
              <div className="flex items-center gap-1">
                <AlignLeft className="w-3.5 h-3.5" />
                <span>{result.stats.lines} 行</span>
              </div>
            </div>
          )}

          <div className="flex items-center gap-1 relative z-20">
            <button
              onClick={handleZoomOut}
              className="w-7 h-7 rounded flex items-center justify-center text-terminal-text/70 hover:text-terminal-text hover:bg-terminal-bg transition-all relative z-20"
              aria-label="缩小"
            >
              <ZoomOut className="w-4 h-4" />
            </button>
            <span className="w-12 text-center text-xs text-terminal-text/60 font-mono">
              {Math.round(zoom * 100)}%
            </span>
            <button
              onClick={handleZoomIn}
              className="w-7 h-7 rounded flex items-center justify-center text-terminal-text/70 hover:text-terminal-text hover:bg-terminal-bg transition-all relative z-20"
              aria-label="放大"
            >
              <ZoomIn className="w-4 h-4" />
            </button>
            <button
              onClick={handleZoomReset}
              className="w-7 h-7 rounded flex items-center justify-center text-terminal-text/70 hover:text-terminal-text hover:bg-terminal-bg transition-all relative z-20"
              aria-label="重置缩放"
            >
              <Maximize className="w-4 h-4" />
            </button>
          </div>

          <div className="flex items-center gap-1 rounded bg-terminal-bg border border-terminal-border p-0.5 relative z-20">
            <button
              onClick={() => setViewMode('ascii')}
              className={`px-3 py-1 rounded text-xs font-mono transition-all relative z-20 ${
                viewMode === 'ascii'
                  ? 'bg-terminal-text/20 text-terminal-text'
                  : 'text-terminal-text/50 hover:text-terminal-text/80'
              }`}
            >
              ASCII
            </button>
            <button
              onClick={() => setViewMode('original')}
              disabled={!originalImage}
              className={`px-3 py-1 rounded text-xs font-mono transition-all relative z-20 ${
                viewMode === 'original'
                  ? 'bg-terminal-text/20 text-terminal-text'
                  : 'text-terminal-text/50 hover:text-terminal-text/80 disabled:opacity-30 disabled:cursor-not-allowed'
              }`}
            >
              原图
            </button>
          </div>
        </div>
      </div>

      <div className="flex-1 overflow-auto p-4 bg-terminal-bg">
        {isConverting ? (
          <div className="h-full flex flex-col items-center justify-center gap-4">
            <Loader2 className="w-10 h-10 text-terminal-text animate-spin" />
            <p className="text-terminal-text/70 font-mono text-sm">正在转换中...</p>
          </div>
        ) : viewMode === 'original' && originalImage ? (
          <div className="flex items-center justify-center h-full">
            <img
              src={originalImage}
              alt="原图"
              className="max-w-full max-h-full object-contain rounded"
              style={{ transform: `scale(${zoom})`, transformOrigin: 'center' }}
            />
          </div>
        ) : result ? (
          <div
            className="font-mono text-xs select-all ascii-content"
            style={{
              transform: `scale(${zoom})`,
              transformOrigin: 'top left',
              lineHeight: '1.2',
              letterSpacing: '0',
              userSelect: 'text',
              WebkitUserSelect: 'text',
            }}
          >
            {renderedAscii}
          </div>
        ) : (
          <div className="h-full flex flex-col items-center justify-center gap-4 text-terminal-text/30">
            <div className="text-4xl font-mono">
              <pre>{`
  █████╗ ███████╗ ██████╗██╗██╗
 ██╔══██╗██╔════╝██╔════╝██║██║
 ███████║███████╗██║     ██║██║
 ██╔══██║╚════██║██║     ██║██║
 ██║  ██║███████║╚██████╗██║██║
 ╚═╝  ╚═╝╚══════╝ ╚═════╝╚═╝╚═╝
              `}</pre>
            </div>
            <p className="font-mono text-sm">&gt; 上传图片开始转换</p>
          </div>
        )}
      </div>

      <div className="absolute inset-0 pointer-events-none overflow-hidden z-0 select-none">
        <div className="absolute inset-0 bg-[linear-gradient(rgba(0,255,136,0.03)_1px,transparent_1px),linear-gradient(90deg,rgba(0,255,136,0.03)_1px,transparent_1px)] bg-[length:4px_4px] select-none"></div>
        <div className="absolute inset-0 animate-scanline bg-gradient-to-b from-transparent via-terminal-text/5 to-transparent h-1/2 select-none"></div>
      </div>
    </div>
  );
};
