import { create } from 'zustand';
import type { AppState, Recording } from '../types';
import { audioService } from '../services/audioService';
import { apiService } from '../services/apiService';
import { storageService } from '../services/storageService';
import { generateId, generateTitle } from '../utils/formatters';

export const useAppStore = create<AppState>((set, get) => ({
  isRecording: false,
  isPaused: false,
  recordingTime: 0,
  audioLevel: 0,
  currentRecording: null,
  recordings: [],
  isTranscribing: false,
  isSummarizing: false,

  initializeApp: async () => {
    const accessKey = localStorage.getItem('volcano_access_key') || '';
    const secretKey = localStorage.getItem('volcano_secret_key') || '';
    const appId = localStorage.getItem('volcano_app_id') || '';
    const audioSource = localStorage.getItem('audio_source') || 'system';

    apiService.setApiKeys(accessKey, secretKey, appId);
    audioService.setAudioSource(audioSource as 'microphone' | 'system');

    await get().loadRecordings();
  },

  startRecording: async () => {
    const success = await audioService.initialize();
    if (!success) {
      throw new Error('无法访问音频源，请检查权限设置');
    }

    audioService.startRecording();

    const newRecording: Recording = {
      id: generateId(),
      title: generateTitle(),
      duration: 0,
      audioBlob: null,
      audioUrl: '',
      status: 'pending',
      createdAt: Date.now(),
      updatedAt: Date.now()
    };

    set({
      isRecording: true,
      isPaused: false,
      recordingTime: 0,
      currentRecording: newRecording
    });

    const startTime = Date.now();
    const interval = setInterval(() => {
      const state = get();
      if (state.isRecording && !state.isPaused) {
        set({ recordingTime: (Date.now() - startTime) / 1000 });
      }
    }, 100);

    (window as any).__recordingInterval = interval;
  },

  pauseRecording: () => {
    audioService.pauseRecording();
    set({ isPaused: true });
  },

  resumeRecording: () => {
    audioService.resumeRecording();
    set({ isPaused: false });
  },

  stopRecording: async () => {
    const blob = await audioService.stopRecording();

    if ((window as any).__recordingInterval) {
      clearInterval((window as any).__recordingInterval);
    }

    const { currentRecording, recordingTime } = get();

    if (currentRecording) {
      const audioUrl = URL.createObjectURL(blob);
      const updatedRecording: Recording = {
        ...currentRecording,
        duration: recordingTime,
        audioBlob: blob,
        audioUrl,
        status: 'pending'
      };

      await storageService.saveRecording(updatedRecording);

      set({
        isRecording: false,
        isPaused: false,
        recordingTime: 0,
        currentRecording: updatedRecording,
        recordings: [updatedRecording, ...get().recordings]
      });
    }
  },

  transcribeAudio: async (id: string) => {
    const recording = get().recordings.find(r => r.id === id) || get().currentRecording;
    if (!recording || !recording.audioBlob) {
      throw new Error('录音不存在');
    }

    set({ isTranscribing: true });

    try {
      await storageService.updateRecording(id, { status: 'transcribing' });

      const result = await apiService.transcribeAudio(recording.audioBlob);

      await storageService.updateRecording(id, {
        transcript: result.text,
        status: 'pending'
      });

      const updatedRecordings = get().recordings.map(r =>
        r.id === id ? { ...r, transcript: result.text, status: 'pending' as const } : r
      );

      const currentRecording = get().currentRecording;
      if (currentRecording?.id === id) {
        set({ currentRecording: { ...currentRecording, transcript: result.text } });
      }

      set({ recordings: updatedRecordings, isTranscribing: false });
    } catch (error) {
      await storageService.updateRecording(id, { status: 'error' });
      set({ isTranscribing: false });
      throw error;
    }
  },

  generateSummary: async (id: string) => {
    const recording = get().recordings.find(r => r.id === id) || get().currentRecording;
    if (!recording || !recording.transcript) {
      throw new Error('请先完成转写');
    }

    set({ isSummarizing: true });

    try {
      await storageService.updateRecording(id, { status: 'summarizing' });

      const result = await apiService.generateSummary(recording.transcript);

      await storageService.updateRecording(id, {
        summary: result.summary,
        status: 'done'
      });

      const updatedRecordings = get().recordings.map(r =>
        r.id === id ? { ...r, summary: result.summary, status: 'done' as const } : r
      );

      const currentRecording = get().currentRecording;
      if (currentRecording?.id === id) {
        set({ currentRecording: { ...currentRecording, summary: result.summary, status: 'done' as const } });
      }

      set({ recordings: updatedRecordings, isSummarizing: false });
    } catch (error) {
      await storageService.updateRecording(id, { status: 'error' });
      set({ isSummarizing: false });
      throw error;
    }
  },

  deleteRecording: (id: string) => {
    storageService.deleteRecording(id);
    const updatedRecordings = get().recordings.filter(r => r.id !== id);
    set({ recordings: updatedRecordings });

    const currentRecording = get().currentRecording;
    if (currentRecording?.id === id) {
      set({ currentRecording: null });
    }
  },

  exportRecording: (id: string, format: 'txt' | 'md') => {
    const recording = get().recordings.find(r => r.id === id);
    if (!recording) return;

    const { exportToTxt, exportToMd, downloadFile } = require('../utils/formatters');

    const content = format === 'md'
      ? exportToMd(recording.transcript || '', recording.summary || '', recording.title, recording.duration)
      : exportToTxt(recording.transcript || '', recording.summary || '', recording.title);

    const filename = `${recording.title}.${format}`;
    downloadFile(content, filename, format === 'md' ? 'text/markdown' : 'text/plain');
  },

  loadRecordings: async () => {
    const recordings = await storageService.getAllRecordings();
    set({ recordings });
  },

  setCurrentRecording: (recording: Recording | null) => {
    set({ currentRecording: recording });
  },

  updateRecording: (id: string, updates: Partial<Recording>) => {
    const updatedRecordings = get().recordings.map(r =>
      r.id === id ? { ...r, ...updates } : r
    );
    set({ recordings: updatedRecordings });

    const currentRecording = get().currentRecording;
    if (currentRecording?.id === id) {
      set({ currentRecording: { ...currentRecording, ...updates } });
    }
  }
}));
