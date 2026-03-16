import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Camera, 
  Sparkles, 
  Layout, 
  ChevronRight, 
  AlertCircle, 
  Loader2,
  CheckCircle2,
  Key
} from 'lucide-react';
import { ImageUploader } from './components/ImageUploader';
import { ImageViewer } from './components/ImageViewer';
import { generateFashionImage } from './services/gemini';
import { AppState, AspectRatio } from './types';
import { cn } from './lib/utils';

declare global {
  interface Window {
    aistudio: {
      hasSelectedApiKey: () => Promise<boolean>;
      openSelectKey: () => Promise<void>;
    };
  }
}

export default function App() {
  const [hasApiKey, setHasApiKey] = useState<boolean | null>(null);
  const [state, setState] = useState<AppState>({
    garment: null,
    model: null,
    background: null,
    backgroundDescription: '',
    logo: null,
    description: '',
    aspectRatio: '9:16',
    isGenerating: false,
    resultImage: null,
    error: null,
  });

  useEffect(() => {
    const checkApiKey = async () => {
      try {
        const selected = await window.aistudio.hasSelectedApiKey();
        setHasApiKey(selected);
      } catch (err) {
        console.error("Failed to check API key status:", err);
        setHasApiKey(false);
      }
    };
    checkApiKey();
  }, []);

  const handleOpenKeySelector = async () => {
    try {
      await window.aistudio.openSelectKey();
      setHasApiKey(true); // Proceed to app after triggering selection
    } catch (err) {
      console.error("Failed to open key selector:", err);
    }
  };

  const handleGenerate = async () => {
    if (!state.garment || !state.model || (!state.background && !state.backgroundDescription.trim())) {
      setState(s => ({ ...s, error: "Please upload garment and model images, and provide either a background image or a description." }));
      return;
    }

    setState(s => ({ ...s, isGenerating: true, error: null, resultImage: null }));

    try {
      const result = await generateFashionImage({
        garmentBase64: state.garment,
        modelBase64: state.model,
        backgroundBase64: state.background,
        backgroundDescription: state.backgroundDescription,
        description: state.description,
        aspectRatio: state.aspectRatio,
      });
      setState(s => ({ ...s, resultImage: result, isGenerating: false }));
    } catch (err: any) {
      let errorMessage = err.message || "An unexpected error occurred during generation.";
      
      // Handle "Requested entity was not found" error by resetting key state
      if (errorMessage.includes("Requested entity was not found")) {
        setHasApiKey(false);
        errorMessage = "API Key session expired or invalid. Please re-select your API key.";
      }

      setState(s => ({ 
        ...s, 
        isGenerating: false, 
        error: errorMessage
      }));
    }
  };

  if (hasApiKey === false) {
    return (
      <div className="min-h-screen bg-zinc-900 flex items-center justify-center p-6">
        <motion.div 
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="max-w-md w-full bg-white rounded-[32px] p-10 text-center space-y-8 shadow-2xl"
        >
          <div className="w-20 h-20 bg-zinc-900 rounded-3xl flex items-center justify-center mx-auto shadow-xl">
            <Key className="w-10 h-10 text-white" />
          </div>
          <div className="space-y-3">
            <h1 className="text-2xl font-bold tracking-tight">Setup Required</h1>
            <p className="text-zinc-500 text-sm leading-relaxed">
              To ensure 100% facial identity precision and ultra-high resolution, this app uses premium AI models. Please select your API key to continue.
            </p>
            <a 
              href="https://ai.google.dev/gemini-api/docs/billing" 
              target="_blank" 
              rel="noopener noreferrer"
              className="text-xs text-zinc-400 hover:text-zinc-900 underline transition-colors"
            >
              Learn about Gemini API billing
            </a>
          </div>
          <button
            onClick={handleOpenKeySelector}
            className="w-full py-4 bg-zinc-900 text-white rounded-2xl font-bold hover:bg-zinc-800 transition-all active:scale-[0.98] shadow-lg shadow-zinc-200"
          >
            Select API Key
          </button>
        </motion.div>
      </div>
    );
  }

  if (hasApiKey === null) {
    return (
      <div className="min-h-screen bg-zinc-50 flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-zinc-400" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-zinc-50 text-zinc-900 font-sans selection:bg-zinc-900 selection:text-white">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-white/80 backdrop-blur-md border-b border-zinc-100 px-6 py-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-zinc-900 rounded-xl flex items-center justify-center">
              <Camera className="w-5 h-5 text-white" />
            </div>
            <div>
              <h1 className="text-lg font-bold tracking-tight">ZURICH</h1>
              <p className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest -mt-1">Atelier AI</p>
            </div>
          </div>
          
          <div className="hidden md:flex items-center gap-6">
            <div className="flex items-center gap-2 text-xs font-semibold text-emerald-600 bg-emerald-50 px-3 py-1.5 rounded-full">
              <CheckCircle2 className="w-3.5 h-3.5" />
              AI FREE TIER
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto p-6 grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left Panel: Controls */}
        <div className="lg:col-span-4 space-y-8">
          <section className="bg-white rounded-3xl p-6 shadow-sm border border-zinc-100 space-y-6">
            <div className="flex items-center gap-2 mb-2">
              <Layout className="w-4 h-4 text-zinc-400" />
              <h2 className="text-sm font-bold uppercase tracking-wider text-zinc-500">Configuration</h2>
            </div>

            {/* Aspect Ratio */}
            <div className="space-y-3">
              <label className="text-xs font-semibold uppercase tracking-wider text-zinc-400">Aspect Ratio</label>
              <div className="grid grid-cols-2 gap-3">
                {(['9:16', '16:9'] as AspectRatio[]).map((ratio) => (
                  <button
                    key={ratio}
                    onClick={() => setState(s => ({ ...s, aspectRatio: ratio }))}
                    className={cn(
                      "py-3 px-4 rounded-xl border-2 transition-all text-sm font-bold flex items-center justify-center gap-2",
                      state.aspectRatio === ratio 
                        ? "border-zinc-900 bg-zinc-900 text-white shadow-md" 
                        : "border-zinc-100 bg-zinc-50 text-zinc-400 hover:border-zinc-200"
                    )}
                  >
                    <div className={cn(
                      "border-2 rounded-sm",
                      ratio === '9:16' ? "w-3 h-5" : "w-5 h-3",
                      state.aspectRatio === ratio ? "border-white" : "border-zinc-300"
                    )} />
                    {ratio}
                  </button>
                ))}
              </div>
            </div>

            {/* Description */}
            <div className="space-y-3">
              <label className="text-xs font-semibold uppercase tracking-wider text-zinc-400">Garment Description</label>
              <textarea
                value={state.description}
                onChange={(e) => setState(s => ({ ...s, description: e.target.value }))}
                placeholder="e.g. Woman's Kurtti/Top worn over leggins..."
                className="w-full h-24 p-4 bg-zinc-50 border border-zinc-100 rounded-2xl text-sm focus:outline-none focus:ring-2 focus:ring-zinc-900/5 transition-all resize-none"
              />
            </div>
          </section>

          <section className="bg-white rounded-3xl p-6 shadow-sm border border-zinc-100 space-y-6">
            <div className="flex items-center gap-2 mb-2">
              <Sparkles className="w-4 h-4 text-zinc-400" />
              <h2 className="text-sm font-bold uppercase tracking-wider text-zinc-500">Assets</h2>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <ImageUploader 
                label="Garment" 
                value={state.garment} 
                onChange={(v) => setState(s => ({ ...s, garment: v }))} 
              />
              <ImageUploader 
                label="Model" 
                value={state.model} 
                onChange={(v) => setState(s => ({ ...s, model: v }))} 
              />
              <ImageUploader 
                label="Background" 
                value={state.background} 
                onChange={(v) => setState(s => ({ ...s, background: v }))} 
              />
              <ImageUploader 
                label="Logo" 
                value={state.logo} 
                onChange={(v) => setState(s => ({ ...s, logo: v }))} 
              />
            </div>

            {/* Background Description */}
            <div className="space-y-3">
              <label className="text-xs font-semibold uppercase tracking-wider text-zinc-400">Background Description (Optional if image provided)</label>
              <textarea
                value={state.backgroundDescription}
                onChange={(e) => setState(s => ({ ...s, backgroundDescription: e.target.value }))}
                placeholder="e.g. A minimalist concrete loft with soft morning light, industrial windows..."
                className="w-full h-20 p-4 bg-zinc-50 border border-zinc-100 rounded-2xl text-sm focus:outline-none focus:ring-2 focus:ring-zinc-900/5 transition-all resize-none"
              />
            </div>

            <button
              onClick={handleGenerate}
              disabled={state.isGenerating || !state.garment || !state.model || (!state.background && !state.backgroundDescription.trim())}
              className={cn(
                "w-full py-4 rounded-2xl font-bold flex items-center justify-center gap-3 transition-all",
                state.isGenerating 
                  ? "bg-zinc-100 text-zinc-400 cursor-not-allowed" 
                  : "bg-zinc-900 text-white hover:bg-zinc-800 shadow-xl shadow-zinc-200 active:scale-[0.98]"
              )}
            >
              {state.isGenerating ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  Generating Masterpiece...
                </>
              ) : (
                <>
                  Generate Campaign
                  <ChevronRight className="w-5 h-5" />
                </>
              )}
            </button>

            {state.error && (
              <motion.div 
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="p-4 bg-red-50 border border-red-100 rounded-2xl flex items-start gap-3"
              >
                <AlertCircle className="w-5 h-5 text-red-500 shrink-0 mt-0.5" />
                <p className="text-xs font-medium text-red-600 leading-relaxed">{state.error}</p>
              </motion.div>
            )}
          </section>
        </div>

        {/* Right Panel: Result */}
        <div className="lg:col-span-8">
          <div className="bg-white rounded-[32px] h-full min-h-[600px] shadow-sm overflow-hidden flex flex-col">
            <AnimatePresence mode="wait">
              {state.resultImage ? (
                <motion.div 
                  key="result"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="flex-1"
                >
                  <ImageViewer 
                    image={state.resultImage} 
                    logo={state.logo} 
                    aspectRatio={state.aspectRatio} 
                  />
                </motion.div>
              ) : state.isGenerating ? (
                <motion.div 
                  key="loading"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="flex-1 flex flex-col items-center justify-center p-12 text-center space-y-8"
                >
                  <div className="relative">
                    <div className="w-24 h-24 border-4 border-zinc-100 border-t-zinc-900 rounded-full animate-spin" />
                    <Sparkles className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-8 h-8 text-zinc-900" />
                  </div>
                  <div className="space-y-2">
                    <h3 className="text-xl font-bold">Preserving Facial Identity...</h3>
                    <p className="text-zinc-400 text-sm max-w-xs mx-auto">
                      Ensuring 100% precise facial matching, anatomical integrity, and DSLR optical physics for a natural, unedited look.
                    </p>
                  </div>
                  <div className="flex gap-2">
                    {[0, 1, 2].map(i => (
                      <motion.div
                        key={i}
                        animate={{ scale: [1, 1.2, 1], opacity: [0.3, 1, 0.3] }}
                        transition={{ duration: 1.5, repeat: Infinity, delay: i * 0.2 }}
                        className="w-2 h-2 bg-zinc-900 rounded-full"
                      />
                    ))}
                  </div>
                </motion.div>
              ) : (
                <motion.div 
                  key="empty"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="flex-1 flex flex-col items-center justify-center p-12 text-center space-y-6"
                >
                  <div className="w-20 h-20 bg-zinc-50 rounded-3xl flex items-center justify-center border border-zinc-100">
                    <Camera className="w-10 h-10 text-zinc-200" />
                  </div>
                  <div className="space-y-2">
                    <h3 className="text-xl font-bold text-zinc-300">Awaiting your vision</h3>
                    <p className="text-zinc-400 text-sm max-w-xs mx-auto">
                      Upload your assets and configure your campaign to see the magic happen.
                    </p>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="max-w-7xl mx-auto px-6 py-12 flex flex-col md:flex-row items-center justify-between gap-6 border-t border-zinc-100 mt-12">
        <div className="flex items-center gap-2">
          <div className="w-6 h-6 bg-zinc-900 rounded-lg flex items-center justify-center">
            <Camera className="w-3 h-3 text-white" />
          </div>
          <span className="text-xs font-bold tracking-widest uppercase text-zinc-400">Zurich Atelier AI &copy; 2026</span>
        </div>
        <div className="flex items-center gap-8 text-[10px] font-bold uppercase tracking-widest text-zinc-400">
          <a href="#" className="hover:text-zinc-900 transition-colors">+91 99244-47913</a>
          <a href="#" className="hover:text-zinc-900 transition-colors">zurichgraphicssales@gmail.com</a>
          <a href="#" className="hover:text-zinc-900 transition-colors">www.zurichgraphics.com</a>
        </div>
      </footer>
    </div>
  );
}
