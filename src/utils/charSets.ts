import type { CharSet, CharsetType } from '@/types';

export const CHAR_SETS: CharSet[] = [
  {
    name: '经典',
    type: 'classic',
    chars: '@%#*+=-:.',
    description: '复杂程度中等，适合大多数图片',
  },
  {
    name: '密集',
    type: 'dense',
    chars: '$@B%8&WM#*oahkbdpqwmZO0QLCJUYXzcvunxrjft/\\|()1{}[]?-_+~<>i!lI;:,"^`\'.',
    description: '细节丰富，10级灰度表现',
  },
  {
    name: '稀疏',
    type: 'sparse',
    chars: '▓▒░ ',
    description: '简约风格，仅3级灰度',
  },
  {
    name: '纯文字',
    type: 'text',
    chars: 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789',
    description: '仅使用字母和数字',
  },
  {
    name: '自定义',
    type: 'custom',
    chars: '',
    description: '用户自定义字符序列',
  },
];

export const getCharsetByType = (type: CharsetType, customChars: string = ''): string => {
  if (type === 'custom') {
    return customChars || '@%#*+=-:.';
  }
  const charset = CHAR_SETS.find((c) => c.type === type);
  return charset ? charset.chars : '@%#*+=-:.';
};
