import { Settings, Type, Palette, Contrast, FlipHorizontal, Maximize2 } from 'lucide-react';
import type { ConvertParams, CharsetType, ColorMode } from '@/types';
import { CHAR_SETS } from '@/utils/charSets';

interface ControlPanelProps {
  params: ConvertParams;
  onChange: (params: ConvertParams) => void;
  disabled: boolean;
}

export const ControlPanel = ({ params, onChange, disabled }: ControlPanelProps) => {
  const handleCharsetChange = (type: CharsetType) => {
    onChange({ ...params, charsetType: type });
  };

  const handleCustomCharsetChange = (value: string) => {
    onChange({ ...params, customCharset: value });
  };

  const handleWidthChange = (value: number) => {
    onChange({ ...params, width: Math.max(40, Math.min(200, value)) });
  };

  const handleContrastChange = (value: number) => {
    onChange({ ...params, contrast: Math.max(0.5, Math.min(2, value)) });
  };

  const handleInvertChange = (value: boolean) => {
    onChange({ ...params, invert: value });
  };

  const handleColorModeChange = (value: ColorMode) => {
    onChange({ ...params, colorMode: value });
  };

  return (
    <div className="space-y-5">
      <div className="flex items-center gap-2">
        <Settings className="w-5 h-5 text-terminal-text" />
        <h2 className="text-sm font-semibold text-terminal-text font-mono">
          转换参数
        </h2>
      </div>

      <div className="space-y-4">
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <Type className="w-4 h-4 text-terminal-text/70" />
            <label className="text-xs text-terminal-text/70 font-mono">
              字符集
            </label>
          </div>
          <div className="grid grid-cols-2 gap-2">
            {CHAR_SETS.map((charset) => (
              <button
                key={charset.type}
                onClick={() => handleCharsetChange(charset.type)}
                disabled={disabled}
                className={`p-2 rounded text-xs font-mono text-left transition-all border ${
                  params.charsetType === charset.type
                    ? 'bg-terminal-text/20 border-terminal-text text-terminal-text'
                    : 'bg-terminal-panel border-terminal-border text-terminal-text/60 hover:border-terminal-text/30 hover:text-terminal-text/80'
                } ${disabled ? 'opacity-50 cursor-not-allowed' : ''}`}
              >
                <div className="font-semibold">{charset.name}</div>
                <div className="text-[10px] opacity-60 truncate">
                  {charset.chars.slice(0, 8)}...
                </div>
              </button>
            ))}
          </div>

          {params.charsetType === 'custom' && (
            <input
              type="text"
              value={params.customCharset}
              onChange={(e) => handleCustomCharsetChange(e.target.value)}
              placeholder="输入自定义字符，按从暗到亮排序"
              className="w-full px-3 py-2 rounded bg-terminal-bg border border-terminal-border text-terminal-text font-mono text-sm placeholder:text-terminal-text/30 focus:border-terminal-text/50 focus:outline-none"
            />
          )}
        </div>

        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Maximize2 className="w-4 h-4 text-terminal-text/70" />
              <label className="text-xs text-terminal-text/70 font-mono">
                输出宽度
              </label>
            </div>
            <span className="text-xs text-terminal-text font-mono">
              {params.width} 字符
            </span>
          </div>
          <input
            type="range"
            min="40"
            max="200"
            value={params.width}
            onChange={(e) => handleWidthChange(Number(e.target.value))}
            disabled={disabled}
            className="w-full h-2 bg-terminal-border rounded-lg appearance-none cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed accent-terminal-text"
          />
          <div className="flex justify-between text-[10px] text-terminal-text/40 font-mono">
            <span>40</span>
            <span>120</span>
            <span>200</span>
          </div>
        </div>

        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Contrast className="w-4 h-4 text-terminal-text/70" />
              <label className="text-xs text-terminal-text/70 font-mono">
                对比度
              </label>
            </div>
            <span className="text-xs text-terminal-text font-mono">
              {params.contrast.toFixed(1)}x
            </span>
          </div>
          <input
            type="range"
            min="0.5"
            max="2"
            step="0.1"
            value={params.contrast}
            onChange={(e) => handleContrastChange(Number(e.target.value))}
            disabled={disabled}
            className="w-full h-2 bg-terminal-border rounded-lg appearance-none cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed accent-terminal-accent"
          />
          <div className="flex justify-between text-[10px] text-terminal-text/40 font-mono">
            <span>0.5x</span>
            <span>1.0x</span>
            <span>2.0x</span>
          </div>
        </div>

        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <FlipHorizontal className="w-4 h-4 text-terminal-text/70" />
            <label className="text-xs text-terminal-text/70 font-mono">
              反转颜色
            </label>
          </div>
          <button
            onClick={() => handleInvertChange(!params.invert)}
            disabled={disabled}
            className={`w-full p-2 rounded text-sm font-mono transition-all border ${
              params.invert
                ? 'bg-terminal-accent/20 border-terminal-accent text-terminal-accent'
                : 'bg-terminal-panel border-terminal-border text-terminal-text/60 hover:border-terminal-text/30'
            } ${disabled ? 'opacity-50 cursor-not-allowed' : ''}`}
          >
            {params.invert ? '已启用：白底黑字' : '已禁用：黑底白字'}
          </button>
        </div>

        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <Palette className="w-4 h-4 text-terminal-text/70" />
            <label className="text-xs text-terminal-text/70 font-mono">
              彩色模式
            </label>
          </div>
          <div className="grid grid-cols-3 gap-2">
            {[
              { value: 'original' as ColorMode, label: '原色' },
              { value: 'grayscale' as ColorMode, label: '灰度' },
              { value: 'bw' as ColorMode, label: '黑白' },
            ].map((mode) => (
              <button
                key={mode.value}
                onClick={() => handleColorModeChange(mode.value)}
                disabled={disabled}
                className={`p-2 rounded text-xs font-mono transition-all border ${
                  params.colorMode === mode.value
                    ? 'bg-terminal-purple/20 border-terminal-purple text-terminal-purple'
                    : 'bg-terminal-panel border-terminal-border text-terminal-text/60 hover:border-terminal-text/30'
                } ${disabled ? 'opacity-50 cursor-not-allowed' : ''}`}
              >
                {mode.label}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
