# 智能会议纪要助手 - 技术架构文档

## 1. 架构设计

### 1.1 系统分层架构

```mermaid
graph TB
    subgraph 前端层
        UI[UI组件层]
        State[状态管理层]
    end

    subgraph 服务层
        Audio[音频服务]
        Transcribe[转写服务]
        Summary[摘要服务]
    end

    subgraph 数据层
        Local[本地存储]
        Indexed[IndexedDB]
    end

    subgraph 外部API
        Whisper[Whisper API]
        GPT[OpenAI GPT]
    end

    UI --> State
    Audio --> State
    Transcribe --> State
    Summary --> State
    State --> Local
    State --> Indexed
    Transcribe --> Whisper
    Summary --> GPT
```

### 1.2 技术选型

| 技术类别 | 选型 | 说明 |
|----------|------|------|
| **前端框架** | React 18 + TypeScript | 类型安全，生态成熟 |
| **构建工具** | Vite | 快速热更新，开发体验好 |
| **样式方案** | Tailwind CSS | 原子化CSS，高效开发 |
| **状态管理** | Zustand | 轻量级，TypeScript友好 |
| **路由管理** | React Router DOM v6 | SPA路由支持 |
| **音频处理** | Web Audio API | 实时音频波形绘制 |
| **录音实现** | MediaRecorder API | 跨平台录音能力 |
| **数据存储** | IndexedDB (Dexie.js) | 大文件本地存储 |
| **语音转写** | Whisper API | OpenAI高精度转写 |
| **AI摘要** | OpenAI GPT-4 | 智能内容分析 |

## 2. 项目结构

```
src/
├── components/          # UI组件
│   ├── AudioRecorder/   # 录音组件
│   ├── Waveform/        # 波形可视化
│   ├── TranscriptView/ # 转写结果展示
│   ├── SummaryView/     # 摘要展示
│   └── HistoryList/     # 历史记录列表
├── hooks/               # 自定义Hooks
│   ├── useRecorder.ts   # 录音逻辑
│   ├── useTranscribe.ts # 转写逻辑
│   └── useSummary.ts    # 摘要生成
├── services/            # 业务服务
│   ├── audioService.ts  # 音频处理
│   ├── apiService.ts    # API调用
│   └── storageService.ts# 存储服务
├── stores/              # Zustand状态
│   └── appStore.ts      # 全局状态管理
├── types/               # TypeScript类型
│   └── index.ts         # 类型定义
├── pages/               # 页面组件
│   ├── Home.tsx         # 主页面
│   └── History.tsx      # 历史记录页
├── utils/               # 工具函数
│   └── formatters.ts    # 格式化工具
└── App.tsx              # 应用入口
```

## 3. 路由定义

| 路由路径 | 页面名称 | 功能描述 |
|----------|----------|----------|
| `/` | 首页 | 录音控制台，实时录音和波形 |
| `/result/:id` | 结果页 | 展示转写和摘要结果 |
| `/history` | 历史页 | 历史录音列表管理 |

## 4. 数据模型

### 4.1 录音记录

```typescript
interface Recording {
  id: string;              // 唯一标识
  title: string;           // 录音标题
  duration: number;        // 时长（秒）
  audioBlob: Blob;         // 音频数据
  audioUrl: string;        // 音频URL
  status: 'pending' | 'transcribing' | 'done' | 'error';
  transcript?: string;     // 转写文本
  summary?: string;        // AI摘要
  createdAt: number;       // 创建时间戳
  updatedAt: number;       // 更新时间戳
}
```

### 4.2 应用状态

```typescript
interface AppState {
  // 录音状态
  isRecording: boolean;
  isPaused: boolean;
  recordingTime: number;
  audioLevel: number;

  // 当前录音
  currentRecording: Recording | null;

  // 历史记录
  recordings: Recording[];

  // 操作方法
  startRecording: () => Promise<void>;
  pauseRecording: () => void;
  resumeRecording: () => void;
  stopRecording: () => Promise<void>;

  // 转写和摘要
  transcribeAudio: (id: string) => Promise<void>;
  generateSummary: (id: string) => Promise<void>;

  // 数据管理
  deleteRecording: (id: string) => void;
  exportRecording: (id: string, format: 'txt' | 'md') => void;
}
```

## 5. 核心服务

### 5.1 音频服务 (audioService.ts)

