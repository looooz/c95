import JSZip from 'jszip';
import type { ConvertResult, ConvertParams, GifFrame, BatchItem } from '@/types';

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
    bodyContent += `<div style="white-space:pre;">${lineContent}</div>`;
  }

  const html = `<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>ASCII Art</title>
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    html, body {
      background-color: ${bgColor};
      font-family: 'JetBrains Mono', 'Fira Code', Consolas, 'Courier New', monospace;
      font-size: 12px;
      line-height: 1.2;
      letter-spacing: 0;
      padding: 20px;
      min-height: 100vh;
      overflow-x: auto;
    }
    #art {
      display: inline-block;
      white-space: pre;
      font-family: 'JetBrains Mono', 'Fira Code', Consolas, 'Courier New', monospace;
      font-size: 12px;
      line-height: 1.2;
      letter-spacing: 0;
    }
    #art > div {
      white-space: pre;
      display: block;
    }
  </style>
</head>
<body>
  <div id="art">
${bodyContent}
  </div>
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

const renderAsciiToCanvas = (
  result: ConvertResult,
  params: ConvertParams,
  fontSize: number = 12
): HTMLCanvasElement => {
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d')!;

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
      ctx.fillText(char, padding + x * charWidth, padding + y * lineHeight);
    }
  }

  return canvas;
};

export const exportGifFramesAsTxt = (
  frames: GifFrame[],
  filename: string = 'ascii-animation.txt'
) => {
  const asciiFrames = frames
    .filter((f) => f.asciiResult)
    .map((f) => f.asciiResult!.ascii);

  const separator = '\n\n' + '='.repeat(80) + '\n\n';
  const content = asciiFrames.join(separator);

  downloadFile(content, filename, 'text/plain');
};

export const exportGifAsAnimatedHtml = (
  frames: GifFrame[],
  params: ConvertParams,
  fps: number,
  filename: string = 'ascii-animation.html'
) => {
  const validFrames = frames.filter((f) => f.asciiResult);
  if (validFrames.length === 0) return;

  const bgColor = params.invert ? '#ffffff' : '#0a0a0f';
  const defaultColor = params.colorMode === 'bw'
    ? (params.invert ? '#000000' : '#ffffff')
    : '#00ff88';
  const interval = Math.round(1000 / Math.max(1, fps));

  const framesData = validFrames.map((frame) => {
    const result = frame.asciiResult!;
    const lines = result.ascii.split('\n');
    const frameContent: string[] = [];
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
      frameContent.push(lineContent);
    }
    return frameContent;
  });

  const firstFrame = framesData[0];
  const firstFrameHtml = firstFrame.map((line) => `<div style="white-space:pre;">${line}</div>`).join('\n    ');

  const html = `<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>ASCII Animation</title>
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    html, body {
      background-color: ${bgColor};
      font-family: 'JetBrains Mono', 'Fira Code', Consolas, 'Courier New', monospace;
      font-size: 12px;
      line-height: 1.2;
      letter-spacing: 0;
      padding: 20px;
      min-height: 100vh;
      display: flex;
      justify-content: center;
      align-items: flex-start;
      overflow-x: auto;
    }
    #animation {
      display: inline-block;
      white-space: pre;
      font-family: 'JetBrains Mono', 'Fira Code', Consolas, 'Courier New', monospace;
      font-size: 12px;
      line-height: 1.2;
      letter-spacing: 0;
      flex-shrink: 0;
    }
    #animation > div {
      white-space: pre;
      display: block;
    }
  </style>
</head>
<body>
  <div id="animation">
    ${firstFrameHtml}
  </div>
  <script>
    const frames = ${JSON.stringify(framesData)};
    const interval = ${interval};
    let current = 0;
    const container = document.getElementById('animation');
    setInterval(() => {
      current = (current + 1) % frames.length;
      const frame = frames[current];
      container.innerHTML = frame.map(line => '<div style="white-space:pre;">' + line + '</div>').join('\\n');
    }, interval);
  </script>
