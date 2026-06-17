import { Image, Film, Layers } from 'lucide-react';
import type { WorkMode } from '@/types';

interface ModeSelectorProps {
  mode: WorkMode;
  onChange: (mode: WorkMode) => void;
}

const modes: { value: WorkMode; icon: typeof Image; label: string; description: string }[] = [
  { value: 'single', icon: Image, label: '单图', description: '单张图片转换' },
  { value: 'gif', icon: Film, label: 'GIF', description: '动图转ASCII动画' },
  { value: 'batch', icon: Layers, label: '批量', description: '多张图片批量处理' },
];

export const ModeSelector = ({ mode, onChange }: ModeSelectorProps) => {
  return (
    <div className="space-y-2">
      <div className="flex items-center gap-2">
        <Layers className="w-4 h-4 text-terminal-text/70" />
        <label className="text-xs text-terminal-text/70 font-mono">工作模式</label>
      </div>
      <div className="grid grid-cols-3 gap-1.5">
        {modes.map((m) => {
          const Icon = m.icon;
          return (
            <button
              key={m.value}
              onClick={() => onChange(m.value)}
              className={`p-2 rounded border transition-all text-center ${
                mode === m.value
                  ? 'bg-terminal-text/15 border-terminal-text text-terminal-text'
                  : 'bg-terminal-panel border-terminal-border text-terminal-text/60 hover:border-terminal-text/30 hover:text-terminal-text/80'
              }`}
            >
              <Icon className="w-4 h-4 mx-auto mb-1" />
              <div className="text-xs font-mono font-semibold">{m.label}</div>
            </button>
          );
        })}
      </div>
    </div>
  );
};
