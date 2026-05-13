import React from 'react';
import { Clock, FileText, Sparkles, Trash2, Download, Play } from 'lucide-react';
import { formatDate, formatDuration } from '../utils/formatters';
import type { Recording } from '../types';

interface HistoryListProps {
  recordings: Recording[];
  onSelect: (recording: Recording) => void;
  onDelete: (id: string) => void;
  onExport: (id: string, format: 'txt' | 'md') => void;
}

export const HistoryList: React.FC<HistoryListProps> = ({
  recordings,
  onSelect,
  onDelete,
  onExport
}) => {
  const [expandedId, setExpandedId] = React.useState<string | null>(null);

  if (recordings.length === 0) {
    return (
      <div className="bg-[#16213e] rounded-xl p-8 border border-[#0f3460] text-center">
        <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-[#0f3460] flex items-center justify-center">
          <FileText className="w-8 h-8 text-gray-500" />
        </div>
        <h3 className="text-xl font-bold text-white mb-2">暂无录音记录</h3>
        <p className="text-gray-400">开始录音以创建第一条会议记录</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {recordings.map((recording) => (
        <div
          key={recording.id}
          className="bg-[#16213e] rounded-xl border border-[#0f3460] overflow-hidden hover:border-[#1a4a7a] transition-all duration-300"
        >
          <div
            className="p-4 cursor-pointer"
            onClick={() => setExpandedId(expandedId === recording.id ? null : recording.id)}
          >
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <h4 className="text-lg font-bold text-white mb-2">{recording.title}</h4>
                <div className="flex items-center gap-4 text-sm text-gray-400">
                  <span className="flex items-center gap-1">
                    <Clock className="w-4 h-4" />
                    {formatDate(recording.createdAt)}
                  </span>
                  <span>{formatDuration(recording.duration)}</span>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                  recording.status === 'done'
                    ? 'bg-green-500/20 text-green-400'
                    : recording.status === 'error'
                    ? 'bg-red-500/20 text-red-400'
                    : recording.status === 'transcribing' || recording.status === 'summarizing'
                    ? 'bg-blue-500/20 text-blue-400'
                    : 'bg-gray-500/20 text-gray-400'
                }`}>
                  {recording.status === 'done' && '已完成'}
                  {recording.status === 'error' && '失败'}
                  {recording.status === 'transcribing' && '转写中'}
                  {recording.status === 'summarizing' && '生成中'}
                  {recording.status === 'pending' && '待处理'}
                </span>
              </div>
            </div>

            {recording.transcript && (
              <div className="mt-3 text-sm text-gray-300 line-clamp-2">
                {recording.transcript.substring(0, 150)}
                {recording.transcript.length > 150 && '...'}
              </div>
            )}
          </div>

          {expandedId === recording.id && (
            <div className="px-4 pb-4 border-t border-[#0f3460] pt-4">
              <div className="flex items-center gap-3">
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    onSelect(recording);
                  }}
                  className="flex items-center gap-2 px-4 py-2 bg-blue-500/20 hover:bg-blue-500/30 text-blue-400 rounded-lg transition-all"
                >
                  <FileText className="w-4 h-4" />
                  查看详情
                </button>

                {recording.status === 'done' && (
                  <>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onExport(recording.id, 'md');
                      }}
                      className="flex items-center gap-2 px-4 py-2 bg-purple-500/20 hover:bg-purple-500/30 text-purple-400 rounded-lg transition-all"
                    >
                      <Download className="w-4 h-4" />
                      导出 Markdown
                    </button>

                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onExport(recording.id, 'txt');
                      }}
                      className="flex items-center gap-2 px-4 py-2 bg-gray-500/20 hover:bg-gray-500/30 text-gray-400 rounded-lg transition-all"
                    >
                      <Download className="w-4 h-4" />
                      导出 TXT
                    </button>
                  </>
                )}

                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    if (confirm('确定要删除这条录音吗？')) {
                      onDelete(recording.id);
                    }
                  }}
                  className="flex items-center gap-2 px-4 py-2 bg-red-500/20 hover:bg-red-500/30 text-red-400 rounded-lg transition-all ml-auto"
                >
                  <Trash2 className="w-4 h-4" />
                  删除
                </button>
              </div>
            </div>
          )}
        </div>
      ))}
    </div>
  );
};
