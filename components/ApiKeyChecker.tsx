import React, { useEffect, useState } from 'react';
import { checkApiKey, promptForKeySelection } from '../services/geminiService';
import { Key } from 'lucide-react';

interface ApiKeyCheckerProps {
  onKeyReady: () => void;
}

export const ApiKeyChecker: React.FC<ApiKeyCheckerProps> = ({ onKeyReady }) => {
  const [hasKey, setHasKey] = useState(false);

  const verifyKey = async () => {
    const ready = await checkApiKey();
    setHasKey(ready);
    if (ready) {
      onKeyReady();
    }
  };

  useEffect(() => {
    verifyKey();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleConnect = async () => {
    await promptForKeySelection();
    // Optimistically assume success or re-check immediately
    await verifyKey(); 
  };

  if (hasKey) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#f4f3f0] text-[#1a1a1a]">
      <div className="max-w-md p-8 text-center space-y-8">
        <h1 className="text-5xl font-serif-sc font-black tracking-tighter mb-4">墨隐</h1>
        <p className="text-lg font-light text-gray-600">
          在使用高级生成功能之前，需要连接您的 Google Cloud 项目。
        </p>
        
        <button 
          onClick={handleConnect}
          className="group relative inline-flex items-center justify-center px-8 py-3 overflow-hidden font-bold text-white transition-all duration-300 bg-black hover:bg-gray-800 focus:outline-none"
        >
          <span className="flex items-center gap-2 relative z-10">
            <Key className="w-4 h-4" />
            连接密钥
          </span>
        </button>

        <p className="text-xs text-gray-400 mt-8">
          点击上方按钮选择付费 API 密钥。<br/>
          <a href="https://ai.google.dev/gemini-api/docs/billing" target="_blank" rel="noreferrer" className="underline hover:text-black transition-colors">
            查看计费文档
          </a>
        </p>
      </div>
    </div>
  );
};