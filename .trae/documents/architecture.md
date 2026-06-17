## 1. 架构设计

纯前端单页应用，所有图片处理和ASCII转换均在浏览器端完成，无需后端服务。

```mermaid
flowchart TB
    subgraph "浏览器端"
        A["React 组件层"] --> B["核心转换引擎"]
        A --> C["状态管理 (Hooks)"]
        B --> D["Canvas API"]
        C --> E["LocalStorage 持久化"]
        A --> F["导出工具层"]
    end
```

## 2. 技术描述

- **前端框架**: React@18 + TypeScript
- **构建工具**: Vite@5
- **样式方案**: TailwindCSS@3
- **图片处理**: 原生 Canvas API
- **数据持久化**: LocalStorage
- **端口配置**: 前端 3095

### 核心依赖说明
- `react` + `react-dom`: UI框架
- `typescript`: 类型安全
- `tailwindcss`: 原子化CSS
- `vite`: 构建和开发服务器
- `html2canvas` (可选): 用于PNG导出，或使用原生Canvas API实现

## 3. 目录结构

```
src/
├── components/          # React组件
│   ├── Header.tsx       # 顶部导航
│   ├── ImageUploader.tsx # 图片上传组件
│   ├── ControlPanel.tsx  # 参数控制面板
│   ├── AsciiPreview.tsx  # ASCII预览区
│   ├── ExportPanel.tsx   # 导出操作区
│   └── HistoryPanel.tsx  # 历史记录侧边栏
├── hooks/               # 自定义Hooks
│   ├── useAsciiConverter.ts # ASCII转换逻辑
│   ├── useImageUpload.ts    # 图片上传逻辑
│   └── useHistory.ts        # 历史记录管理
├── utils/               # 工具函数
│   ├── asciiConverter.ts    # 核心转换算法
│   ├── exporter.ts          # 导出功能
│   └── charSets.ts          # 字符集定义
├── types/               # TypeScript类型定义
│   └── index.ts
├── App.tsx              # 主应用组件
├── main.tsx             # 入口文件
└── index.css            # 全局样式
```

## 4. 核心数据类型定义

```typescript
// 转换参数
interface ConvertParams {
  charset: string;           // 字符集
  charsetType: 'classic' | 'dense' | 'sparse' | 'text' | 'custom';
  customCharset: string;     // 自定义字符集
  width: number;             // 输出宽度 (40-200)
  contrast: number;          // 对比度 (0.5-2.0)
  invert: boolean;           // 反转颜色
  colorMode: 'original' | 'grayscale' | 'bw'; // 彩色模式
}

// 转换结果
interface ConvertResult {
  ascii: string;             // ASCII文本
  colors: string[][];        // 每个字符的颜色信息
  stats: {
    chars: number;           // 字符总数
    lines: number;           // 行数
  };
}

// 历史记录
interface HistoryItem {
  id: string;
  timestamp: number;
  imageData: string;         // 原图base64
  params: ConvertParams;
  result: ConvertResult;
  thumbnail: string;         // 缩略图
}

// 字符集定义
interface CharSet {
  name: string;
  type: string;
  chars: string;
  description: string;
}
```

## 5. 核心算法说明

### ASCII转换流程
1. 使用Canvas API将图片绘制到离屏Canvas
2. 获取图片像素数据，按输出宽度计算采样步长
3. 对每个采样点计算灰度值：`gray = 0.299*R + 0.587*G + 0.114*B`
4. 应用对比度调整：`gray = (gray - 128) * contrast + 128`
5. 根据灰度值映射到字符集中的字符
6. 收集颜色信息用于彩色输出
7. 组合成行输出ASCII文本

### 字符映射策略
- 灰度值范围 0-255 映射到字符集索引
- 字符集按"从暗到亮"排序
- 反转颜色时反转映射方向

## 6. 导出功能实现

| 导出格式 | 实现方式 |
|----------|----------|
| TXT文本 | 生成Blob对象，触发下载 |
| PNG图片 | Canvas重新绘制ASCII字符，导出为PNG |
| 剪贴板 | 使用navigator.clipboard.writeText |
| HTML格式 | 生成带样式的HTML文件，保留颜色和格式 |
