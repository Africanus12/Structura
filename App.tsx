import React, { useState, useRef } from 'react';
import { generateArchitecturalProject } from './services/geminiService';
import { ARCH_STYLES, LOADING_MESSAGES } from './constants';
import { Project } from './types';
import LoadingOverlay from './components/LoadingOverlay';
import ImageViewer from './components/ImageViewer';
import { IconSparkles, IconChevronRight } from './components/Icons';

const App: React.FC = () => {
  const [input, setInput] = useState('');
  const [selectedStyle, setSelectedStyle] = useState(ARCH_STYLES[0].id);
  const [isLoading, setIsLoading] = useState(false);
  const [project, setProject] = useState<Project | null>(null);
  const [error, setError] = useState<string | null>(null);
  
  const resultsRef = useRef<HTMLDivElement>(null);

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim()) return;

    setIsLoading(true);
    setError(null);

    try {
      const styleObj = ARCH_STYLES.find(s => s.id === selectedStyle) || ARCH_STYLES[0];
      
      const images = await generateArchitecturalProject(input, styleObj.value);
      
      setProject({
        id: crypto.randomUUID(),
        timestamp: Date.now(),
        originalPrompt: input,
        style: styleObj.label,
        images: images
      });

      // Scroll to results after a brief delay to allow render
      setTimeout(() => {
        resultsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 100);

    } catch (err: any) {
      setError(err.message || "An unexpected error occurred.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-arch-bg text-arch-text selection:bg-arch-accent selection:text-black font-sans">
      {isLoading && <LoadingOverlay />}

      {/* Header / Hero */}
      <header className="relative pt-20 pb-32 px-6 md:px-12 border-b border-arch-border bg-[url('https://images.unsplash.com/photo-1486325212027-8081e485255e?q=80&w=2940&auto=format&fit=crop')] bg-cover bg-center bg-no-repeat bg-fixed">
        <div className="absolute inset-0 bg-black/80 backdrop-blur-sm"></div>
        <div className="relative z-10 max-w-5xl mx-auto text-center">
          <h1 className="font-serif text-6xl md:text-8xl text-white mb-6 tracking-tight">
            ARCH<span className="text-arch-accent italic font-light">GENIUS</span>
          </h1>
          <p className="text-xl md:text-2xl text-arch-sub font-light max-w-2xl mx-auto mb-12 leading-relaxed">
            The world's most advanced AI architectural designer. Turn your vision into photorealistic plans and renderings instantly.
          </p>
        </div>
      </header>

      {/* Main Input Section */}
      <main className="relative z-20 -mt-20 px-6">
        <div className="max-w-4xl mx-auto bg-arch-surface border border-arch-border p-1 shadow-2xl shadow-black/50">
          <form onSubmit={handleGenerate} className="bg-arch-bg border border-arch-border/50 p-8 md:p-10">
            
            {/* Style Selector */}
            <div className="mb-8">
              <label className="block text-xs font-mono uppercase tracking-widest text-arch-sub mb-3">Architectural Style</label>
              <div className="grid grid-cols-2 md:grid-cols-5 gap-2">
                {ARCH_STYLES.map((style) => (
                  <button
                    key={style.id}
                    type="button"
                    onClick={() => setSelectedStyle(style.id)}
                    className={`px-3 py-2 text-sm text-left border transition-all duration-300 ${
                      selectedStyle === style.id 
                        ? 'border-arch-accent text-arch-accent bg-arch-accent/5' 
                        : 'border-arch-border text-arch-sub hover:border-gray-600 hover:text-gray-300'
                    }`}
                  >
                    {style.label}
                  </button>
                ))}
              </div>
              <p className="mt-2 text-xs text-arch-sub opacity-60 h-4">
                {ARCH_STYLES.find(s => s.id === selectedStyle)?.description}
              </p>
            </div>

            {/* Text Input */}
            <div className="mb-8">
              <label htmlFor="prompt" className="block text-xs font-mono uppercase tracking-widest text-arch-sub mb-3">
                Design Brief
              </label>
              <div className="relative">
                <textarea
                  id="prompt"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder="Describe your vision (e.g., A sustainable cliffside villa overlooking the Pacific Ocean with floor-to-ceiling glass...)"
                  className="w-full bg-black/50 border-b-2 border-arch-border focus:border-arch-accent outline-none text-white text-xl p-4 min-h-[120px] resize-none transition-colors placeholder:text-gray-700 font-light"
                />
                <div className="absolute bottom-4 right-4 text-xs text-gray-600 font-mono">
                  AI ENHANCED
                </div>
              </div>
            </div>

            {/* Action Bar */}
            <div className="flex flex-col md:flex-row justify-between items-center gap-4">
              <div className="flex items-center text-xs text-arch-accent/80 font-mono">
                <IconSparkles className="w-4 h-4 mr-2" />
                <span>GENERATES EXTERIOR, INTERIOR & PLANS</span>
              </div>
              <button
                type="submit"
                disabled={isLoading || !input.trim()}
                className="group relative px-10 py-4 bg-white text-black font-semibold hover:bg-arch-accent transition-colors disabled:opacity-50 disabled:cursor-not-allowed w-full md:w-auto"
              >
                <span className="flex items-center justify-center gap-2">
                  INITIALIZE RENDER
                  <IconChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </span>
              </button>
            </div>
            
            {error && (
              <div className="mt-6 p-4 border border-red-900/50 bg-red-900/10 text-red-400 text-sm font-mono">
                ERROR: {error}
              </div>
            )}
          </form>
        </div>
      </main>

      {/* Results Section */}
      {project && (
        <section ref={resultsRef} className="max-w-7xl mx-auto px-6 py-24">
          
          {/* Project Header */}
          <div className="flex flex-col md:flex-row justify-between items-end mb-12 border-b border-arch-border pb-6">
            <div>
               <div className="text-xs font-mono text-arch-accent mb-2">PROJECT ID: {project.id.slice(0,8).toUpperCase()}</div>
               <h2 className="text-3xl md:text-5xl font-serif text-white">Generated Visualization</h2>
               <p className="mt-2 text-arch-sub max-w-xl italic">"{project.originalPrompt}"</p>
            </div>
            <div className="mt-4 md:mt-0 text-right">
              <div className="text-sm text-arch-sub">STYLE</div>
              <div className="text-lg text-white font-light">{project.style}</div>
            </div>
          </div>

          {/* Gallery Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {/* Exterior - Prominent */}
            {project.images.filter(i => i.type === 'Exterior Perspective').map(img => (
              <div key={img.id} className="md:col-span-2">
                 <ImageViewer image={img} />
              </div>
            ))}
            
            {/* Interior & Plan - Side by Side */}
            {project.images.filter(i => i.type !== 'Exterior Perspective').map(img => (
               <ImageViewer key={img.id} image={img} />
            ))}
          </div>

          {/* Project Summary / Footer */}
          <div className="mt-24 grid grid-cols-1 md:grid-cols-3 gap-12 border-t border-arch-border pt-12">
            <div>
               <h3 className="font-serif text-2xl text-white mb-4">Technical Specs</h3>
               <ul className="text-sm text-arch-sub space-y-2 font-mono">
                 <li>RENDER ENGINE: IMAGEN 4.0</li>
                 <li>RESOLUTION: 8K UHD</li>
                 <li>LIGHTING: GOLDEN HOUR / GLOBAL ILLUMINATION</li>
               </ul>
            </div>
             <div>
               <h3 className="font-serif text-2xl text-white mb-4">Architectural Notes</h3>
               <p className="text-sm text-arch-sub leading-relaxed">
                 The design adheres to {project.style.toLowerCase()} principles, utilizing a material palette consistent with the requested environment. Structural integrity simulated based on standard load-bearing requirements for the depicted typology.
               </p>
            </div>
             <div className="flex flex-col justify-end items-start md:items-end">
               <button 
                 onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
                 className="text-arch-accent hover:text-white transition-colors font-mono text-sm underline underline-offset-4"
               >
                 START NEW PROJECT
               </button>
            </div>
          </div>

        </section>
      )}

      <footer className="py-12 text-center text-arch-sub/40 text-xs font-mono border-t border-arch-border mt-24">
        ARCHGENIUS AI © {new Date().getFullYear()} • POWERED BY GOOGLE GEMINI
      </footer>
    </div>
  );
};

export default App;