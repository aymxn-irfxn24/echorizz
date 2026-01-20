
import React, { useState, useEffect, useCallback, useMemo } from 'react';
import Header from './components/Header';
import OutputCard from './components/OutputCard';
import LoadingSpinner from './components/LoadingSpinner';
import ToneSidebar from './components/ToneSidebar';
import Footer from './components/Footer';
import { explainText } from './services/geminiService';
import { ExplanationResult, ToneType } from './types';
import { COOLDOWN_SECONDS, STORAGE_KEY, MAX_CHARS, PREFERENCE_KEY } from './constants';

const App: React.FC = () => {
  const [inputText, setInputText] = useState('');
  const [selectedTone, setSelectedTone] = useState<ToneType>('professional');
  const [defaultTone, setDefaultTone] = useState<ToneType>('professional');
  const [result, setResult] = useState<ExplanationResult | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [cooldown, setCooldown] = useState(0);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isDarkMode, setIsDarkMode] = useState(true);
  const [isDragging, setIsDragging] = useState(false);

  useEffect(() => {
    const savedTheme = localStorage.getItem('echolens_theme');
    setIsDarkMode(savedTheme === 'light' ? false : true);

    const savedRes = localStorage.getItem(STORAGE_KEY);
    if (savedRes) {
      try { setResult(JSON.parse(savedRes)); } catch (e) { localStorage.removeItem(STORAGE_KEY); }
    }

    const savedPrefs = localStorage.getItem(PREFERENCE_KEY);
    if (savedPrefs) {
      try {
        const prefs = JSON.parse(savedPrefs);
        if (prefs.defaultTone) {
          setDefaultTone(prefs.defaultTone);
          setSelectedTone(prefs.defaultTone);
        }
      } catch (e) { localStorage.removeItem(PREFERENCE_KEY); }
    }
  }, []);

  useEffect(() => {
    const root = window.document.documentElement;
    if (isDarkMode) root.classList.add('dark');
    else root.classList.remove('dark');
    localStorage.setItem('echolens_theme', isDarkMode ? 'dark' : 'light');
  }, [isDarkMode]);

  useEffect(() => {
    if (cooldown > 0) {
      const timer = setTimeout(() => setCooldown(cooldown - 1), 1000);
      return () => clearTimeout(timer);
    }
  }, [cooldown]);

  const charCount = inputText.length;
  const counterClass = useMemo(() => {
    if (charCount >= MAX_CHARS) return 'text-red-600 font-black';
    if (charCount >= MAX_CHARS * 0.9) return 'text-gold font-black';
    return 'text-onyx/30 dark:text-cream-secondary/40';
  }, [charCount]);

  const handleSetDefaultTone = (tone: ToneType) => {
    setDefaultTone(tone);
    localStorage.setItem(PREFERENCE_KEY, JSON.stringify({ defaultTone: tone }));
  };

  const onDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files[0];
    if (file && (file.type === 'text/plain' || file.name.endsWith('.txt'))) {
      const reader = new FileReader();
      reader.onload = (e) => setInputText((e.target?.result as string).slice(0, MAX_CHARS));
      reader.readAsText(file);
    }
  };

  const handleSubmit = useCallback(async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!inputText.trim() || isLoading || cooldown > 0) return;

    setIsLoading(true);
    setError(null);

    try {
      const response = await explainText(inputText, selectedTone);
      const newResult: ExplanationResult = {
        ...response,
        originalText: inputText,
        timestamp: Date.now(),
        tone: selectedTone,
      };
      setResult(newResult);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(newResult));
      setCooldown(COOLDOWN_SECONDS);
    } catch (err: any) {
      setError(err.message || "An interruption occurred.");
    } finally {
      setIsLoading(false);
    }
  }, [inputText, isLoading, cooldown, selectedTone]);

  return (
    <div className="min-h-screen flex flex-col font-sans transition-colors duration-500 bg-bone dark:bg-black overflow-x-hidden relative">
      <div className="fixed inset-0 pointer-events-none opacity-[0.05] dark:opacity-[0.15]">
        <div className="absolute top-[-20%] right-[-10%] w-[60rem] h-[60rem] bg-gold blur-[240px] rounded-full"></div>
      </div>

      <nav className="fixed top-0 w-full z-40 px-6 sm:px-12 py-10 flex justify-between items-center bg-bone/90 dark:bg-black/90 backdrop-blur-2xl border-b border-gold/10">
        <button 
          onClick={() => setIsSidebarOpen(true)}
          className="flex items-center gap-5 text-onyx dark:text-gold font-black text-[11px] uppercase tracking-[0.8em] group"
        >
          <div className="w-10 h-[2px] bg-onyx dark:bg-gold group-hover:w-14 transition-all duration-500"></div>
          Menu
        </button>
        
        <button 
          onClick={() => setIsDarkMode(!isDarkMode)}
          className="text-onyx dark:text-gold font-black text-[10px] uppercase tracking-[0.6em] border border-gold/40 px-8 py-3.5 hover:bg-gold/10 transition-all rounded-sm"
        >
          {isDarkMode ? 'NOIR' : 'BONE'}
        </button>
      </nav>

      <div className="pt-36 flex-grow max-w-7xl mx-auto px-6 sm:px-12 w-full flex flex-col items-center z-10">
        <Header />

        <main className="w-full max-w-3xl mb-40">
          <div 
            onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
            onDragLeave={() => setIsDragging(false)}
            onDrop={onDrop}
            className={`p-10 sm:p-16 border rounded-sm transition-all duration-700 shadow-2xl ${
              isDragging ? 'bg-gold/5 border-gold' : 'bg-bone-dark/20 dark:bg-onyx border-gold/20 dark:border-onyx-border'
            }`}
          >
            <form onSubmit={handleSubmit} className="space-y-16">
              <div className="relative">
                <div className="flex justify-between items-end mb-12">
                  <div className="space-y-2">
                    <label className="text-[11px] font-black uppercase tracking-[0.8em] text-onyx/40 dark:text-cream-secondary/50">Source Content</label>
                  </div>
                  <div className="border-l border-gold/30 pl-8">
                    <span className="text-[11px] font-black text-gold uppercase tracking-[0.6em]">Lens: {selectedTone}</span>
                  </div>
                </div>
                
                <textarea
                  className="w-full h-80 bg-transparent border-b border-gold/30 p-0 text-onyx dark:text-cream-primary placeholder:text-onyx/10 focus:outline-none focus:border-gold transition-all resize-none text-2xl font-serif leading-relaxed"
                  placeholder="Paste text here..."
                  value={inputText}
                  onChange={(e) => setInputText(e.target.value)}
                />
                
                <div className="mt-10 flex justify-between items-center text-[11px] font-black tracking-[0.5em] uppercase text-onyx/40 dark:text-cream-secondary/40">
                  <span>{isDragging ? 'Release to clarify' : 'System ready'}</span>
                  <span className={counterClass}>{charCount} / {MAX_CHARS}</span>
                </div>
              </div>

              <div className="flex justify-end gap-10 items-center">
                <button
                  type="button"
                  onClick={() => { setInputText(''); setResult(null); }}
                  className="text-[11px] font-black text-onyx/20 dark:text-cream-secondary/30 hover:text-red-500 transition-colors uppercase tracking-[0.7em]"
                >
                  Reset
                </button>
                <button
                  type="submit"
                  disabled={isLoading || cooldown > 0 || !inputText.trim()}
                  className="px-20 py-7 rounded-sm font-black uppercase tracking-[0.8em] text-[13px] transition-all bg-onyx dark:bg-gold text-gold dark:text-onyx border border-onyx dark:border-gold hover:shadow-gold/40 hover:-translate-y-1 disabled:opacity-20"
                >
                  {isLoading ? 'Clarifying...' : cooldown > 0 ? `WAIT ${cooldown}S` : 'EXPLAIN IT SIMPLY'}
                </button>
              </div>
            </form>
          </div>

          {error && <div className="mt-12 p-8 border border-red-500/30 text-red-500 text-[12px] font-black uppercase tracking-[0.6em] text-center">{error}</div>}
          {isLoading && <div className="mt-24"><LoadingSpinner /></div>}
          {!isLoading && result && <OutputCard result={result} />}
        </main>
      </div>

      <Footer />

      <ToneSidebar 
        isOpen={isSidebarOpen} 
        selectedTone={selectedTone} 
        defaultTone={defaultTone}
        onSelect={(tone) => setSelectedTone(tone)} 
        onSetDefault={handleSetDefaultTone}
        onClose={() => setIsSidebarOpen(false)} 
      />
    </div>
  );
};

export default App;
