import { useState } from 'react';
import { Download, FileText, Image, Copy, Code, Check } from 'lucide-react';
import type { ConvertResult, ConvertParams } from '@/types';
import { exportAsTxt, exportAsPng, exportAsHtml, copyToClipboard } from '@/utils/exporter';

interface ExportPanelProps {
  result: ConvertResult | null;
  params: ConvertParams;
  disabled: boolean;
}

export const ExportPanel = ({ result, params, disabled }: ExportPanelProps) => {
  const [copied, setCopied] = useState(false);
  const [exporting, setExporting] = useState<string | null>(null);

  const handleExportTxt = async () => {
    if (!result) return;
    setExporting('txt');
    try {
      exportAsTxt(result);
    } finally {
      setTimeout(() => setExporting(null), 500);
    }
  };

  const handleExportPng = async () => {
    if (!result) return;
    setExporting('png');
    try {
      await exportAsPng(result, params);
    } finally {
      setTimeout(() => setExporting(null), 500);
    }
  };

  const handleExportHtml = async () => {
    if (!result) return;
    setExporting('html');
    try {
      exportAsHtml(result, params);
    } finally {
      setTimeout(() => setExporting(null), 500);
    }
  };

  const handleCopy = async () => {
    if (!result) return;
    const success = await copyToClipboard(result.ascii);
    if (success) {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const buttons = [
    {
      id: 'txt',
      icon: FileText,
      label: 'TXT',
      description: '纯文本',
      onClick: handleExportTxt,
      color: 'text-terminal-text',
    },
    {
      id: 'png',
      icon: Image,
      label: 'PNG',
      description: '图片',
      onClick: handleExportPng,
      color: 'text-terminal-accent',
    },
    {
      id: 'html',
      icon: Code,
      label: 'HTML',
      description: '网页',
      onClick: handleExportHtml,
      color: 'text-terminal-purple',
    },
    {
      id: 'copy',
      icon: copied ? Check : Copy,
      label: copied ? '已复制' : '复制',
      description: '剪贴板',
      onClick: handleCopy,
      color: 'text-terminal-cyan',
    },
  ];

  return (
    <div className="space-y-3">
      <div className="flex items-center gap-2">
        <Download className="w-5 h-5 text-terminal-text" />
        <h2 className="text-sm font-semibold text-terminal-text font-mono">
          导出
        </h2>
      </div>

      <div className="grid grid-cols-2 gap-2">
        {buttons.map((btn) => (
          <button
            key={btn.id}
            onClick={btn.onClick}
            disabled={disabled || !result || exporting === btn.id}
            className={`relative p-3 rounded border bg-terminal-panel transition-all group overflow-hidden ${
              disabled || !result
                ? 'border-terminal-border opacity-50 cursor-not-allowed'
                : 'border-terminal-border hover:border-terminal-text/50 hover:bg-terminal-border/30 cursor-pointer'
            }`}
          >
            <div className={`absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity bg-gradient-to-br from-current/10 to-transparent ${btn.color}`}></div>
            <div className="relative flex items-center gap-2">
              <btn.icon className={`w-5 h-5 ${btn.color} ${exporting === btn.id ? 'animate-pulse' : ''}`} />
              <div className="text-left">
                <div className={`text-sm font-mono font-semibold ${btn.color}`}>
                  {btn.label}
                </div>
                <div className="text-[10px] text-terminal-text/50 font-mono">
                  {btn.description}
                </div>
              </div>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
};
