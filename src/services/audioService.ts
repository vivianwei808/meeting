import { AudioAnalyzerState } from '../types';

type AudioSourceType = 'microphone' | 'system';

class AudioService {
  private state: AudioAnalyzerState = {
    audioContext: null,
    analyser: null,
    mediaRecorder: null,
    audioChunks: [],
    stream: null
  };

  private audioSource: AudioSourceType = 'system';

  setAudioSource(source: AudioSourceType): void {
    this.audioSource = source;
  }

  getAudioSource(): AudioSourceType {
    return this.audioSource;
  }

  async initialize(): Promise<boolean> {
    try {
      if (this.audioSource === 'microphone') {
        this.state.stream = await navigator.mediaDevices.getUserMedia({
          audio: {
            echoCancellation: true,
            noiseSuppression: true,
            sampleRate: 16000
          }
        });
      } else {
        this.state.stream = await navigator.mediaDevices.getDisplayMedia({
          audio: {
            echoCancellation: true,
            noiseSuppression: true,
            sampleRate: 16000
          },
          video: false
        });
      }

      this.state.audioContext = new AudioContext();
      this.state.analyser = this.state.audioContext.createAnalyser();
      this.state.analyser.fftSize = 256;

      const source = this.state.audioContext.createMediaStreamSource(this.state.stream);
      source.connect(this.state.analyser);

      this.state.mediaRecorder = new MediaRecorder(this.state.stream, {
        mimeType: 'audio/webm;codecs=opus'
      });

      this.state.audioChunks = [];

      this.state.mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          this.state.audioChunks.push(event.data);
        }
      };

      return true;
    } catch (error) {
      console.error('Failed to initialize audio:', error);
      return false;
    }
  }

  startRecording(): void {
    if (this.state.mediaRecorder && this.state.mediaRecorder.state === 'inactive') {
      this.state.mediaRecorder.start(100);
    }
  }

  pauseRecording(): void {
    if (this.state.mediaRecorder && this.state.mediaRecorder.state === 'recording') {
      this.state.mediaRecorder.pause();
    }
  }

  resumeRecording(): void {
    if (this.state.mediaRecorder && this.state.mediaRecorder.state === 'paused') {
      this.state.mediaRecorder.resume();
    }
  }

  stopRecording(): Promise<Blob> {
    return new Promise((resolve) => {
      if (this.state.mediaRecorder) {
        this.state.mediaRecorder.onstop = () => {
          const blob = new Blob(this.state.audioChunks, { type: 'audio/webm' });
          this.cleanup();
          resolve(blob);
        };
        this.state.mediaRecorder.stop();
      } else {
        resolve(new Blob([], { type: 'audio/webm' }));
      }
    });
  }

  getAudioLevel(): number {
    if (!this.state.analyser) return 0;

    const dataArray = new Uint8Array(this.state.analyser.frequencyBinCount);
    this.state.analyser.getByteFrequencyData(dataArray);

    const average = dataArray.reduce((a, b) => a + b) / dataArray.length;
    return average / 255;
  }

  getAnalyser(): AnalyserNode | null {
    return this.state.analyser;
  }

  getRecorderState(): string {
    return this.state.mediaRecorder?.state || 'inactive';
  }

  cleanup(): void {
    if (this.state.stream) {
      this.state.stream.getTracks().forEach(track => track.stop());
    }
    if (this.state.audioContext) {
      this.state.audioContext.close();
    }
    this.state = {
      audioContext: null,
      analyser: null,
      mediaRecorder: null,
      audioChunks: [],
      stream: null
    };
  }
}

export const audioService = new AudioService();
