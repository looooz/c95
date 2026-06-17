import { Film, Frame, Timer, Gauge, Play, Pause, SkipBack, SkipForward } from 'lucide-react';
import type { GifParams, GifData, FrameRateMode } from '@/types';

interface GifControlPanelProps {
  gifParams: GifParams;
  gifData: GifData | null;
  isConverting: boolean;
  onChange: (params: Partial<GifParams>) => void;
  onTogglePlay: () => void;
  onSeekFrame: (frame: number) => void;
  effectiveFps: number;
}

export const GifControlPanel = ({
  gifParams,
  gifData,
  isConverting,
  onChange,
  onTogglePlay,
  onSeekFrame,
  effectiveFps,
}: GifControlPanelProps) => {
  const handleMaxFramesChange = (value: number) => {
    onChange({ maxFrames: Math.max(10, Math.min(200, value)) });
  };

  const handleFrameRateModeChange = (mode: FrameRateMode) => {
    onChange({ frameRateMode: mode });
  };

  const handleCustomFpsChange = (value: number) => {
    onChange({ customFps: Math.max(1, Math.min(60, value)) });
  };

  const handleSpeedChange = (value: number) => {
    onChange({ playbackSpeed: Math.max(0.25, Math.min(4, value)) });
  };

  const currentFrameLabel = gifData
    ? `${gifParams.currentFrame + 1} / ${gifData.frames.length}`
    : '0 / 0';

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2">
        <Film className="w-4 h-4 text-terminal-text/70" />
        <label className="text-xs text-terminal-text/70 font-mono">GIF 动图设置</label>
      </div>

      <div className="space-y-3 p-3 rounded border border-terminal-border bg-terminal-bg">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 flex-1">
            <button
              onClick={() => onSeekFrame(0)}
              disabled={!gifData || isConverting}
              className="w-8 h-8 rounded flex items-center justify-center text-terminal-text/70 hover:text-terminal-text hover:bg-terminal-border/50 transition-all disabled:opacity-30 disabled:cursor-not-allowed"
              title="跳到第一帧"
            >
              <SkipBack className="w-4 h-4" />
            </button>
            <button
              onClick={onTogglePlay}
              disabled={!gifData || isConverting}
              className="w-10 h-10 rounded-full flex items-center justify-center bg-terminal-accent/20 text-terminal-accent hover:bg-terminal-accent/30 transition-all disabled:opacity-30 disabled:cursor-not-allowed"
              title={gifParams.isPlaying ? '暂停' : '播放'}
            >
              {gifParams.isPlaying ? <Pause className="w-5 h-5" /> : <Play className="w-5 h-5 ml-0.5" />}
            </button>
            <button
              onClick={() => gifData && onSeekFrame(gifData.frames.length - 1)}
              disabled={!gifData || isConverting}
              className="w-8 h-8 rounded flex items-center justify-center text-terminal-text/70 hover:text-terminal-text hover:bg-terminal-border/50 transition-all disabled:opacity-30 disabled:cursor-not-allowed"
              title="跳到最后一帧"
            >
              <SkipForward className="w-4 h-4" />
            </button>
          </div>
          <div className="text-right flex-1">
            <div className="text-xs font-mono text-terminal-text">{currentFrameLabel}</div>
            <div className="text-[10px] font-mono text-terminal-text/50">{effectiveFps} FPS</div>
          </div>
        </div>

        <div className="space-y-1">
          <input
            type="range"
            min="0"
            max={gifData ? Math.max(0, gifData.frames.length - 1) : 0}
            value={gifParams.currentFrame}
            onChange={(e) => onSeekFrame(Number(e.target.value))}
            disabled={!gifData || isConverting}
            className="w-full h-1.5 bg-terminal-border rounded-lg appearance-none cursor-pointer disabled:opacity-50 accent-terminal-accent"
          />
        </div>
      </div>

      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Frame className="w-3.5 h-3.5 text-terminal-text/70" />
            <label className="text-[11px] text-terminal-text/70 font-mono">最大帧数</label>
          </div>
          <span className="text-[11px] text-terminal-text font-mono">{gifParams.maxFrames}</span>
        </div>
        <input
          type="range"
          min="10"
          max="200"
          step="10"
          value={gifParams.maxFrames}
          onChange={(e) => handleMaxFramesChange(Number(e.target.value))}
          disabled={isConverting}
          className="w-full h-1.5 bg-terminal-border rounded-lg appearance-none cursor-pointer disabled:opacity-50 accent-terminal-text"
        />
        <div className="flex justify-between text-[9px] text-terminal-text/40 font-mono">
          <span>10</span>
          <span>100</span>
          <span>200</span>
        </div>
      </div>

      <div className="space-y-2">
        <div className="flex items-center gap-2">
          <Timer className="w-3.5 h-3.5 text-terminal-text/70" />
          <label className="text-[11px] text-terminal-text/70 font-mono">帧率控制</label>
        </div>
        <div className="grid grid-cols-2 gap-1.5">
          {[
            { value: 'original' as FrameRateMode, label: '保持原帧率' },
            { value: 'custom' as FrameRateMode, label: '自定义' },
          ].map((opt) => (
            <button
              key={opt.value}
              onClick={() => handleFrameRateModeChange(opt.value)}
              disabled={isConverting}
              className={`p-1.5 rounded text-[11px] font-mono transition-all border ${
                gifParams.frameRateMode === opt.value
                  ? 'bg-terminal-cyan/15 border-terminal-cyan text-terminal-cyan'
                  : 'bg-terminal-panel border-terminal-border text-terminal-text/60 hover:border-terminal-text/30'
              } disabled:opacity-50 disabled:cursor-not-allowed`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      {gifParams.frameRateMode === 'custom' && (
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <label className="text-[11px] text-terminal-text/70 font-mono">自定义 FPS</label>
            <span className="text-[11px] text-terminal-text font-mono">{gifParams.customFps}</span>
          </div>
          <input
            type="range"
            min="1"
            max="60"
            value={gifParams.customFps}
            onChange={(e) => handleCustomFpsChange(Number(e.target.value))}
            disabled={isConverting}
            className="w-full h-1.5 bg-terminal-border rounded-lg appearance-none cursor-pointer disabled:opacity-50 accent-terminal-cyan"
          />
        </div>
      )}

      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Gauge className="w-3.5 h-3.5 text-terminal-text/70" />
            <label className="text-[11px] text-terminal-text/70 font-mono">播放速度</label>
          </div>
          <span className="text-[11px] text-terminal-text font-mono">{gifParams.playbackSpeed.toFixed(2)}x</span>
        </div>
        <input
          type="range"
          min="0.25"
          max="4"
          step="0.25"
          value={gifParams.playbackSpeed}
          onChange={(e) => handleSpeedChange(Number(e.target.value))}
          disabled={isConverting}
          className="w-full h-1.5 bg-terminal-border rounded-lg appearance-none cursor-pointer disabled:opacity-50 accent-terminal-purple"
        />
        <div className="flex justify-between text-[9px] text-terminal-text/40 font-mono">
          <span>0.25x</span>
          <span>1x</span>
          <span>4x</span>
        </div>
      </div>
    </div>
  );
};
