import React from 'react';
import { Mic, Pause, Square, Play } from 'lucide-react';
import { Waveform } from './Waveform';
import { formatTime } from '../utils/formatters';
import { useAppStore } from '../stores/appStore';
import { audioService } from '../services/audioService';

export const AudioRecorder: React.FC = () => {
  const { isRecording, isPaused, recordingTime, audioLevel, startRecording, pauseRecording, resumeRecording, stopRecording } = useAppStore();

  React.useEffect(() => {
    let animationFrame: number;

    const updateAudioLevel = () => {
      if (isRecording && !isPaused) {
        const level = audioService.getAudioLevel();
        useAppStore.setState({ audioLevel: level });
      }
      animationFrame = requestAnimationFrame(updateAudioLevel);
    };

    if (isRecording) {
      updateAudioLevel();
    }

    return () => {
      if (animationFrame) {
        cancelAnimationFrame(animationFrame);
      }
    };
  }, [isRecording, isPaused]);

  const handleStart = async () => {
    try {
      await startRecording();
    } catch (error) {
      alert('无法启动录音，请确保已授予麦克风权限');
    }
  };

  const handlePauseResume = () => {
    if (isPaused) {
      resumeRecording();
    } else {
      pauseRecording();
    }
  };

  const handleStop = async () => {
    await stopRecording();
  };

  return (
    <div className="flex flex-col items-center gap-8">
      <Waveform audioLevel={audioLevel} isRecording={isRecording} isPaused={isPaused} />

      <div className="flex flex-col items-center gap-4">
        <div className={`font-mono text-5xl font-bold tracking-wider transition-colors duration-300 ${
          isRecording && !isPaused ? 'text-red-400' : isPaused ? 'text-yellow-400' : 'text-white'
        }`}>
          {formatTime(recordingTime)}
        </div>

        <div className={`text-sm font-medium px-4 py-2 rounded-full transition-all duration-300 ${
          isRecording && !isPaused
            ? 'bg-red-500/20 text-red-400 animate-pulse'
            : isPaused
            ? 'bg-yellow-500/20 text-yellow-400'
            : 'bg-gray-500/20 text-gray-400'
        }`}>
          {isRecording && !isPaused ? '正在录音...' : isPaused ? '已暂停' : '准备就绪'}
        </div>
      </div>

      <div className="flex items-center gap-6">
        {!isRecording ? (
          <button
            onClick={handleStart}
            className="group relative w-20 h-20 rounded-full bg-gradient-to-br from-red-500 to-red-600 hover:from-red-600 hover:to-red-700 shadow-lg shadow-red-500/30 transition-all duration-300 hover:scale-105 flex items-center justify-center"
          >
            <Mic className="w-8 h-8 text-white group-hover:scale-110 transition-transform" />
            <div className="absolute inset-0 rounded-full bg-red-500/30 animate-ping" />
          </button>
        ) : (
          <div className="flex items-center gap-4">
            <button
              onClick={handlePauseResume}
              className="w-14 h-14 rounded-full bg-gradient-to-br from-yellow-500 to-orange-500 hover:from-yellow-600 hover:to-orange-600 shadow-lg shadow-yellow-500/30 transition-all duration-300 hover:scale-105 flex items-center justify-center"
            >
              {isPaused ? (
                <Play className="w-6 h-6 text-white" />
              ) : (
                <Pause className="w-6 h-6 text-white" />
              )}
            </button>

            <button
              onClick={handleStop}
              className="w-20 h-20 rounded-full bg-gradient-to-br from-gray-600 to-gray-700 hover:from-gray-700 hover:to-gray-800 shadow-lg shadow-gray-500/30 transition-all duration-300 hover:scale-105 flex items-center justify-center"
            >
              <Square className="w-8 h-8 text-white" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