```typescript
// 核心功能
- initializeAudioContext(): 初始化音频上下文
- startCapture(stream: MediaStream): 开始采集音频
- stopCapture(): 停止采集
- getAudioLevel(analyser: AnalyserNode): number: 获取音量电平
- drawWaveform(analyser: AnalyserNode, canvas: HTMLCanvasElement): void: 绘制波形
- exportToWav(blob: Blob): Promise<Blob>: 导出WAV格式
```

### 5.2 API服务 (apiService.ts)

```typescript
// 转写API
transcribe(audioBlob: Blob): Promise<{
  text: string;
  language: string;
  segments: Segment[];
}>;

// 摘要API
generateSummary(text: string): Promise<{
  summary: string;
  keyPoints: string[];
  actionItems: string[];
}>;
```

## 6. 组件规格

### 6.1 AudioRecorder 组件

| 属性 | 类型 | 说明 |
|------|------|------|
| onRecordingComplete | (blob: Blob) => void | 录音完成回调 |
| maxDuration | number | 最大录音时长（秒） |
| autoTranscribe | boolean | 是否自动转写 |

### 6.2 Waveform 组件

| 属性 | 类型 | 说明 |
|------|------|------|
| audioLevel | number | 当前音量电平 (0-1) |
| isRecording | boolean | 是否正在录音 |
| isPaused | boolean | 是否暂停 |

### 6.3 TranscriptView 组件

| 属性 | 类型 | 说明 |
|------|------|------|
| transcript | string | 转写文本 |
| segments | Segment[] | 分段信息 |
| onCopy | () => void | 复制回调 |

## 7. 外部API集成

### 7.1 Whisper API 转写

```
POST https://api.openai.com/v1/audio/transcriptions
Headers: Authorization: Bearer {API_KEY}
FormData: file, model, response_format
```

### 7.2 GPT-4 摘要生成

```
POST https://api.openai.com/v1/chat/completions
Headers: Authorization: Bearer {API_KEY}
Body: {
  model: "gpt-4",
  messages: [{
    role: "user",
    content: "请为以下会议录音转写内容生成摘要..."
  }]
}
```

## 8. 状态管理架构

```typescript
// Zustand Store 结构
const useAppStore = create<AppState>((set, get) => ({
  // 状态
  isRecording: false,
  isPaused: false,
  recordingTime: 0,
  audioLevel: 0,
  currentRecording: null,
  recordings: [],

  // 录音操作
  startRecording: async () => {
    // 1. 获取麦克风权限
    // 2. 创建MediaRecorder
    // 3. 开始采集音频
    // 4. 更新状态
  },

  pauseRecording: () => {
    // 暂停MediaRecorder
  },

  resumeRecording: () => {
    // 恢复MediaRecorder
  },

  stopRecording: async () => {
    // 1. 停止MediaRecorder
    // 2. 收集音频数据
    // 3. 保存到IndexedDB
    // 4. 更新录音列表
  },

  // 转写操作
  transcribeAudio: async (id) => {
    // 1. 获取录音数据
    // 2. 调用Whisper API
    // 3. 保存转写结果
  },

  // 摘要操作
  generateSummary: async (id) => {
    // 1. 获取转写文本
    // 2. 调用GPT API
    // 3. 保存摘要结果
  },

  // 数据管理
  deleteRecording: (id) => {
    // 从IndexedDB删除
    // 更新列表状态
  },

  exportRecording: (id, format) => {
    // 导出为TXT或Markdown
  }
}));
```

## 9. 本地存储策略

### 9.1 IndexedDB 表结构

```typescript
// 使用Dexie.js ORM
class MeetingNotesDB extends Dexie {
  recordings!: Table<Recording>;
}

// 数据库版本1
db.version(1).stores({
  recordings: '++id, title, createdAt, status'
});
```

### 9.2 LocalStorage 用途

- 用户偏好设置（主题、语言）
- API密钥存储（加密后）
- 草稿数据

## 10. 错误处理

| 错误类型 | 处理策略 |
|----------|----------|
| 麦克风权限被拒绝 | 显示权限请求说明，引导用户授权 |
| 网络请求失败 | 重试3次，失败后提示用户检查网络 |
| API配额用尽 | 显示友好提示，提供升级选项 |
| 录音被中断 | 自动保存已录制部分 |
| 存储空间不足 | 提示清理历史记录 |
