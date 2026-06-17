import type { GifFrame, GifData } from '@/types';

const BLOCK_TERMINATOR = 0x00;
const EXTENSION_INTRODUCER = 0x21;
const IMAGE_SEPARATOR = 0x2c;
const TRAILER = 0x3b;
const GRAPHIC_CONTROL_LABEL = 0xf9;
const APPLICATION_EXTENSION_LABEL = 0xff;
const COMMENT_LABEL = 0xfe;
const PLAIN_TEXT_LABEL = 0x01;

interface GifLzwDecoder {
  decode: (minCodeSize: number, data: Uint8Array) => Uint8ClampedArray;
}

const createLzwDecoder = (): GifLzwDecoder => {
  return {
    decode(minCodeSize: number, data: Uint8Array): Uint8ClampedArray {
      const clearCode = 1 << minCodeSize;
      const eoiCode = clearCode + 1;
      let nextCode = eoiCode + 1;
      let codeSize = minCodeSize + 1;

      const dictionary: Array<number[]> = [];
      for (let i = 0; i < clearCode; i++) {
        dictionary[i] = [i];
      }

      const output: number[] = [];
      let bitBuffer = 0;
      let bitCount = 0;
      let dataIndex = 0;

      const readCode = (): number => {
        while (bitCount < codeSize) {
          if (dataIndex >= data.length) return -1;
          bitBuffer |= data[dataIndex++] << bitCount;
          bitCount += 8;
        }
        const code = bitBuffer & ((1 << codeSize) - 1);
        bitBuffer >>= codeSize;
        bitCount -= codeSize;
        return code;
      };

      let code = readCode();
      if (code !== clearCode) {
        throw new Error('Invalid GIF: Expected clear code');
      }

      let lastSequence: number[] = [];
      code = readCode();
      while (code !== eoiCode && code !== -1) {
        let sequence: number[];
        if (code < dictionary.length) {
          sequence = dictionary[code];
        } else if (code === nextCode && lastSequence.length > 0) {
          sequence = [...lastSequence, lastSequence[0]];
        } else {
          sequence = [];
        }

        output.push(...sequence);

        if (lastSequence.length > 0 && nextCode < 4096) {
          dictionary[nextCode] = [...lastSequence, sequence[0]];
          nextCode++;
        }

        lastSequence = sequence;

        if (nextCode >= (1 << codeSize) && codeSize < 12) {
          codeSize++;
        }

        code = readCode();
        if (code === clearCode) {
          dictionary.length = 0;
          for (let i = 0; i < clearCode; i++) {
            dictionary[i] = [i];
          }
          nextCode = eoiCode + 1;
          codeSize = minCodeSize + 1;
          lastSequence = [];
          code = readCode();
        }
      }

      return new Uint8ClampedArray(output);
    },
  };
};

const readSubBlocks = (view: DataView, offset: number): { data: Uint8Array; nextOffset: number } => {
  const blocks: Uint8Array[] = [];
  let totalLength = 0;
  let currentOffset = offset;

  while (currentOffset < view.byteLength) {
    const blockSize = view.getUint8(currentOffset);
    currentOffset++;

    if (blockSize === 0) break;

    if (currentOffset + blockSize > view.byteLength) break;

    const block = new Uint8Array(view.buffer, view.byteOffset + currentOffset, blockSize);
    blocks.push(block);
    totalLength += blockSize;
    currentOffset += blockSize;
  }

  const result = new Uint8Array(totalLength);
  let pos = 0;
  for (const block of blocks) {
    result.set(block, pos);
    pos += block.length;
  }

  return { data: result, nextOffset: currentOffset };
};

const applyDisposalMethod = (
  ctx: CanvasRenderingContext2D,
  previousFrame: ImageData | null,
  disposalMethod: number,
  frameRect: { x: number; y: number; width: number; height: number },
  canvasWidth: number,
  canvasHeight: number
) => {
  if (!previousFrame) return;

  ctx.putImageData(previousFrame, 0, 0);

  switch (disposalMethod) {
    case 2:
      ctx.clearRect(frameRect.x, frameRect.y, frameRect.width, frameRect.height);
      break;
    case 3:
      ctx.putImageData(previousFrame, 0, 0);
      break;
    default:
      break;
  }
};

