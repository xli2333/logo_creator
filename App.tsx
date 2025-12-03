import React, { useState, useRef, useEffect } from 'react';
import { v4 as uuidv4 } from 'uuid';
import { LogoVersion } from './types';
import { generateLogoFromScratch, adjustExistingLogo } from './services/geminiService';
import { ApiKeyChecker } from './components/ApiKeyChecker';
import { HistoryBar } from './components/HistoryBar';
import { Loader2, Wand2, RefreshCw, PenTool, Download } from 'lucide-react';

const App: React.FC = () => {
  const [apiKeyReady, setApiKeyReady] = useState(false);
  const [history, setHistory] = useState<LogoVersion[]>([]);
  const [currentIndex, setCurrentIndex] = useState<number>(-1);
  const [prompt, setPrompt] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Focus ref for the input
  const inputRef = useRef<HTMLTextAreaElement>(null);

  const currentVersion = currentIndex >= 0 ? history[currentIndex] : null;

  const handleGeneration = async (mode: 'create' | 'adjust') => {
    if (!prompt.trim()) return;
    setIsGenerating(true);
    setError(null);

    try {
      let base64Data = '';
      
      if (mode === 'create' || !currentVersion) {
        // Full new generation
        base64Data = await generateLogoFromScratch(prompt);
      } else {
        // Adjustment based on current image
        base64Data = await adjustExistingLogo(currentVersion.base64Data, prompt);
      }

      const newVersion: LogoVersion = {
        id: uuidv4(),
        base64Data,
        imageUrl: `data:image/png;base64,${base64Data}`,
        prompt: prompt,
        timestamp: Date.now(),
        mode: mode === 'create' ? 'creation' : 'adjustment'
      };

      setHistory(prev => [...prev, newVersion]);
      setCurrentIndex(prev => prev + 1); // Move to the new latest
      setPrompt(''); // Clear prompt on success? Maybe keep it for tweaks. Let's clear to encourage new thought.

    } catch (err) {
      setError(err instanceof Error ? err.message : "生成失败，请重试");
    } finally {
      setIsGenerating(false);
    }
  };

  const downloadImage = () => {
    if (!currentVersion) return;
    const link = document.createElement('a');
    link.href = currentVersion.imageUrl;
    link.download = `moyin-logo-${currentVersion.id}.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Auto-resize textarea
  useEffect(() => {
    if (inputRef.current) {
      inputRef.current.style.height = 'auto';
      inputRef.current.style.height = inputRef.current.scrollHeight + 'px';
    }
  }, [prompt]);

  if (!apiKeyReady) {
    return <ApiKeyChecker onKeyReady={() => setApiKeyReady(true)} />;
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#f4f3f0] text-[#1a1a1a] selection:bg-black selection:text-white overflow-hidden">
      
      {/* Header */}
      <header className="px-8 py-6 flex justify-between items-center z-10">
        <div className="flex flex-col">
          <h1 className="text-4xl font-serif-sc font-black tracking-tighter">墨隐</h1>
          <span className="text-[10px] uppercase tracking-[0.3em] opacity-50 mt-1">Moyin Logo Architect</span>
        </div>
        {currentVersion && (
           <button 
             onClick={downloadImage}
             className="p-3 hover:bg-black hover:text-white rounded-full transition-all duration-300"
             title="下载当前版本"
           >
             <Download className="w-5 h-5" />
           </button>
        )}
      </header>

      {/* Main Stage */}
      <main className="flex-1 flex flex-col lg:flex-row items-center justify-center relative w-full h-full px-4 lg:px-12 gap-12">
        
        {/* Left: Visualization */}
        <div className="flex-1 w-full max-w-2xl flex items-center justify-center">
          <div className="relative w-full aspect-square max-h-[60vh] flex items-center justify-center">
            {currentVersion ? (
              <div className="relative w-full h-full shadow-2xl bg-white p-4 lg:p-8 transition-all duration-500 ease-out">
                <img 
                  src={currentVersion.imageUrl} 
                  alt="Generated Logo" 
                  className="w-full h-full object-contain"
                />
                <div className="absolute bottom-2 right-2 text-[10px] text-gray-300 font-mono opacity-50">
                  {currentVersion.id.slice(0, 8)}
                </div>
              </div>
            ) : (
              <div className="w-full h-full border border-dashed border-gray-300 flex flex-col items-center justify-center text-gray-400 gap-4">
                <div className="w-16 h-16 rounded-full bg-gray-200 flex items-center justify-center">
                   <Wand2 className="w-6 h-6 opacity-30" />
                </div>
                <p className="font-serif-sc text-lg">静待灵感...</p>
              </div>
            )}
            
            {/* Loading Overlay */}
            {isGenerating && (
               <div className="absolute inset-0 bg-[#f4f3f0]/80 backdrop-blur-sm z-20 flex flex-col items-center justify-center">
                 <Loader2 className="w-12 h-12 animate-spin text-black mb-4" />
                 <span className="font-serif-sc text-xl animate-pulse">正在构筑...</span>
               </div>
            )}
          </div>
        </div>

        {/* Right: Controls */}
        <div className="flex-1 w-full max-w-xl flex flex-col justify-center py-8 lg:py-0">
           
           {/* Prompt Input */}
           <div className="group relative w-full mb-12">
             <textarea
               ref={inputRef}
               value={prompt}
               onChange={(e) => setPrompt(e.target.value)}
               placeholder={currentVersion ? "描述你想如何修改..." : "描述你的品牌精神与视觉意象..."}
               className="w-full bg-transparent text-3xl lg:text-5xl font-serif-sc font-bold border-b-2 border-gray-200 focus:border-black outline-none placeholder:text-gray-300 resize-none overflow-hidden py-4 transition-colors duration-300 leading-tight"
               rows={1}
               disabled={isGenerating}
               onKeyDown={(e) => {
                 if (e.key === 'Enter' && !e.shiftKey) {
                   e.preventDefault();
                   if (!prompt.trim()) return;
                   // Default action on Enter based on context
                   handleGeneration(currentVersion ? 'adjust' : 'create');
                 }
               }}
             />
             <div className="absolute top-0 right-0 -mt-8 opacity-0 group-focus-within:opacity-100 transition-opacity duration-300 text-xs text-gray-400">
               按 Enter 生成
             </div>
           </div>

           {/* Action Buttons */}
           <div className="flex flex-wrap gap-6 items-center">
             
             {/* Primary Create/New Button */}
             <button
               onClick={() => handleGeneration('create')}
               disabled={isGenerating || !prompt.trim()}
               className="flex items-center gap-3 text-lg font-sans font-bold hover:tracking-wide transition-all duration-300 disabled:opacity-30 disabled:hover:tracking-normal"
             >
               <span className="w-12 h-12 border border-black rounded-full flex items-center justify-center bg-black text-white">
                 <Wand2 className="w-5 h-5" />
               </span>
               {currentVersion ? "全新重造" : "开始生成"}
             </button>

             {/* Adjustment Button (Only if version exists) */}
             {currentVersion && (
                <>
                  <div className="w-px h-12 bg-gray-300 mx-2"></div>
                  <button
                    onClick={() => handleGeneration('adjust')}
                    disabled={isGenerating || !prompt.trim()}
                    className="flex items-center gap-3 text-lg font-sans text-gray-600 hover:text-black hover:tracking-wide transition-all duration-300 disabled:opacity-30 disabled:hover:tracking-normal"
                  >
                    <span className="w-12 h-12 border border-gray-300 hover:border-black rounded-full flex items-center justify-center bg-transparent">
                      <PenTool className="w-5 h-5" />
                    </span>
                    微调修正
                  </button>
                </>
             )}
           </div>

           {/* Error Message */}
           {error && (
             <div className="mt-6 text-red-500 font-mono text-sm border-l-2 border-red-500 pl-4 py-2">
               错误: {error}
             </div>
           )}

           {/* Prompt History / Context (Visual only) */}
           {currentVersion && (
             <div className="mt-12 opacity-40 hover:opacity-100 transition-opacity duration-300">
                <p className="text-xs uppercase tracking-widest font-bold mb-2">当前提示词</p>
                <p className="font-serif-sc text-lg leading-relaxed border-l-2 border-black pl-4">
                  {currentVersion.prompt}
                </p>
             </div>
           )}

        </div>
      </main>

      {/* Footer: Timeline */}
      <footer className="w-full bg-[#f4f3f0] z-10">
        <HistoryBar 
          history={history} 
          currentIndex={currentIndex} 
          onSelect={setCurrentIndex} 
        />
      </footer>
    </div>
  );
};

export default App;