</body>
</html>`;

  downloadFile(html, filename, 'text/html');
};

export const exportGifAsPngZip = async (
  frames: GifFrame[],
  params: ConvertParams,
  filename: string = 'ascii-animation-pngs.zip'
): Promise<void> => {
  const validFrames = frames.filter((f) => f.asciiResult);
  if (validFrames.length === 0) return;

  const zip = new JSZip();
  const folder = zip.folder('frames') || zip;

  for (let i = 0; i < validFrames.length; i++) {
    const frame = validFrames[i];
    const canvas = renderAsciiToCanvas(frame.asciiResult!, params);
    const blob = await new Promise<Blob | null>((resolve) => {
      canvas.toBlob(resolve, 'image/png');
    });
    if (blob) {
      const frameNum = String(i + 1).padStart(4, '0');
      folder.file(`frame-${frameNum}.png`, blob);
    }
  }

  const content = await zip.generateAsync({ type: 'blob' });
  downloadFile(content, filename, 'application/zip');
};

export const exportBatchAsZip = async (
  items: BatchItem[],
  params: ConvertParams,
  filename: string = 'ascii-batch.zip'
): Promise<void> => {
  const completed = items.filter((i) => i.status === 'completed' && i.result);
  if (completed.length === 0) return;

  const zip = new JSZip();

  for (const item of completed) {
    const baseName = item.file.name.replace(/\.[^/.]+$/, '');
    const safeName = baseName.replace(/[^\w\-]/g, '_');

    if (item.result) {
      zip.file(`${safeName}.txt`, item.result.ascii);

      const canvas = renderAsciiToCanvas(item.result, params);
      const blob = await new Promise<Blob | null>((resolve) => {
        canvas.toBlob(resolve, 'image/png');
      });
      if (blob) {
        zip.file(`${safeName}.png`, blob);
      }
    }
  }

  const content = await zip.generateAsync({ type: 'blob' });
  downloadFile(content, filename, 'application/zip');
};

export const exportBatchAsTxt = (
  items: BatchItem[],
  filename: string = 'ascii-batch.txt'
) => {
  const completed = items.filter((i) => i.status === 'completed' && i.result);
  if (completed.length === 0) return;

  const separator = '\n\n' + '='.repeat(80) + '\n\n';
  const sections = completed.map((item) => {
    const header = `# ${item.file.name}\n`;
    return header + item.result!.ascii;
  });

  const content = sections.join(separator);
  downloadFile(content, filename, 'text/plain');
};

export const exportGifAsWebm = async (
  frames: GifFrame[],
  params: ConvertParams,
  fps: number,
  filename: string = 'ascii-animation.webm'
): Promise<void> => {
  const validFrames = frames.filter((f) => f.asciiResult);
  if (validFrames.length === 0) return;

  const firstCanvas = renderAsciiToCanvas(validFrames[0].asciiResult!, params);
  const canvas = document.createElement('canvas');
  canvas.width = firstCanvas.width;
  canvas.height = firstCanvas.height;
  const ctx = canvas.getContext('2d')!;

  const stream = canvas.captureStream(fps);

  const mimeCandidates = [
    'video/webm;codecs=vp9',
    'video/webm;codecs=vp8',
    'video/webm',
  ];
  let selectedMime = '';
  for (const mime of mimeCandidates) {
    if (typeof MediaRecorder !== 'undefined' && MediaRecorder.isTypeSupported(mime)) {
      selectedMime = mime;
      break;
    }
  }

  if (typeof MediaRecorder === 'undefined') {
    throw new Error('当前浏览器不支持 MediaRecorder API，无法导出 WebM 视频');
  }

  if (!selectedMime) {
    throw new Error('当前浏览器不支持 WebM 视频编码');
  }

  const mediaRecorder = new MediaRecorder(stream, selectedMime ? { mimeType: selectedMime } : undefined);

  const chunks: Blob[] = [];
  mediaRecorder.ondataavailable = (e) => {
    if (e.data.size > 0) chunks.push(e.data);
  };

  const stopped = new Promise<void>((resolve, reject) => {
    mediaRecorder.onstop = () => resolve();
    mediaRecorder.onerror = (e) => reject(e);
  });

  const errPromise = new Promise<void>((_, reject) => {
    mediaRecorder.onerror = (e) => reject(new Error('录制出错'));
  });

  mediaRecorder.start();

  const frameDelay = Math.max(33, Math.round(1000 / Math.max(1, fps)));
  for (let i = 0; i < validFrames.length; i++) {
    if (mediaRecorder.state === 'inactive') break;
    const frameCanvas = renderAsciiToCanvas(validFrames[i].asciiResult!, params);
    ctx.drawImage(frameCanvas, 0, 0);
    await Promise.race([
      new Promise((r) => setTimeout(r, frameDelay)),
      errPromise,
    ]);
  }

  mediaRecorder.stop();
  await stopped;

  if (chunks.length === 0) {
    throw new Error('视频录制失败，未产生任何数据');
  }

  const blob = new Blob(chunks, { type: 'video/webm' });
  downloadFile(blob, filename, 'video/webm');
};

