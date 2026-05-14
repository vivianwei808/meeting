export interface Recording {
  id: string;
  title: string;
  duration: number;
  audioBlob: Blob | null;
  audioUrl: string;
  status: 'pending' | 'transcribing' | 'summarizing' | 'done' | 'error';
  transcript?: string;
  summary?: string;
  createdAt: number;
  updatedAt: number;
}

export interface TranscriptSegment {
  start: number;
  end: number;
  text: string;
}

export interface TranscriptResult {
  text: string;
  language: string;
  segments: TranscriptSegment[];
}

export interface SummaryResult {
  summary: string;
  keyPoints: string[];
  actionItems: string[];
}

export interface AppState {
  isRecording: boolean;
  isPaused: boolean;
  recordingTime: number;
  audioLevel: number;
  currentRecording: Recording | null;
  recordings: Recording[];
  isTranscribing: boolean;
  isSummarizing: boolean;

  initializeApp: () => Promise<void>;

  startRecording: () => Promise<void>;
  pauseRecording: () => void;
  resumeRecording: () => void;
  stopRecording: () => Promise<void>;

  transcribeAudio: (id: string) => Promise<void>;
  generateSummary: (id: string) => Promise<void>;

  deleteRecording: (id: string) => void;
  exportRecording: (id: string, format: 'txt' | 'md') => void;

  loadRecordings: () => Promise<void>;
  setCurrentRecording: (recording: Recording | null) => void;
  updateRecording: (id: string, updates: Partial<Recording>) => void;
}

export interface AudioAnalyzerState {
  audioContext: AudioContext | null;
  analyser: AnalyserNode | null;
  mediaRecorder: MediaRecorder | null;
  audioChunks: Blob[];
  stream: MediaStream | null;
}
