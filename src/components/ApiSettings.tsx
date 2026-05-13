import React from 'react';
import { Key, Eye, EyeOff, Save, CheckCircle } from 'lucide-react';
import { apiService } from '../services/apiService';

export const ApiSettings: React.FC = () => {
  const [whisperKey, setWhisperKey] = React.useState('');
  const [gptKey, setGptKey] = React.useState('');
  const [showWhisper, setShowWhisper] = React.useState(false);
  const [showGpt, setShowGpt] = React.useState(false);
  const [saved, setSaved] = React.useState(false);

  React.useEffect(() => {
    const keys = apiService.getApiKeys();
    setWhisperKey(keys.whisper);
    setGptKey(keys.gpt);
  }, []);

  const handleSave = () => {
    apiService.setApiKeys(whisperKey.trim(), gptKey.trim());
    localStorage.setItem('api_whisper_key', whisperKey.trim());
    localStorage.setItem('api_gpt_key', gptKey.trim());
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  return (
    <div className="bg-[#16213e] rounded-xl p-6 border border-[#0f3460]">
      <div className="flex items-center gap-3 mb-6">
        <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-blue-500 to-purple-500 flex items-center justify-center">
          <Key className="w-5 h-5 text-white" />
        </div>
        <div>
          <h3 className="text-lg font-bold text-white">API 密钥设置</h3>
          <p className="text-sm text-gray-400">配置 OpenAI API 密钥以启用转写和摘要功能</p>
        </div>
      </div>

      <div className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-300 mb-2">
            Whisper API 密钥（用于语音转文字）
          </label>
          <div className="relative">
            <input
              type={showWhisper ? 'text' : 'password'}
              value={whisperKey}
              onChange={(e) => setWhisperKey(e.target.value)}
              placeholder="sk-..."
              className="w-full px-4 py-3 bg-[#1a1a2e] border border-[#0f3460] rounded-lg text-white placeholder-gray-500 focus:border-blue-500 focus:outline-none transition-colors"
            />
            <button
              type="button"
              onClick={() => setShowWhisper(!showWhisper)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-white"
            >
              {showWhisper ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
            </button>
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-300 mb-2">
            GPT API 密钥（用于生成会议摘要）
          </label>
          <div className="relative">
            <input
              type={showGpt ? 'text' : 'password'}
              value={gptKey}
              onChange={(e) => setGptKey(e.target.value)}
              placeholder="sk-..."
              className="w-full px-4 py-3 bg-[#1a1a2e] border border-[#0f3460] rounded-lg text-white placeholder-gray-500 focus:border-blue-500 focus:outline-none transition-colors"
            />
            <button
              type="button"
              onClick={() => setShowGpt(!showGpt)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-white"
            >
              {showGpt ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
            </button>
          </div>
        </div>

        <button
          onClick={handleSave}
          className="w-full flex items-center justify-center gap-2 px-6 py-3 bg-gradient-to-r from-blue-500 to-purple-500 hover:from-blue-600 hover:to-purple-600 text-white font-medium rounded-lg transition-all duration-300 shadow-lg shadow-purple-500/30 hover:scale-[1.02]"
        >
          {saved ? (
            <>
              <CheckCircle className="w-5 h-5" />
              已保存
            </>
          ) : (
            <>
              <Save className="w-5 h-5" />
              保存设置
            </>
          )}
        </button>
      </div>
    </div>
  );
};
