
import React, { useState } from 'react';
import { NAV_ITEMS, TRANSLATIONS, ENHANCEMENT_OPTIONS } from './constants';
import { GeneratedDesign, FashionStyle, AppLanguage, EnhancementOption } from './types';
import { DesignStudio } from './components/DesignStudio';
import { FabricLab } from './components/FabricLab';
import { BrandStudio } from './components/BrandStudio';
import { TranslatorStudio } from './components/TranslatorStudio';
import { generateBlueprint, generateWireframe, enhanceFashionDesign } from './services/geminiService';
import { Button } from './components/Button';
import { Sparkles, Download, Trash2, Share2, PenTool, Loader2, Box, Grid, Layers, Tag, Globe, Plus, X, Wand2 } from 'lucide-react';

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState('studio');
  const [language, setLanguage] = useState<AppLanguage>('en');
  const [designs, setDesigns] = useState<GeneratedDesign[]>([]);
  const [latestDesign, setLatestDesign] = useState<GeneratedDesign | null>(null);
  const [isGeneratingBlueprint, setIsGeneratingBlueprint] = useState(false);
  const [isGeneratingWireframe, setIsGeneratingWireframe] = useState(false);
  const [isEnhancing, setIsEnhancing] = useState(false);
  const [showEnhancementPanel, setShowEnhancementPanel] = useState(false);
  const [viewMode, setViewMode] = useState<'render' | 'blueprint' | 'wireframe'>('render');

  const t = TRANSLATIONS[language];

  const handleDesignGenerated = (url: string, prompt: string, styles: FashionStyle[], category: 'garment' | 'pattern' = 'garment') => {
    const newDesign: GeneratedDesign = {
      id: Date.now().toString(),
      imageUrl: url,
      prompt,
      timestamp: Date.now(),
      styles: styles,
      category: category
    };
    setLatestDesign(newDesign);
    setDesigns(prev => [newDesign, ...prev]);
    setViewMode('render');
  };

  const deleteDesign = (id: string) => {
    setDesigns(prev => prev.filter(d => d.id !== id));
    if (latestDesign?.id === id) setLatestDesign(null);
  };

  const handleGenerateBlueprint = async () => {
    if (!latestDesign) return;
    setIsGeneratingBlueprint(true);
    try {
      const blueprintUrl = await generateBlueprint(latestDesign.prompt, latestDesign.imageUrl);
      const updatedDesign = { ...latestDesign, blueprintUrl };
      setLatestDesign(updatedDesign);
      setDesigns(prev => prev.map(d => d.id === updatedDesign.id ? updatedDesign : d));
      setViewMode('blueprint');
    } catch (error) {
      console.error("Failed to generate blueprint", error);
    } finally {
      setIsGeneratingBlueprint(false);
    }
  };

  const handleGenerateWireframe = async () => {
    if (!latestDesign) return;
    setIsGeneratingWireframe(true);
    try {
      const wireframeUrl = await generateWireframe(latestDesign.prompt, latestDesign.imageUrl);
      const updatedDesign = { ...latestDesign, wireframeUrl };
      setLatestDesign(updatedDesign);
      setDesigns(prev => prev.map(d => d.id === updatedDesign.id ? updatedDesign : d));
      setViewMode('wireframe');
    } catch (error) {
      console.error("Failed to generate wireframe", error);
    } finally {
      setIsGeneratingWireframe(false);
    }
  };

  const handleEnhance = async (option: EnhancementOption) => {
    if (!latestDesign) return;
    setIsEnhancing(true);
    setShowEnhancementPanel(false);
    try {
      const enhancedUrl = await enhanceFashionDesign(latestDesign.imageUrl, option);
      const newDesign: GeneratedDesign = {
        id: Date.now().toString(),
        imageUrl: enhancedUrl,
        prompt: `${latestDesign.prompt} [Enhanced with ${option.label}]`,
        timestamp: Date.now(),
        styles: latestDesign.styles,
        category: latestDesign.category,
        parentDesignId: latestDesign.id
      };
      setLatestDesign(newDesign);
      setDesigns(prev => [newDesign, ...prev]);
      setViewMode('render');
    } catch (error) {
      console.error("Enhancement failed", error);
    } finally {
      setIsEnhancing(false);
    }
  };

  const handleDownload = (url: string, filename: string) => {
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const shareContent = async (url: string, text: string, filename: string) => {
    try {
      const response = await fetch(url);
      const blob = await response.blob();
      const file = new File([blob], filename, { type: 'image/png' });

      if (navigator.canShare && navigator.canShare({ files: [file] })) {
        await navigator.share({
          title: 'FashionForge Design',
          text: text,
          files: [file],
        });
      } else {
        alert('Sharing is not supported on this device or browser. Please download the image instead.');
      }
    } catch (error) {
      console.error('Error sharing:', error);
    }
  };

  const handleShare = (design: GeneratedDesign) => {
    let urlToShare = design.imageUrl;
    let filename = `fashion-forge-${design.id}.png`;
    let text = `Check out this design I created with FashionForge AI: "${design.prompt}"`;

    if (viewMode === 'blueprint' && design.blueprintUrl) {
      urlToShare = design.blueprintUrl;
      filename = `blueprint-${design.id}.png`;
      text = `Technical Blueprint: "${design.prompt}"`;
    } else if (viewMode === 'wireframe' && design.wireframeUrl) {
      urlToShare = design.wireframeUrl;
      filename = `wireframe-${design.id}.png`;
      text = `3D Wireframe Structure: "${design.prompt}"`;
    }

    shareContent(urlToShare, text, filename);
  };

  const getCurrentImageUrl = (design: GeneratedDesign) => {
    if (viewMode === 'blueprint' && design.blueprintUrl) return design.blueprintUrl;
    if (viewMode === 'wireframe' && design.wireframeUrl) return design.wireframeUrl;
    return design.imageUrl;
  };

  const toggleLanguage = () => {
    setLanguage(prev => prev === 'en' ? 'de' : 'en');
  };

  return (
    <div className="min-h-screen bg-fashion-50 flex flex-col font-sans">
      <header className="bg-white border-b border-gray-200 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-20">
            <div className="flex items-center space-x-3">
              <div className="bg-fashion-900 text-white p-2">
                <Sparkles className="w-6 h-6" />
              </div>
              <span className="text-2xl font-serif font-bold text-fashion-900 tracking-tight">
                FashionForge AI
              </span>
            </div>
            
            <div className="flex items-center space-x-4">
              <nav className="hidden md:flex space-x-6">
                {NAV_ITEMS.map((item) => {
                  const Icon = item.icon;
                  const isActive = activeTab === item.id;
                  const label = t.nav[item.id as keyof typeof t.nav];
                  return (
                    <button
                      key={item.id}
                      onClick={() => setActiveTab(item.id)}
                      className={`flex items-center px-3 py-2 text-sm font-medium transition-colors ${
                        isActive 
                          ? 'text-fashion-900 border-b-2 border-fashion-900' 
                          : 'text-gray-500 hover:text-fashion-900'
                      }`}
                    >
                      <Icon className={`w-4 h-4 mr-2 ${isActive ? 'text-fashion-900' : 'text-gray-400'}`} />
                      {label}
                    </button>
                  );
                })}
              </nav>

              <div className="h-6 w-px bg-gray-200 hidden md:block"></div>

              <button 
                onClick={toggleLanguage}
                className="flex items-center px-3 py-1.5 rounded-full bg-gray-100 hover:bg-gray-200 transition-colors text-xs font-medium text-gray-700"
              >
                <Globe className="w-3.5 h-3.5 mr-1.5" />
                {language === 'en' ? 'EN' : 'DE'}
              </button>
              
              <div className="flex items-center text-xs text-gray-400 hidden lg:block">
                 <span className="bg-green-100 text-green-800 px-2 py-0.5 rounded-full">v1.1 Pro</span>
              </div>
            </div>
          </div>
        </div>
      </header>

      <main className="flex-grow max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 w-full">
        
        <div className="md:hidden mb-6 overflow-x-auto whitespace-nowrap pb-2">
           {NAV_ITEMS.map((item) => (
             <button
               key={item.id}
               onClick={() => setActiveTab(item.id)}
               className={`inline-block mr-4 px-4 py-2 rounded-full text-sm ${
                 activeTab === item.id ? 'bg-fashion-900 text-white' : 'bg-white text-gray-600 border'
               }`}
             >
               {t.nav[item.id as keyof typeof t.nav]}
             </button>
           ))}
        </div>

        {activeTab === 'studio' && (
          <div className="space-y-12">
            <DesignStudio onDesignGenerated={handleDesignGenerated} language={language} />
            
            {latestDesign && (
               <div className="mt-16 animate-fade-in border-t border-gray-200 pt-12">
                 <div className="flex flex-col md:flex-row items-start md:items-center justify-between mb-6 gap-4">
                    <div>
                      <h3 className="text-2xl font-serif text-fashion-900">{t.gallery.latest}</h3>
                      <p className="text-gray-500 text-sm mt-1">
                        Professional Visualization & Enhancement Suite
                      </p>
                    </div>
                    
                    <div className="flex flex-wrap gap-3">
                       <button
                         onClick={() => setViewMode('render')}
                         className={`px-4 py-2 text-sm font-medium border transition-colors flex items-center ${
                           viewMode === 'render' 
                             ? 'bg-fashion-900 text-white border-fashion-900 shadow-sm' 
                             : 'bg-white text-gray-600 border-gray-300 hover:bg-gray-50'
                         }`}
                       >
                         <Sparkles className="w-3.5 h-3.5 mr-2" />
                         {t.gallery.render}
                       </button>

                       {latestDesign.category === 'garment' && (
                         <>
                            <button
                              onClick={() => setShowEnhancementPanel(!showEnhancementPanel)}
                              disabled={isEnhancing}
                              className={`px-4 py-2 text-sm font-medium border transition-colors flex items-center ${
                                showEnhancementPanel 
                                  ? 'bg-accent-gold text-white border-accent-gold shadow-sm' 
                                  : 'bg-white text-fashion-900 border-fashion-900 hover:bg-fashion-50'
                              }`}
                            >
                              {isEnhancing ? <Loader2 className="w-3.5 h-3.5 animate-spin mr-2" /> : <Wand2 className="w-3.5 h-3.5 mr-2" />}
                              {t.common.enhance}
                            </button>

                           {latestDesign.blueprintUrl ? (
                             <button
                               onClick={() => setViewMode('blueprint')}
                               className={`px-4 py-2 text-sm font-medium border transition-colors flex items-center ${
                                 viewMode === 'blueprint' 
                                   ? 'bg-fashion-900 text-white border-fashion-900' 
                                   : 'bg-white text-gray-600 border-gray-300 hover:bg-gray-50'
                               }`}
                             >
                               <PenTool className="w-3.5 h-3.5 mr-2" />
                               {t.gallery.blueprint}
                             </button>
                           ) : (
                             <Button 
                               variant="outline"
                               onClick={handleGenerateBlueprint}
                               isLoading={isGeneratingBlueprint}
                               className="!py-2 !px-4 !text-sm"
                               icon={<PenTool className="w-3.5 h-3.5" />}
                             >
                               {t.gallery.generateBlueprint}
                             </Button>
                           )}

                           {latestDesign.wireframeUrl ? (
                             <button
                               onClick={() => setViewMode('wireframe')}
                               className={`px-4 py-2 text-sm font-medium border transition-colors flex items-center ${
                                 viewMode === 'wireframe' 
                                   ? 'bg-fashion-900 text-white border-fashion-900' 
                                   : 'bg-white text-gray-600 border-gray-300 hover:bg-gray-50'
                               }`}
                             >
                               <Grid className="w-3.5 h-3.5 mr-2" />
                               {t.gallery.wireframe}
                             </button>
                           ) : (
                             <Button 
                               variant="outline"
                               onClick={handleGenerateWireframe}
                               isLoading={isGeneratingWireframe}
                               className="!py-2 !px-4 !text-sm"
                               icon={<Grid className="w-3.5 h-3.5" />}
                             >
                               {t.gallery.generateWireframe}
                             </Button>
                           )}
                         </>
                       )}
                    </div>
                 </div>

                 {showEnhancementPanel && (
                   <div className="bg-white border border-accent-gold/30 p-6 mb-8 shadow-xl animate-in fade-in slide-in-from-top-4 duration-300">
                      <div className="flex items-center justify-between mb-4">
                         <h4 className="text-fashion-900 font-bold flex items-center">
                            <Sparkles className="w-4 h-4 mr-2 text-accent-gold" />
                            {t.gallery.enhancePrompt}
                         </h4>
                         <button onClick={() => setShowEnhancementPanel(false)} className="text-gray-400 hover:text-gray-600">
                            <X className="w-5 h-5" />
                         </button>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                         {ENHANCEMENT_OPTIONS.map((opt) => (
                            <button
                               key={opt.id}
                               onClick={() => handleEnhance(opt)}
                               className="text-left p-4 border border-gray-100 bg-fashion-50/30 hover:bg-fashion-50 hover:border-fashion-200 transition-all group"
                            >
                               <p className="font-bold text-fashion-900 text-sm mb-1 group-hover:text-fashion-800">{opt.label}</p>
                               <p className="text-xs text-gray-500 leading-relaxed">{opt.description}</p>
                            </button>
                         ))}
                      </div>
                   </div>
                 )}

                 <div className="grid grid-cols-1 gap-8">
                   <div className="space-y-3">
                      <div className={`bg-white p-2 border border-gray-200 shadow-xl w-full relative group transition-opacity duration-500 ${isEnhancing ? 'opacity-50' : 'opacity-100'}`}>
                          {isEnhancing && (
                             <div className="absolute inset-0 z-30 flex flex-col items-center justify-center bg-white/40 backdrop-blur-sm">
                                <Loader2 className="w-12 h-12 text-fashion-900 animate-spin mb-4" />
                                <span className="text-fashion-900 font-serif font-bold tracking-widest text-lg">CRAFTING DETAILS...</span>
                             </div>
                          )}
                          
                          <div className="absolute top-4 right-4 z-20 flex space-x-2">
                             <button 
                                onClick={() => handleShare(latestDesign)}
                                className="bg-white/90 p-2 text-fashion-900 shadow-sm opacity-0 group-hover:opacity-100 transition-opacity hover:bg-fashion-50 rounded-full"
                             >
                                <Share2 className="w-4 h-4" />
                             </button>
                             <button 
                                onClick={() => handleDownload(getCurrentImageUrl(latestDesign), `fashion-forge-${viewMode}-${latestDesign.id}.png`)}
                                className="bg-white/90 p-2 text-fashion-900 shadow-sm opacity-0 group-hover:opacity-100 transition-opacity hover:bg-fashion-50 rounded-full"
                             >
                               <Download className="w-4 h-4" />
                             </button>
                          </div>

                          <div className="flex gap-2 absolute top-4 left-4 z-10">
                            {viewMode === 'render' && (
                               <span className="bg-black/50 text-white text-[10px] uppercase tracking-widest px-2 py-1 backdrop-blur-sm">
                                 {latestDesign.category === 'pattern' ? 'Textile Swatch' : 'Realistic Render'}
                               </span>
                            )}
                            {viewMode === 'blueprint' && (
                               <span className="bg-fashion-900 text-white text-[10px] uppercase tracking-widest px-2 py-1">{t.gallery.blueprint}</span>
                            )}
                            {viewMode === 'wireframe' && (
                               <span className="bg-cyan-600 text-white text-[10px] uppercase tracking-widest px-2 py-1 font-mono">3D WIREFRAME</span>
                            )}
                            {latestDesign.parentDesignId && (
                               <span className="bg-accent-gold text-white text-[10px] uppercase tracking-widest px-2 py-1">Enhanced Iteration</span>
                            )}
                          </div>

                          <img 
                            src={getCurrentImageUrl(latestDesign)} 
                            alt="Design View" 
                            className={`w-full h-auto max-h-[700px] object-contain mx-auto transition-all duration-300 ${viewMode === 'blueprint' ? 'mix-blend-multiply' : ''} ${viewMode === 'wireframe' ? 'bg-black' : ''}`} 
                          />
                      </div>
                   </div>
                 </div>

                 <div className="mt-6 flex flex-wrap gap-2">
                   {latestDesign.styles.map(style => (
                     <span key={style} className="px-3 py-1 bg-gray-100 text-gray-600 text-[10px] uppercase tracking-widest border border-gray-200 font-bold">
                       {style}
                     </span>
                   ))}
                   {latestDesign.category === 'pattern' && (
                      <span className="px-3 py-1 bg-fashion-100 text-fashion-900 text-[10px] uppercase tracking-widest border border-fashion-200 font-bold">
                        PATTERN
                      </span>
                   )}
                 </div>
               </div>
            )}
          </div>
        )}

        {activeTab === 'patterns' && <FabricLab language={language} />}

        {activeTab === 'brand' && <BrandStudio language={language} />}

        {activeTab === 'translator' && <TranslatorStudio language={language} />}

        {activeTab === 'gallery' && (
          <div>
            <div className="flex items-center justify-between mb-8">
              <h2 className="text-3xl font-serif text-fashion-900">{t.gallery.title}</h2>
              <span className="text-gray-500 font-light">{designs.length} {t.gallery.items}</span>
            </div>
            
            {designs.length === 0 ? (
              <div className="text-center py-20 bg-white border border-dashed border-gray-300">
                <p className="text-gray-500 font-light">{t.gallery.empty}</p>
                <button 
                  onClick={() => setActiveTab('studio')}
                  className="mt-4 text-fashion-900 font-bold underline hover:text-fashion-700 tracking-wide text-sm"
                >
                  {t.gallery.goStudio}
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                {designs.map((design) => (
                  <div key={design.id} className="group bg-white border border-gray-200 hover:shadow-2xl transition-all duration-500">
                    <div className="aspect-[3/4] overflow-hidden bg-gray-100 relative">
                      <img 
                        src={design.imageUrl} 
                        alt={design.prompt}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" 
                      />
                      <div className="absolute top-2 right-2 flex space-x-1">
                        {design.category === 'pattern' && (
                           <div className="bg-fashion-900/90 text-white p-1 rounded-sm shadow-sm">
                             <Layers className="w-3 h-3" />
                           </div>
                        )}
                         {design.category === 'logo' && (
                           <div className="bg-accent-gold text-white p-1 rounded-sm shadow-sm">
                             <Tag className="w-3 h-3" />
                           </div>
                        )}
                        {design.blueprintUrl && (
                          <div className="bg-white/90 p-1 rounded-sm shadow-sm">
                            <PenTool className="w-3 h-3 text-fashion-900" />
                          </div>
                        )}
                        {design.wireframeUrl && (
                          <div className="bg-black/80 p-1 rounded-sm shadow-sm">
                            <Grid className="w-3 h-3 text-cyan-400" />
                          </div>
                        )}
                      </div>
                      <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center space-x-4">
                        <button
                          onClick={() => handleShare(design)}
                          className="p-3 bg-white rounded-full hover:bg-gray-100 text-fashion-900 transition-transform hover:scale-110"
                        >
                          <Share2 className="w-5 h-5" />
                        </button>
                        <button 
                          onClick={() => handleDownload(design.imageUrl, `fashion-forge-${design.id}.png`)}
                          className="p-3 bg-white rounded-full hover:bg-gray-100 text-fashion-900 transition-transform hover:scale-110"
                        >
                          <Download className="w-5 h-5" />
                        </button>
                        <button 
                          onClick={() => deleteDesign(design.id)}
                          className="p-3 bg-white rounded-full hover:bg-red-50 text-red-600 transition-transform hover:scale-110"
                        >
                          <Trash2 className="w-5 h-5" />
                        </button>
                      </div>
                    </div>
                    <div className="p-4 border-t border-gray-50">
                      <p className="text-[10px] text-gray-400 uppercase tracking-widest mb-2 font-bold">
                         {design.category === 'logo' ? 'Brand Identity' : design.styles.join(', ')}
                      </p>
                      <p className="text-fashion-900 font-medium line-clamp-2 text-sm leading-relaxed">
                        {design.category === 'logo' ? `Logo Concept: ${design.prompt.split('Brand Name:')[1]?.split('Tagline')[0] || design.prompt}` : design.prompt}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </main>

      <footer className="bg-white border-t border-gray-200 mt-auto py-12">
        <div className="max-w-7xl mx-auto px-4 text-center">
          <p className="text-fashion-900 font-serif text-xl font-bold mb-2">FashionForge AI</p>
          <p className="text-gray-400 text-sm mb-6 font-light">
            Crafting the future of fashion through artisan AI intelligence.
          </p>
          <div className="text-[10px] text-gray-400 uppercase tracking-widest">
             © {new Date().getFullYear()} FashionForge Studio • Powered by Gemini AI
          </div>
        </div>
      </footer>
    </div>
  );
};

export default App;
