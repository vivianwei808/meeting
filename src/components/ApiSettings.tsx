import React from 'react';
import { Key, Eye, EyeOff, Save, CheckCircle, Mic, Speaker } from 'lucide-react';
import { apiService } from '../services/apiService';
import { audioService } from '../services/audioService';

export const ApiSettings: React.FC = () => {
  const [accessKey, setAccessKey] = React.useState('');
  const [secretKey, setSecretKey] = React.useState('');
  const [appId, setAppId] = React.useState('');
  const [showAccessKey, setShowAccessKey] = React.useState(false);
  const [showSecretKey, setShowSecretKey] = React.useState(false);
  const [audioSource, setAudioSource] = React.useState('system');
  const [saved, setSaved] = React.useState(false);

  React.useEffect(() => {
    const keys = apiService.getApiKeys();
    setAccessKey(keys.accessKey);
    setSecretKey(keys.secretKey);
    setAppId(keys.appId);
    setAudioSource(audioService.getAudioSource());
  }, []);

  const handleSave = () => {
    apiService.setApiKeys(accessKey.trim(), secretKey.trim(), appId.trim());
    audioService.setAudioSource(audioSource as 'microphone' | 'system');
    localStorage.setItem('volcano_access_key', accessKey.trim());
    localStorage.setItem('volcano_secret_key', secretKey.trim());
    localStorage.setItem('volcano_app_id', appId.trim());
    localStorage.setItem('audio_source', audioSource);
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  return (
    <div className="bg-[#16213e] rounded-xl p-6 border border-[#0f3460] space-y-6">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-blue-500 to-purple-500 flex items-center justify-center">
          <Key className="w-5 h-5 text-white" />
        </div>
        <div>
          <h3 className="text-lg font-bold text-white">API 密钥设置</h3>
          <p className="text-sm text-gray-400">配置字节火山引擎 API 密钥以启用转写和摘要功能</p>
        </div>
      </div>

      <div className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-300 mb-2">
            Access Key（访问密钥）
          </label>
          <div className="relative">
            <input
              type={showAccessKey ? 'text' : 'password'}
              value={accessKey}
              onChange={(e) => setAccessKey(e.target.value)}
              placeholder="AKLT..."
              className="w-full px-4 py-3 bg-[#1a1a2e] border border-[#0f3460] rounded-lg text-white placeholder-gray-500 focus:border-blue-500 focus:outline-none transition-colors"
            />
            <button
              type="button"
              onClick={() => setShowAccessKey(!showAccessKey)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-white"
            >
              {showAccessKey ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
            </button>
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-300 mb-2">
            Secret Key（秘密密钥）
          </label>
          <div className="relative">
            <input
              type={showSecretKey ? 'text' : 'password'}
              value={secretKey}
              onChange={(e) => setSecretKey(e.target.value)}
              placeholder="..."
              className="w-full px-4 py-3 bg-[#1a1a2e] border border-[#0f3460] rounded-lg text-white placeholder-gray-500 focus:border-blue-500 focus:outline-none transition-colors"
            />
            <button
              type="button"
              onClick={() => setShowSecretKey(!showSecretKey)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-white"
            >
              {showSecretKey ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
            </button>
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-300 mb-2">
            App ID（应用 ID）
          </label>
          <input
            type="text"
            value={appId}
            onChange={(e) => setAppId(e.target.value)}
            placeholder="1234567890"
            className="w-full px-4 py-3 bg-[#1a1a2e] border border-[#0f3460] rounded-lg text-white placeholder-gray-500 focus:border-blue-500 focus:outline-none transition-colors"
          />
        </div>
      </div>

      <div className="border-t border-[#0f3460] pt-6">
        <h4 className="text-base font-semibold text-white mb-4">录音设置</h4>
        <div className="grid grid-cols-2 gap-4">
          <button
            onClick={() => setAudioSource('system')}
            className={`flex flex-col items-center gap-3 p-4 rounded-lg border-2 transition-all duration-300 ${
              audioSource === 'system'
                ? 'border-purple-500 bg-purple-500/10'
                : 'border-[#0f3460] bg-[#1a1a2e] hover:border-[#1a4a7a]'
            }`}
          >
            <Speaker className={`w-6 h-6 ${audioSource === 'system' ? 'text-purple-400' : 'text-gray-400'}`} />
            <span className={`text-sm font-medium ${audioSource === 'system' ? 'text-purple-300' : 'text-gray-300'}`}>
              系统音频
            </span>
            <span className="text-xs text-gray-500 text-center">录制腾讯会议、Teams等系统声音</span>
          </button>

          <button
            onClick={() => setAudioSource('microphone')}
            className={`flex flex-col items-center gap-3 p-4 rounded-lg border-2 transition-all duration-300 ${
              audioSource === 'microphone'
                ? 'border-green-500 bg-green-500/10'
                : 'border-[#0f3460] bg-[#1a1a2e] hover:border-[#1a4a7a]'
            }`}
          >
            <Mic className={`w-6 h-6 ${audioSource === 'microphone' ? 'text-green-400' : 'text-gray-400'}`} />
            <span className={`text-sm font-medium ${audioSource === 'microphone' ? 'text-green-300' : 'text-gray-300'}`}>
              麦克风
            </span>
            <span className="text-xs text-gray-500 text-center">录制外部音频</span>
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
  );
};