export const parseGif = async (file: File, maxFrames: number = 50): Promise<GifData> => {
  const arrayBuffer = await file.arrayBuffer();
  const view = new DataView(arrayBuffer);

  const signature = String.fromCharCode(
    view.getUint8(0),
    view.getUint8(1),
    view.getUint8(2)
  );
  const version = String.fromCharCode(
    view.getUint8(3),
    view.getUint8(4),
    view.getUint8(5)
  );

  if (signature !== 'GIF') {
    throw new Error('不是有效的GIF文件');
  }

  const canvasWidth = view.getUint16(6, true);
  const canvasHeight = view.getUint16(8, true);
  const packedFields = view.getUint8(10);
  const globalColorTableFlag = (packedFields & 0x80) !== 0;
  const colorResolution = ((packedFields & 0x70) >> 4) + 1;
  const sortFlag = (packedFields & 0x08) !== 0;
  const globalColorTableSize = 2 << (packedFields & 0x07);
  const backgroundIndex = view.getUint8(11);
  const pixelAspectRatio = view.getUint8(12);

  let offset = 13;

  let globalColorTable: Uint8Array | null = null;
  if (globalColorTableFlag) {
    const tableSize = globalColorTableSize * 3;
    globalColorTable = new Uint8Array(arrayBuffer, offset, tableSize);
    offset += tableSize;
  }

  const lzwDecoder = createLzwDecoder();
  const frames: GifFrame[] = [];

  let disposalMethod = 0;
  let delayTime = 0.1;
  let transparencyFlag = false;
  let transparencyIndex = 0;

  const tempCanvas = document.createElement('canvas');
  tempCanvas.width = canvasWidth;
  tempCanvas.height = canvasHeight;
  const tempCtx = tempCanvas.getContext('2d')!;

  let previousFrameData: ImageData | null = null;

  const getColorTable = (hasLocal: boolean, localSize: number, localOffset: number): Uint8Array => {
    if (hasLocal && localSize > 0) {
      return new Uint8Array(arrayBuffer, localOffset, localSize * 3);
    }
    return globalColorTable || new Uint8Array();
  };

  while (offset < view.byteLength) {
    if (frames.length >= maxFrames) break;

    const blockType = view.getUint8(offset);
    offset++;

    if (blockType === TRAILER) break;

    if (blockType === EXTENSION_INTRODUCER) {
      const extensionLabel = view.getUint8(offset);
      offset++;

      switch (extensionLabel) {
        case GRAPHIC_CONTROL_LABEL: {
          const blockSize = view.getUint8(offset);
          offset++;
          if (blockSize === 4) {
            const gcePacked = view.getUint8(offset);
            disposalMethod = (gcePacked >> 2) & 0x07;
            const userInputFlag = (gcePacked & 0x02) !== 0;
            transparencyFlag = (gcePacked & 0x01) !== 0;
            offset++;

            delayTime = view.getUint16(offset, true) / 100;
            if (delayTime === 0) delayTime = 0.1;
            offset += 2;

            transparencyIndex = view.getUint8(offset);
            offset++;

            const blockTerm = view.getUint8(offset);
            if (blockTerm === BLOCK_TERMINATOR) offset++;
          } else {
            offset += blockSize + 1;
          }
          break;
        }
        case APPLICATION_EXTENSION_LABEL:
        case COMMENT_LABEL:
        case PLAIN_TEXT_LABEL: {
          const { nextOffset } = readSubBlocks(view, offset);
          offset = nextOffset;
          break;
        }
        default: {
          const { nextOffset } = readSubBlocks(view, offset);
          offset = nextOffset;
          break;
        }
      }
    } else if (blockType === IMAGE_SEPARATOR) {
      const imageLeft = view.getUint16(offset, true);
      offset += 2;
      const imageTop = view.getUint16(offset, true);
      offset += 2;
      const imageWidth = view.getUint16(offset, true);
      offset += 2;
      const imageHeight = view.getUint16(offset, true);
      offset += 2;

      const imagePacked = view.getUint8(offset);
      offset++;
      const localColorTableFlag = (imagePacked & 0x80) !== 0;
      const interlaceFlag = (imagePacked & 0x40) !== 0;
      const imageSortFlag = (imagePacked & 0x20) !== 0;
      const localColorTableSize = 2 << (imagePacked & 0x07);

      let colorTableOffset = offset;
      if (localColorTableFlag) {
        offset += localColorTableSize * 3;
      }

      const colorTable = getColorTable(
        localColorTableFlag,
        localColorTableSize,
        colorTableOffset
      );

      const lzwMinCodeSize = view.getUint8(offset);
      offset++;

      const { data: imageData, nextOffset } = readSubBlocks(view, offset);
      offset = nextOffset;

      let pixelIndices: Uint8ClampedArray;
      try {
        pixelIndices = lzwDecoder.decode(lzwMinCodeSize, imageData);
      } catch {
        pixelIndices = new Uint8ClampedArray(imageWidth * imageHeight);
      }

      const frameCanvas = document.createElement('canvas');
      frameCanvas.width = canvasWidth;
      frameCanvas.height = canvasHeight;
      const frameCtx = frameCanvas.getContext('2d')!;

      applyDisposalMethod(
        frameCtx,
        previousFrameData,
        disposalMethod,
        { x: imageLeft, y: imageTop, width: imageWidth, height: imageHeight },
        canvasWidth,
        canvasHeight
      );

      const rawImageData = frameCtx.createImageData(imageWidth, imageHeight);
      const pixels = rawImageData.data;

      for (let i = 0; i < pixelIndices.length && i < imageWidth * imageHeight; i++) {
        const idx = pixelIndices[i];
        const pi = i * 4;
        const isTransparent = transparencyFlag && idx === transparencyIndex;

        if (isTransparent) {
          pixels[pi] = 0;
          pixels[pi + 1] = 0;
          pixels[pi + 2] = 0;
          pixels[pi + 3] = 0;
        } else {
          const colorTableIdx = idx * 3;
          if (colorTableIdx < colorTable.length) {
            pixels[pi] = colorTable[colorTableIdx];
            pixels[pi + 1] = colorTable[colorTableIdx + 1];
            pixels[pi + 2] = colorTable[colorTableIdx + 2];
            pixels[pi + 3] = 255;
          } else {
            pixels[pi] = 0;
            pixels[pi + 1] = 0;
            pixels[pi + 2] = 0;
            pixels[pi + 3] = 255;
          }
        }
      }

      const tempFrameCanvas = document.createElement('canvas');
      tempFrameCanvas.width = imageWidth;
      tempFrameCanvas.height = imageHeight;
      tempFrameCanvas.getContext('2d')!.putImageData(rawImageData, 0, 0);
      frameCtx.drawImage(tempFrameCanvas, imageLeft, imageTop);

      const fullImageData = frameCtx.getImageData(0, 0, canvasWidth, canvasHeight);
      previousFrameData = fullImageData;

      const frameDataUrl = frameCanvas.toDataURL('image/png');

      frames.push({
        index: frames.length,
        delay: delayTime,
        imageData: fullImageData,
        dataUrl: frameDataUrl,
      });

      disposalMethod = 0;
    } else {
      break;
    }
  }

  const avgDelay = frames.reduce((sum, f) => sum + f.delay, 0) / Math.max(1, frames.length);
  const originalFps = Math.round(1 / Math.max(0.01, avgDelay));

  const reader = new FileReader();
  const dataUrl = await new Promise<string>((resolve, reject) => {
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = () => reject(new Error('文件读取失败'));
    reader.readAsDataURL(file);
  });

  return {
    frames,
    width: canvasWidth,
    height: canvasHeight,
    frameCount: frames.length,
    originalFps: Math.min(60, Math.max(1, originalFps)),
    file,
    dataUrl,
  };
};

export const imageDataToDataUrl = (imageData: ImageData): string => {
  const canvas = document.createElement('canvas');
  canvas.width = imageData.width;
  canvas.height = imageData.height;
  canvas.getContext('2d')!.putImageData(imageData, 0, 0);
  return canvas.toDataURL('image/png');
};
