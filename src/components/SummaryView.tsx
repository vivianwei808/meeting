import React from 'react';
import { Sparkles, Loader2 } from 'lucide-react';
import type { Recording } from '../types';

interface SummaryViewProps {
  recording: Recording;
  onGenerateSummary: () => void;
  isSummarizing: boolean;
}

export const SummaryView: React.FC<SummaryViewProps> = ({
  recording,
  onGenerateSummary,
  isSummarizing
}) => {
  if (!recording.transcript) {
    return (
      <div className="bg-[#16213e] rounded-xl p-6 border border-[#0f3460] opacity-50">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-xl font-bold text-white">会议纪要</h3>
        </div>
        <p className="text-gray-500 text-center py-8">
          请先完成录音转写
        </p>
      </div>
    );
  }

  if (!recording.summary && !isSummarizing) {
    return (
      <div className="bg-[#16213e] rounded-xl p-6 border border-[#0f3460]">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-xl font-bold text-white">会议纪要</h3>
          <button
            onClick={onGenerateSummary}
            className="flex items-center gap-2 px-6 py-2 bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 text-white font-medium rounded-lg transition-all duration-300 shadow-lg shadow-purple-500/30 hover:scale-105"
          >
            <Sparkles className="w-4 h-4" />
            AI 生成纪要
          </button>
        </div>
        <p className="text-gray-400 text-center py-8">
          点击「AI 生成纪要」自动生成结构化会议摘要
        </p>
      </div>
    );
  }

  if (isSummarizing) {
    return (
      <div className="bg-[#16213e] rounded-xl p-6 border border-[#0f3460]">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-xl font-bold text-white">会议纪要</h3>
        </div>
        <div className="flex items-center justify-center py-8">
          <div className="flex items-center gap-3">
            <Loader2 className="w-8 h-8 text-purple-500 animate-spin" />
            <span className="text-purple-400 font-medium">正在生成会议纪要...</span>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-[#16213e] rounded-xl p-6 border border-[#0f3460]">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-xl font-bold text-white">会议纪要</h3>
        <div className="flex items-center gap-2 text-green-400">
          <Sparkles className="w-4 h-4" />
          <span className="text-sm font-medium">AI 生成</span>
        </div>
      </div>
      <div className="bg-[#1a1a2e] rounded-lg p-4 max-h-[600px] overflow-y-auto">
        <div className="prose prose-invert max-w-none">
          <div className="text-gray-300 leading-relaxed whitespace-pre-wrap">
            {recording.summary}
          </div>
        </div>
      </div>
    </div>
  );
};
