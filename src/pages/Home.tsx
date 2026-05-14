import React from 'react';
import { History, Settings, Mic, ArrowLeft, Download } from 'lucide-react';
import { AudioRecorder } from '../components/AudioRecorder';
import { TranscriptView } from '../components/TranscriptView';
import { SummaryView } from '../components/SummaryView';
import { HistoryList } from '../components/HistoryList';
import { ApiSettings } from '../components/ApiSettings';
import { useAppStore } from '../stores/appStore';
import type { Recording } from '../types';

type TabType = 'record' | 'history' | 'settings';

export const Home: React.FC = () => {
  const recordings = useAppStore(state => state.recordings);
  const initializeApp = useAppStore(state => state.initializeApp);
  const setCurrentRecording = useAppStore(state => state.setCurrentRecording);
  const deleteRecording = useAppStore(state => state.deleteRecording);
  const exportRecording = useAppStore(state => state.exportRecording);
  const transcribeAudio = useAppStore(state => state.transcribeAudio);
  const generateSummary = useAppStore(state => state.generateSummary);
  const currentRecording = useAppStore(state => state.currentRecording);
  const isTranscribing = useAppStore(state => state.isTranscribing);
  const isSummarizing = useAppStore(state => state.isSummarizing);

  const [activeTab, setActiveTab] = React.useState<TabType>('record');

  React.useEffect(() => {
    initializeApp();
  }, []);

  const handleSelectRecording = (recording: Recording) => {
    setCurrentRecording(recording);
  };

  const handleBack = () => {
    setCurrentRecording(null);
  };

  const showResults = currentRecording && (currentRecording.transcript || currentRecording.summary || isTranscribing || isSummarizing);

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#0a0a1a] via-[#1a1a2e] to-[#0f1a3a]">
      <header className="bg-[#0d1525]/80 backdrop-blur-lg border-b border-[#1a3a5f] sticky top-0 z-50">
        <div className="max-w-4xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-red-500 to-pink-500 flex items-center justify-center shadow-lg shadow-red-500/30">
                <Mic className="w-5 h-5 text-white" />
              </div>
              <h1 className="text-2xl font-bold bg-gradient-to-r from-white to-gray-300 bg-clip-text text-transparent">
                智能会议纪要助手
              </h1>
            </div>
          </div>

          <nav className="flex items-center gap-2 mt-4">
            {[
              { id: 'record' as TabType, label: '录音', icon: Mic },
              { id: 'history' as TabType, label: '历史记录', icon: History },
              { id: 'settings' as TabType, label: '设置', icon: Settings }
            ].map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                onClick={() => {
                  setActiveTab(id);
                  if (id !== 'record') {
                    setCurrentRecording(null);
                  }
                }}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg font-medium transition-all duration-300 ${
                  activeTab === id
                    ? 'bg-[#1e3a5f] text-white shadow-lg shadow-blue-500/20'
                    : 'text-gray-400 hover:text-white hover:bg-[#1a2a4a]'
                }`}
              >
                <Icon className="w-4 h-4" />
                {label}
                {id === 'history' && recordings.length > 0 && (
                  <span className="px-2 py-0.5 bg-blue-500/30 text-blue-400 text-xs rounded-full">
                    {recordings.length}
                  </span>
                )}
              </button>
            ))}
          </nav>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-6 py-8">
        {activeTab === 'record' && !showResults && (
          <div className="space-y-8">
            <div className="text-center mb-12">
              <h2 className="text-3xl font-bold text-white mb-2">开始录音</h2>
              <p className="text-gray-400">点击按钮开始录制会议内容，录制完成后自动转写并生成会议纪要</p>
            </div>

            <AudioRecorder />
          </div>
        )}

        {activeTab === 'record' && showResults && currentRecording && (
          <div className="space-y-6">
            <div className="flex items-center gap-4 mb-6">
              <button
                onClick={handleBack}
                className="flex items-center gap-2 px-4 py-2 bg-[#1e3a5f] hover:bg-[#2a4a6f] text-white rounded-lg transition-all duration-300"
              >
                <ArrowLeft className="w-4 h-4" />
                返回录音
              </button>
              <h2 className="text-2xl font-bold text-white">{currentRecording.title}</h2>
            </div>

            <TranscriptView
              recording={currentRecording}
              onTranscribe={() => transcribeAudio(currentRecording.id)}
              isTranscribing={isTranscribing}
            />

            <SummaryView
              recording={currentRecording}
              onGenerateSummary={() => generateSummary(currentRecording.id)}
              isSummarizing={isSummarizing}
            />

            {currentRecording.status === 'done' && (
              <div className="flex justify-end gap-4">
                <button
                  onClick={() => exportRecording(currentRecording.id, 'md')}
                  className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 text-white font-medium rounded-lg transition-all duration-300 shadow-lg shadow-purple-500/30 hover:scale-105"
                >
                  <Download className="w-5 h-5" />
                  导出 Markdown
                </button>
                <button
                  onClick={() => exportRecording(currentRecording.id, 'txt')}
                  className="flex items-center gap-2 px-6 py-3 bg-[#1e3a5f] hover:bg-[#2a4a6f] text-white font-medium rounded-lg transition-all duration-300"
                >
                  <Download className="w-5 h-5" />
                  导出 TXT
                </button>
              </div>
            )}
          </div>
        )}

        {activeTab === 'history' && (
          <div className="space-y-6">
            <div className="text-center mb-8">
              <h2 className="text-3xl font-bold text-white mb-2">历史记录</h2>
              <p className="text-gray-400">查看和管理所有录音记录</p>
            </div>

            <HistoryList
              recordings={recordings}
              onSelect={handleSelectRecording}
              onDelete={deleteRecording}
              onExport={exportRecording}
            />
          </div>
        )}

        {activeTab === 'settings' && (
          <div className="space-y-6">
            <div className="text-center mb-8">
              <h2 className="text-3xl font-bold text-white mb-2">设置</h2>
              <p className="text-gray-400">配置 API 密钥和其他选项</p>
            </div>

            <ApiSettings />

            <div className="bg-[#16213e] rounded-xl p-6 border border-[#0f3460]">
              <h3 className="text-lg font-bold text-white mb-4">使用说明</h3>
              <div className="space-y-4 text-gray-300">
                <div className="flex gap-4">
                  <div className="w-8 h-8 rounded-full bg-blue-500/20 text-blue-400 flex items-center justify-center font-bold flex-shrink-0">
                    1
                  </div>
                  <div>
                    <h4 className="font-medium text-white mb-1">配置 API 密钥</h4>
                    <p className="text-sm text-gray-400">
                      在「设置」中填写您的字节火山引擎 API 密钥（Access Key、Secret Key、App ID）
                    </p>
                  </div>
                </div>

                <div className="flex gap-4">
                  <div className="w-8 h-8 rounded-full bg-blue-500/20 text-blue-400 flex items-center justify-center font-bold flex-shrink-0">
                    2
                  </div>
                  <div>
                    <h4 className="font-medium text-white mb-1">选择录音源</h4>
                    <p className="text-sm text-gray-400">
                      在设置中选择「系统音频」或「麦克风」，系统音频可录制腾讯会议、Teams等声音
                    </p>
                  </div>
                </div>

                <div className="flex gap-4">
                  <div className="w-8 h-8 rounded-full bg-blue-500/20 text-blue-400 flex items-center justify-center font-bold flex-shrink-0">
                    3
                  </div>
                  <div>
                    <h4 className="font-medium text-white mb-1">开始录音</h4>
                    <p className="text-sm text-gray-400">
                      点击主界面的大型录音按钮开始录制，可以随时暂停和继续
                    </p>
                  </div>
                </div>

                <div className="flex gap-4">
                  <div className="w-8 h-8 rounded-full bg-blue-500/20 text-blue-400 flex items-center justify-center font-bold flex-shrink-0">
                    4
                  </div>
                  <div>
                    <h4 className="font-medium text-white mb-1">转写与摘要</h4>
                    <p className="text-sm text-gray-400">
                      录音完成后，点击「开始转写」将音频转换为文字，再点击「AI 生成纪要」获取结构化摘要
                    </p>
                  </div>
                </div>

                <div className="flex gap-4">
                  <div className="w-8 h-8 rounded-full bg-blue-500/20 text-blue-400 flex items-center justify-center font-bold flex-shrink-0">
                    5
                  </div>
                  <div>
                    <h4 className="font-medium text-white mb-1">导出与分享</h4>
                    <p className="text-sm text-gray-400">
                      在历史记录中可以导出为 Markdown 或 TXT 格式，方便分享和存档
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
};
