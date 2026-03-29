import { useState, useEffect } from 'react';
import { Settings, Copy, CheckCircle, Crosshair, Zap, X, Link, Search, RefreshCw, Scissors, Sparkles, Wand2 } from 'lucide-react';
import { dehydrateWithAI, rewriteWithAI, type APIConfig } from './core/dehydrator';
import { fetchWebpage } from './core/scraper';
import { generateImagePrompts, type PromptOption } from './core/imagination';
import './index.css';

async function sha256(message: string) {
  const msgBuffer = new TextEncoder().encode(message);
  const hashBuffer = await crypto.subtle.digest('SHA-256', msgBuffer);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
}

type ProcessingMode = 'dehydrate' | 'rewrite';

function Gatekeeper({ onSuccess }: { onSuccess: () => void }) {
  const [code, setCode] = useState('');
  const [error, setError] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const inputHash = await sha256(code.trim());
    const validHash = import.meta.env.VITE_GATEKEEPER_HASH;
    
    // If the hash is not set in env, we fallback to a safe lock (or user custom logic)
    if (validHash && inputHash === validHash) {
      onSuccess();
    } else {
      setError(true);
      setTimeout(() => setError(false), 500);
      setCode('');
    }
  };

  return (
    <div className="gatekeeper-overlay">
      <div className={`gatekeeper-box glass-panel ${error ? 'shake-error' : ''}`}>
        <Crosshair size={56} className="gatekeeper-icon" />
        <h2>SYSTEM LOCKED</h2>
        <p className="gatekeeper-subtitle">TextSniper Engine is in private execution mode.</p>
        <form onSubmit={handleSubmit} className="gatekeeper-form">
          <input 
            type="password" 
            placeholder="Enter Override Passcode..." 
            value={code}
            onChange={(e) => setCode(e.target.value)}
            autoFocus
          />
          <button type="submit" className="unlock-btn">AUTHORIZE</button>
        </form>
      </div>
    </div>
  );
}

