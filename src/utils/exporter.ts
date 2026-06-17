import type { ConvertResult, ConvertParams } from '@/types';

const escapeHtml = (char: string): string => {
  switch (char) {
    case '&': return '&amp;';
    case '<': return '&lt;';
    case '>': return '&gt;';
    case '"': return '&quot;';
    case "'": return '&#39;';
    default: return char;
  }
};

const downloadFile = (content: string | Blob, filename: string, mimeType: string) => {
  let blob: Blob;
  if (typeof content === 'string') {
    blob = new Blob([content], { type: mimeType });
  } else {
    blob = content;
  }
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
};

export const exportAsTxt = (result: ConvertResult, filename: string = 'ascii-art.txt') => {
  downloadFile(result.ascii, filename, 'text/plain');
};

export const exportAsHtml = (
  result: ConvertResult,
  params: ConvertParams,
  filename: string = 'ascii-art.html'
) => {
  const lines = result.ascii.split('\n');
  const bgColor = params.invert ? '#ffffff' : '#0a0a0f';
  const defaultColor = params.colorMode === 'bw'
    ? (params.invert ? '#000000' : '#ffffff')
    : '#00ff88';

  let bodyContent = '';
  for (let y = 0; y < lines.length; y++) {
    let lineContent = '';
    for (let x = 0; x < lines[y].length; x++) {
      const char = lines[y][x];
      const color = result.colors[y]?.[x] || defaultColor;
      if (char === ' ') {
        lineContent += '&nbsp;';
      } else {
        lineContent += `<span style="color:${color}">${escapeHtml(char)}</span>`;
      }
    }
    bodyContent += `<div>${lineContent}</div>`;
  }

  const html = `<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>ASCII Art</title>
  <style>
    * { margin: 0; padding: 0; }
    body {
      background-color: ${bgColor};
      font-family: 'JetBrains Mono', 'Fira Code', Consolas, monospace;
      font-size: 12px;
      line-height: 1.2;
      padding: 20px;
      white-space: pre;
    }
    div {
      white-space: pre;
    }
  </style>
</head>
<body>
${bodyContent}
</body>
</html>`;

  downloadFile(html, filename, 'text/html');
};

export const exportAsPng = (
  result: ConvertResult,
  params: ConvertParams,
  filename: string = 'ascii-art.png'
): Promise<void> => {
  return new Promise((resolve, reject) => {
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      reject(new Error('无法获取Canvas上下文'));
      return;
    }

    const fontSize = 12;
    const lineHeight = fontSize * 1.2;
    const charWidth = fontSize * 0.6;
    const padding = 20;

    const lines = result.ascii.split('\n');
    const maxWidth = lines.length > 0 ? Math.max(...lines.map((l) => l.length), 1) : 1;

    canvas.width = Math.max(1, Math.floor(maxWidth * charWidth + padding * 2));
    canvas.height = Math.max(1, Math.floor(lines.length * lineHeight + padding * 2));

    ctx.fillStyle = params.invert ? '#ffffff' : '#0a0a0f';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.font = `${fontSize}px Consolas, monospace`;
    ctx.textBaseline = 'top';

    const defaultColor = params.colorMode === 'bw'
      ? (params.invert ? '#000000' : '#ffffff')
      : '#00ff88';

    for (let y = 0; y < lines.length; y++) {
      for (let x = 0; x < lines[y].length; x++) {
        const char = lines[y][x];
        if (char === ' ') continue;

        const color = result.colors[y]?.[x] || defaultColor;
        ctx.fillStyle = color;
        ctx.fillText(
          char,
          padding + x * charWidth,
          padding + y * lineHeight
        );
      }
    }

    canvas.toBlob((blob) => {
      if (blob) {
        downloadFile(blob, filename, 'image/png');
        resolve();
      } else {
        reject(new Error('PNG导出失败'));
      }
    }, 'image/png');
  });
};

export const copyToClipboard = async (text: string): Promise<boolean> => {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.style.position = 'fixed';
    textarea.style.opacity = '0';
    document.body.appendChild(textarea);
    textarea.select();
    const success = document.execCommand('copy');
    document.body.removeChild(textarea);
    return success;
  }
};
