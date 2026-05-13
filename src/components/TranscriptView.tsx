import React from 'react';
import { Copy, Check } from 'lucide-react';
import type { Recording } from '../types';

interface TranscriptViewProps {
  recording: Recording;
  onTranscribe: () => void;
  isTranscribing: boolean;
}

export const TranscriptView: React.FC<TranscriptViewProps> = ({
  recording,
  onTranscribe,
  isTranscribing
}) => {
  const [copied, setCopied] = React.useState(false);

  const handleCopy = async () => {
    if (recording.transcript) {
      await navigator.clipboard.writeText(recording.transcript);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  if (!recording.transcript && !isTranscribing) {
    return (
      <div className="bg-[#16213e] rounded-xl p-6 border border-[#0f3460]">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-xl font-bold text-white">转写内容</h3>
          <button
            onClick={onTranscribe}
            className="px-6 py-2 bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white font-medium rounded-lg transition-all duration-300 shadow-lg shadow-blue-500/30 hover:scale-105"
          >
            开始转写
          </button>
        </div>
        <p className="text-gray-400 text-center py-8">
          点击「开始转写」将录音转换为文字
        </p>
      </div>
    );
  }

  if (isTranscribing) {
    return (
      <div className="bg-[#16213e] rounded-xl p-6 border border-[#0f3460]">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-xl font-bold text-white">转写内容</h3>
        </div>
        <div className="flex items-center justify-center py-8">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full animate-spin" />
            <span className="text-blue-400 font-medium">正在转写，请稍候...</span>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-[#16213e] rounded-xl p-6 border border-[#0f3460]">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-xl font-bold text-white">转写内容</h3>
        <button
          onClick={handleCopy}
          className="flex items-center gap-2 px-4 py-2 bg-[#0f3460] hover:bg-[#1a4a7a] text-gray-300 hover:text-white rounded-lg transition-all duration-300"
        >
          {copied ? (
            <>
              <Check className="w-4 h-4 text-green-400" />
              <span className="text-green-400">已复制</span>
            </>
          ) : (
            <>
              <Copy className="w-4 h-4" />
              <span>复制</span>
            </>
          )}
        </button>
      </div>
      <div className="bg-[#1a1a2e] rounded-lg p-4 max-h-96 overflow-y-auto">
        <p className="text-gray-300 leading-relaxed whitespace-pre-wrap">
          {recording.transcript}
        </p>
      </div>
    </div>
  );
};