function App() {
  const [isAuthorized, setIsAuthorized] = useState(() => {
    return localStorage.getItem('sniper_access') === 'granted';
  });

  const [inputText, setInputText] = useState('');
  const [urlInput, setUrlInput] = useState('');
  const [outputText, setOutputText] = useState('');
  
  const [mode, setMode] = useState<ProcessingMode>('dehydrate');
  const [ratio, setRatio] = useState(50);
  const [copied, setCopied] = useState(false);
  
  const [isProcessing, setIsProcessing] = useState(false);
  const [isFetchingUrl, setIsFetchingUrl] = useState(false);
  const [progress, setProgress] = useState({ current: 0, total: 0 });
  
  const [prompts, setPrompts] = useState<PromptOption[]>([]);
  const [isGeneratingPrompts, setIsGeneratingPrompts] = useState(false);
  const [copiedPromptIndex, setCopiedPromptIndex] = useState<number | null>(null);

  const [showSettings, setShowSettings] = useState(false);
  const [config, setConfig] = useState<APIConfig>({
    apiKey: '',
    baseUrl: 'https://api.deepseek.com/v1',
    model: 'deepseek-chat'
  });

  useEffect(() => {
    const saved = localStorage.getItem('dehydrator_api_config_v2');
    if (saved) {
      setConfig(JSON.parse(saved));
    }
  }, []);

  const saveConfig = (newConfig: APIConfig) => {
    setConfig(newConfig);
    localStorage.setItem('dehydrator_api_config_v2', JSON.stringify(newConfig));
    setShowSettings(false);
  };

  const handleFetchUrl = async () => {
    if (!urlInput.trim()) return;
    setIsFetchingUrl(true);
    try {
      const extractedText = await fetchWebpage(urlInput);
      setInputText(extractedText);
    } catch (err: any) {
      alert("抓取失败: " + err.message);
    } finally {
      setIsFetchingUrl(false);
    }
  };

  const handleProcess = async () => {
    if (!inputText.trim()) return;
    if (!config.apiKey) {
      setShowSettings(true);
      return;
    }
    
    setIsProcessing(true);
    setProgress({ current: 0, total: 1 }); 
    setPrompts([]);
    
    try {
      let processed = '';
      if (mode === 'dehydrate') {
        processed = await dehydrateWithAI(
          inputText, 
          ratio / 100, 
          config, 
          (curr, total) => setProgress({ current: curr, total })
        );
      } else {
        processed = await rewriteWithAI(
          inputText, 
          config, 
          (curr, total) => setProgress({ current: curr, total })
        );
      }
      setOutputText(processed);
    } catch (error: any) {
      alert(`大模型异常 [${mode}]：` + error.message);
    } finally {
      setIsProcessing(false);
    }
  };

  const handleGeneratePrompts = async () => {
    if (!outputText.trim()) return;
    if (!config.apiKey) {
      setShowSettings(true);
      return;
    }

    setIsGeneratingPrompts(true);
    setPrompts([]);

    try {
      const results = await generateImagePrompts(outputText, config);
      setPrompts(results);
    } catch (error: any) {
       alert(error.message);
    } finally {
      setIsGeneratingPrompts(false);
    }
  };

  const handleCopyText = () => {
    navigator.clipboard.writeText(outputText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleCopyPrompt = (text: string, index: number) => {
    navigator.clipboard.writeText(text);
    setCopiedPromptIndex(index);
    setTimeout(() => setCopiedPromptIndex(null), 2000);
  };

  if (!isAuthorized) {
    return <Gatekeeper onSuccess={() => {
      localStorage.setItem('sniper_access', 'granted');
      setIsAuthorized(true);
    }} />;
  }

  return (
    <div className={`app-container ${mode}`}>
      <header className="navbar">
        <div className="logo-container">
          {mode === 'dehydrate' ? <Crosshair className="logo-icon dehydrate-icon" size={28} /> : <RefreshCw className="logo-icon rewrite-icon" size={28} />}
          <h1>TextSniper <span className="highlight">AI V5.1</span></h1>
        </div>
        <p className="subtitle">一键强抓，冷酷降维，全栖图文生成矩阵</p>
        <button className="settings-btn" onClick={() => setShowSettings(true)}>
          <Settings size={20} />
          配置核心
        </button>
      </header>

      <main className="main-content">
        <section className="glass-panel input-panel">
          <div className="panel-header">
            <h2>待处理源文本</h2>
            <span className="char-count">{inputText.length} 字</span>
          </div>
          
          <div className="url-fetch-bar">
            <Link size={18} className="url-icon" />
            <input 
              type="text" 
              placeholder="输入长文链接(例如新闻/长图)自动抓取..." 
              value={urlInput}
              onChange={(e) => setUrlInput(e.target.value)}
              disabled={isFetchingUrl || isProcessing}
              onKeyDown={(e) => e.key === 'Enter' && handleFetchUrl()}
            />
            <button 
              className={`fetch-btn ${isFetchingUrl ? 'fetching' : ''}`} 
              onClick={handleFetchUrl}
              disabled={!urlInput.trim() || isFetchingUrl || isProcessing}
            >
              <Search size={16} className={isFetchingUrl ? 'spin' : ''} />
              {isFetchingUrl ? '穿透中...' : '抓取正文'}
            </button>
          </div>

          <textarea 
            className={`text-area ${isFetchingUrl ? 'fetching-fade' : ''}`} 
            placeholder="也可直接在此处粘贴需要脱水的大段落内容..."
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            disabled={isProcessing || isFetchingUrl}
          />
        </section>

        <section className="controls">
          <div className="slider-wrapper">
            
            <div className="mode-tabs">
              <button 
                className={`mode-tab ${mode === 'dehydrate' ? 'active-dehydrate' : ''}`} 
                onClick={() => setMode('dehydrate')}
                disabled={isProcessing}
              >
                <Scissors size={18}/> 极简脱水
              </button>
              <button 
                className={`mode-tab ${mode === 'rewrite' ? 'active-rewrite' : ''}`} 
                onClick={() => setMode('rewrite')}
                disabled={isProcessing}
              >
                <RefreshCw size={18}/> 归纳重写
              </button>
            </div>

            <div className={`slider-section ${mode === 'rewrite' ? 'disabled-section' : ''}`}>
              <div className="slider-label">
                <span>{mode === 'rewrite' ? '重写模式(字数与原文约等)' : `语义保留率: ${ratio}%`}</span>
              </div>
              <input 
                type="range" 
                min="10" 
                max="100" 
                value={ratio} 
                onChange={(e) => setRatio(Number(e.target.value))}
                className="styled-slider"
                disabled={mode === 'rewrite' || isProcessing || isFetchingUrl}
              />
            </div>
            
            <button 
              className={`process-btn ${isProcessing ? 'processing' : ''}`}
              onClick={handleProcess}
              disabled={!inputText.trim() || isProcessing || isFetchingUrl}
            >
              {isProcessing ? (
                <>
                  <RefreshCw size={20} className="spin" />
                  AI {mode === 'dehydrate' ? '降维' : '重塑'}行进中 ({progress.current}/{progress.total})
                </>
              ) : (
                <>
                  {mode === 'dehydrate' ? <Zap size={20} /> : <RefreshCw size={20} />}
                  {mode === 'dehydrate' ? '智能脱水精简' : '🔮 深度大局重写'}
                </>
              )}
            </button>
            
            <div className={`progress-bar-container ${isProcessing ? 'visible' : ''}`}>
               <div 
                 className={`progress-bar-fill fill-${mode}`} 
                 style={{ width: isProcessing && progress.total > 0 ? `${(progress.current / progress.total) * 100}%` : '0%'}}
               ></div>
            </div>

          </div>
        </section>

        <section className="glass-panel output-panel">
          <div className="panel-header">
              <h2>{mode === 'dehydrate' ? '精萃降维结果' : '重塑归纳结果'} (AI 生成)</h2>
              <div className="action-group">
                <span className="char-count highlight-text">{outputText.length} 字</span>
                <button className="copy-btn" onClick={handleCopyText} disabled={!outputText}>
                  {copied ? <CheckCircle size={18} /> : <Copy size={18} />}
                  {copied ? '已复制' : '复制正文'}
                </button>
              </div>
            </div>
            <textarea 
              className="text-area readonly-area" 
              readOnly
              placeholder={mode === 'dehydrate' ? "大模型提纯的干货句将降临于此..." : "大模型经过彻底吸收后为您结构化梳洗的内容将降临于此..."}
              value={outputText}
            />
        </section>
      </main>

      {/* V5.1 Component: Prompt Gallery moved to full width below main content */}
      <div className={`glass-panel visual-panel-full ${outputText ? 'active-visuals' : 'hidden-visuals'}`}>
         <div className="visual-header">
           <h3>🎨 AI 配图灵感工坊 (Prompt Gallery)</h3>
           <button 
             className={`generate-img-btn ${isGeneratingPrompts ? 'pulse-btn' : ''}`}
             onClick={handleGeneratePrompts}
             disabled={isGeneratingPrompts || !outputText}
           >
             {isGeneratingPrompts ? '引擎冥想中...' : '✨ 为文章生成 3 款极品生图提示词'}
           </button>
         </div>
         
         {isGeneratingPrompts && (
           <div className="gallery-loader">
              <Sparkles size={40} className="pulse-op" style={{color: 'var(--sub-text)'}} />
              <p>AI 正在发散视觉隐喻，构造不同画风的极品提示词...</p>
           </div>
         )}

         {prompts.length > 0 && !isGeneratingPrompts && (
           <div className="prompt-gallery">
             <div className="gallery-tip">
               <Wand2 size={16} /> 提示：请复制下方由大模型精选的魔法生图暗号，前往 Google ImageFX, Midjourney 等绘图平台任意挥洒！
             </div>
             <div className="prompt-cards-container">
               {prompts.map((item, idx) => (
                 <div className="prompt-card" key={idx}>
                    <div className="prompt-card-header">
                      <span className="prompt-style-badge">{item.style}</span>
                      <button 
                         className="prompt-copy-btn" 
                         onClick={() => handleCopyPrompt(item.prompt, idx)}
                      >
                         {copiedPromptIndex === idx ? <CheckCircle size={14} /> : <Copy size={14} />}
                         {copiedPromptIndex === idx ? '已复制' : '拷贝暗号'}
                      </button>
                    </div>
                    <div className="prompt-text-block">
                       {item.prompt}
                    </div>
                 </div>
               ))}
             </div>
           </div>
         )}
      </div>

      <footer className="footer">
        Powered by TextSniper Engine / Deep Reading & Modular Prompt Flow
      </footer>
      
      {showSettings && (
        <SettingsModal 
          config={config} 
          onSave={saveConfig} 
          onClose={() => setShowSettings(false)} 
        />
      )}
    </div>
  );
}

function SettingsModal({ config, onSave, onClose }: { config: APIConfig, onSave: (c: APIConfig) => void, onClose: () => void }) {
  const [localConfig, setLocalConfig] = useState(config);
  
  return (
    <div className="modal-overlay">
      <div className="modal-content glass-panel">
        <div className="modal-header">
          <h3>引擎动力核心调配</h3>
          <button className="close-btn" onClick={onClose}><X size={20} /></button>
        </div>
        <div className="modal-body">
          <div className="form-group">
            <label>API Base URL (兼容 OpenAI 格式)</label>
            <input 
              value={localConfig.baseUrl}
              onChange={e => setLocalConfig({...localConfig, baseUrl: e.target.value})}
              placeholder="https://api.deepseek.com/v1"
            />
          </div>
          <div className="form-group">
            <label>Model (调用的智脑型号)</label>
            <input 
              value={localConfig.model}
              onChange={e => setLocalConfig({...localConfig, model: e.target.value})}
              placeholder="deepseek-chat 或 gpt-4o"
            />
          </div>
          <div className="form-group">
             <label>授权 API Key (仅缓存在您的本机浏览器)</label>
             <input 
               type="password"
               value={localConfig.apiKey}
               onChange={e => setLocalConfig({...localConfig, apiKey: e.target.value})}
               placeholder="sk-xxxxxxxxxxxxxxxxxxx"
             />
          </div>
        </div>
        <div className="modal-footer">
          <button className="save-btn" onClick={() => onSave(localConfig)}>写入启动键</button>
        </div>
      </div>
    </div>
  );
}

export default App;
