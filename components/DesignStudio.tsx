
import React, { useState, useRef, useEffect } from 'react';
import { FashionStyle, MaterialType, MaterialFinish, GenerationConfig, Resolution, PresentationMode, BackgroundType, DesignMode, AppLanguage } from '../types';
import { STYLES, MATERIALS, MATERIAL_FINISHES, INITIAL_PROMPTS, PRESENTATION_MODES, BACKGROUNDS, TRANSLATIONS, EMBELLISHMENTS } from '../constants';
import { Button } from './Button';
import { generateFashionDesign, suggestColorPalette, translatePrompt } from '../services/geminiService';
import { Wand2, AlertCircle, Check, Upload, X, Image as ImageIcon, Zap, Sparkles, Monitor, User, Box, ChevronDown, Palette, Shirt, Layers, Loader2, Globe, Undo, Redo, Plus, Circle, MoveHorizontal } from 'lucide-react';

interface DesignStudioProps {
  onDesignGenerated: (url: string, prompt: string, styles: FashionStyle[], category: 'garment' | 'pattern') => void;
  language: AppLanguage;
}

const INITIAL_CONFIG: GenerationConfig = {
    prompt: '',
    styles: [FashionStyle.HAUTE_COUTURE],
    material: MaterialType.SILK,
    materialFinish: MaterialFinish.MATTE,
    background: BackgroundType.STUDIO_WHITE,
    details: '',
    primaryColor: '#1a1a1a', // Fashion Black
    primaryColorGradient: false,
    secondaryColor: '#d4af37', // Gold
    accentColor: '#e11d48', // Rose
    baseImage: undefined,
    resolution: Resolution.STANDARD,
    presentationMode: PresentationMode.LIVE_MODEL,
    designMode: DesignMode.GARMENT
};

export const DesignStudio: React.FC<DesignStudioProps> = ({ onDesignGenerated, language }) => {
  // State for config history
  const [history, setHistory] = useState<GenerationConfig[]>([INITIAL_CONFIG]);
  const [historyIndex, setHistoryIndex] = useState(0);
  
  // Current config derived from history
  const config = history[historyIndex];

  // Local state
  const [isGenerating, setIsGenerating] = useState(false);
  const [isGeneratingPalette, setIsGeneratingPalette] = useState(false);
  const [isTranslating, setIsTranslating] = useState(false);
  const [isInspiring, setIsInspiring] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isStyleDropdownOpen, setIsStyleDropdownOpen] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  const t = TRANSLATIONS[language];

  // History Management Helpers
  const addToHistory = (newConfig: GenerationConfig) => {
    // If new config is identical to current, don't add
    if (JSON.stringify(newConfig) === JSON.stringify(config)) return;

    const newHistory = history.slice(0, historyIndex + 1);
    newHistory.push(newConfig);
    
    // Optional: Limit history size if needed, e.g., 50 steps
    if (newHistory.length > 50) newHistory.shift();

    setHistory(newHistory);
    setHistoryIndex(newHistory.length - 1);
  };

  const handleConfigChange = (updates: Partial<GenerationConfig>, commitToHistory = true) => {
    const newConfig = { ...config, ...updates };
    
    if (commitToHistory) {
        addToHistory(newConfig);
    } else {
        // Just update the current history head in-place (used for typing)
        const newHistory = [...history];
        newHistory[historyIndex] = newConfig;
        setHistory(newHistory);
    }
  };

  const undo = () => {
    if (historyIndex > 0) {
      setHistoryIndex(historyIndex - 1);
    }
  };

  const redo = () => {
    if (historyIndex < history.length - 1) {
      setHistoryIndex(historyIndex + 1);
    }
  };

  const canUndo = historyIndex > 0;
  const canRedo = historyIndex < history.length - 1;

  const addStyle = (style: FashionStyle) => {
    if (!config.styles.includes(style)) {
      handleConfigChange({ styles: [...config.styles, style] });
    }
  };

  const removeStyle = (style: FashionStyle) => {
    handleConfigChange({
      styles: config.styles.filter(s => s !== style)
    });
  };

  const clearStyles = () => {
    handleConfigChange({ styles: [] });
  };

  const addEmbellishment = (item: string) => {
    const current = config.details || '';
    const separator = current.trim().length > 0 ? (current.endsWith(',') ? ' ' : ', ') : '';
    // Append but avoid duplicates if simple
    if (!current.includes(item)) {
        handleConfigChange({ details: current + separator + item });
    }
  };

  const handleRandomPrompt = async () => {
    setIsInspiring(true);
    try {
      const randomPrompt = INITIAL_PROMPTS[Math.floor(Math.random() * INITIAL_PROMPTS.length)];
      if (language === 'de') {
        const translated = await translatePrompt(randomPrompt, 'de');
        handleConfigChange({ prompt: translated });
      } else {
        handleConfigChange({ prompt: randomPrompt });
      }
    } catch (e) {
      console.error(e);
    } finally {
      setIsInspiring(false);
    }
  };

  const handleTranslate = async () => {
    if (!config.prompt.trim()) return;
    setIsTranslating(true);
    try {
      const translatedText = await translatePrompt(config.prompt, 'en');
      handleConfigChange({ prompt: translatedText });
    } catch (e) {
      console.error(e);
    } finally {
      setIsTranslating(false);
    }
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) { // 5MB limit
        setError("Image size too large. Please upload an image under 5MB.");
        return;
      }
      
      const reader = new FileReader();
      reader.onloadend = () => {
        handleConfigChange({ baseImage: reader.result as string });
        setError(null);
      };
      reader.readAsDataURL(file);
    }
  };

  const clearImage = () => {
    handleConfigChange({ baseImage: undefined });
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleSuggestColors = async () => {
    setIsGeneratingPalette(true);
    try {
      const colors = await suggestColorPalette(config.prompt, config.styles, config.baseImage);
      handleConfigChange({
        primaryColor: colors.primary,
        secondaryColor: colors.secondary,
        accentColor: colors.accent
      });
    } catch (e) {
      console.error(e);
    } finally {
      setIsGeneratingPalette(false);
    }
  };

  const handleGenerate = async () => {
    if (!config.prompt.trim() && config.presentationMode === PresentationMode.LIVE_MODEL && config.designMode === DesignMode.GARMENT) {
      setError("Please describe your design vision.");
      return;
    }
    
    if (!config.prompt.trim() && config.designMode === DesignMode.PATTERN) {
      setError("Please describe the pattern concept.");
      return;
    }

    setIsGenerating(true);
    setError(null);

    try {
      const imageUrl = await generateFashionDesign(config);
      
      let displayPrompt = config.prompt;
      if (config.designMode === DesignMode.GARMENT && config.presentationMode === PresentationMode.MANNEQUIN_BASE) {
        displayPrompt = "Base Mannequin Form (Neutral Reference)";
      }
      
      const displayStyles = (config.designMode === DesignMode.GARMENT && config.presentationMode === PresentationMode.MANNEQUIN_BASE)
        ? [] 
        : config.styles;

      const category = config.designMode === DesignMode.PATTERN ? 'pattern' : 'garment';

      onDesignGenerated(imageUrl, displayPrompt, displayStyles, category);
    } catch (err) {
      setError("Failed to generate design. The request might have violated safety policies or the service is temporarily unavailable.");
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto">
      <div className="bg-white p-8 border border-gray-200 shadow-sm relative">
        {/* Undo/Redo Controls - Absolute Top Right */}
        <div className="absolute top-8 right-8 flex items-center space-x-2">
            <button
                onClick={undo}
                disabled={!canUndo}
                className="p-2 text-gray-500 hover:text-fashion-900 hover:bg-gray-100 rounded-full transition-colors disabled:opacity-30 disabled:cursor-not-allowed"
                title={t.common.undo}
            >
                <Undo className="w-4 h-4" />
            </button>
            <button
                onClick={redo}
                disabled={!canRedo}
                className="p-2 text-gray-500 hover:text-fashion-900 hover:bg-gray-100 rounded-full transition-colors disabled:opacity-30 disabled:cursor-not-allowed"
                title={t.common.redo}
            >
                <Redo className="w-4 h-4" />
            </button>
        </div>

        <div className="mb-8 text-center pr-24 pl-24">
          <h2 className="text-3xl font-serif text-fashion-900 mb-2">{t.studio.title}</h2>
          <p className="text-gray-500 font-light">{t.studio.subtitle}</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="space-y-6">
            
            {/* Design Mode Selector */}
             <div className="bg-gray-50 border border-gray-200 p-4 rounded-sm">
               <label className="block text-sm font-medium text-gray-700 mb-3">{t.studio.designFocus}</label>
               <div className="flex space-x-2">
                 <button
                   onClick={() => handleConfigChange({designMode: DesignMode.GARMENT})}
                   className={`flex-1 py-2 px-3 text-sm font-medium transition-all flex items-center justify-center ${
                     config.designMode === DesignMode.GARMENT
                       ? 'bg-fashion-900 text-white shadow-md ring-1 ring-fashion-900'
                       : 'bg-white text-gray-600 border border-gray-300 hover:bg-gray-100'
                   }`}
                 >
                   <Shirt className="w-4 h-4 mr-2" />
                   {t.studio.focusGarment}
                 </button>
                 <button
                   onClick={() => handleConfigChange({designMode: DesignMode.PATTERN})}
                   className={`flex-1 py-2 px-3 text-sm font-medium transition-all flex items-center justify-center ${
                     config.designMode === DesignMode.PATTERN
                       ? 'bg-fashion-900 text-white shadow-md ring-1 ring-fashion-900'
                       : 'bg-white text-gray-600 border border-gray-300 hover:bg-gray-100'
                   }`}
                 >
                   <Layers className="w-4 h-4 mr-2" />
                   {t.studio.focusPattern}
                 </button>
               </div>
             </div>
            
             {/* Presentation Mode Selector - Only visible for Garment Mode */}
            {config.designMode === DesignMode.GARMENT && (
              <div className="bg-gray-50 border border-gray-200 p-4 rounded-sm animate-fade-in">
                <label className="block text-sm font-medium text-gray-700 mb-3 flex items-center">
                  <User className="w-4 h-4 mr-2" />
                  {t.studio.presentationMode}
                </label>
                <div className="flex space-x-2">
                  {PRESENTATION_MODES.map((mode) => {
                    const isActive = config.presentationMode === mode;
                    const isMannequin = mode === PresentationMode.MANNEQUIN_BASE;
                    return (
                      <button
                        key={mode}
                        onClick={() => handleConfigChange({presentationMode: mode})}
                        className={`flex-1 py-2 px-3 text-sm font-medium transition-all flex items-center justify-center ${
                          isActive
                            ? 'bg-fashion-900 text-white shadow-md ring-1 ring-fashion-900'
                            : 'bg-white text-gray-600 border border-gray-300 hover:bg-gray-100'
                        }`}
                      >
                        {isMannequin ? <Box className="w-4 h-4 mr-2" /> : <User className="w-4 h-4 mr-2" />}
                        {mode}
                      </button>
                    );
                  })}
                </div>
                <p className="text-xs text-gray-500 mt-2 leading-relaxed">
                  {config.presentationMode === PresentationMode.MANNEQUIN_BASE 
                    ? t.studio.mannequinPlaceholder
                    : (language === 'de' ? "Generiert ein realistisches Model mit deinem Design." : "Generates a realistic model wearing your custom design.")}
                </p>
              </div>
            )}

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                {config.designMode === DesignMode.GARMENT 
                  ? (config.presentationMode === PresentationMode.MANNEQUIN_BASE ? `${t.studio.conceptLabel} (Disabled)` : t.studio.conceptLabel)
                  : t.studio.patternConceptLabel}
              </label>
              <div className="relative group">
                <textarea
                  value={config.prompt}
                  onChange={(e) => handleConfigChange({ prompt: e.target.value }, false)} 
                  onBlur={() => addToHistory(config)}
                  placeholder={
                    config.designMode === DesignMode.GARMENT 
                      ? (config.presentationMode === PresentationMode.MANNEQUIN_BASE ? t.studio.mannequinPlaceholder : t.studio.conceptPlaceholder)
                      : t.studio.patternPlaceholder
                  }
                  disabled={config.designMode === DesignMode.GARMENT && config.presentationMode === PresentationMode.MANNEQUIN_BASE}
                  className={`w-full p-4 pb-14 border border-gray-300 rounded-none focus:ring-1 focus:ring-fashion-900 focus:border-fashion-900 min-h-[140px] resize-none transition-all ${
                    (config.designMode === DesignMode.GARMENT && config.presentationMode === PresentationMode.MANNEQUIN_BASE)
                      ? 'bg-gray-100 text-gray-400 cursor-not-allowed border-dashed' 
                      : 'bg-white'
                  }`}
                />
                
                {/* Direct Action Toolbar */}
                <div className={`absolute bottom-3 right-3 flex items-center space-x-2 bg-white/80 backdrop-blur-sm p-1 rounded-md border border-gray-100 shadow-sm transition-opacity ${config.designMode === DesignMode.GARMENT && config.presentationMode === PresentationMode.MANNEQUIN_BASE ? 'opacity-50 pointer-events-none' : ''}`}>
                  
                  {/* Translate Button */}
                  <button
                    type="button"
                    onClick={handleTranslate}
                    disabled={config.designMode === DesignMode.GARMENT && config.presentationMode === PresentationMode.MANNEQUIN_BASE || isTranslating}
                    className="flex items-center space-x-1 px-2 py-1.5 text-xs font-medium text-gray-500 hover:text-fashion-900 hover:bg-gray-100 rounded transition-colors disabled:opacity-50"
                    title={t.common.translate}
                  >
                    {isTranslating ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Globe className="w-3.5 h-3.5 text-blue-500" />}
                    <span className="hidden sm:inline">{t.common.translate}</span>
                  </button>

                  <div className="h-4 w-px bg-gray-300 mx-1"></div>

                  <button
                    type="button"
                    onClick={handleRandomPrompt}
                    disabled={config.designMode === DesignMode.GARMENT && config.presentationMode === PresentationMode.MANNEQUIN_BASE || isInspiring}
                    className="flex items-center space-x-1 px-2 py-1.5 text-xs font-medium text-gray-500 hover:text-fashion-900 hover:bg-gray-100 rounded transition-colors disabled:opacity-50"
                    title="Inspire Me with a random prompt"
                  >
                    {isInspiring ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Sparkles className="w-3.5 h-3.5 text-accent-gold" />}
                    <span className="hidden sm:inline">{t.common.inspireMe}</span>
                  </button>
                  <div className="h-4 w-px bg-gray-300 mx-1"></div>
                  <Button 
                    variant="primary" 
                    onClick={handleGenerate}
                    isLoading={isGenerating}
                    className="!py-1.5 !px-3 !text-xs !h-auto"
                    icon={<Zap className="w-3 h-3" />}
                  >
                    {t.common.generate}
                  </Button>
                </div>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">{t.studio.referenceImage}</label>
              <div className="border border-dashed border-gray-300 bg-gray-50 p-4 text-center hover:bg-gray-100 transition-colors">
                {!config.baseImage ? (
                  <div 
                    className="cursor-pointer flex flex-col items-center"
                    onClick={() => fileInputRef.current?.click()}
                  >
                    <Upload className="w-8 h-8 text-gray-400 mb-2" />
                    <span className="text-sm text-gray-600 font-medium">{t.studio.uploadText}</span>
                    <span className="text-xs text-gray-400 mt-1">{t.studio.uploadSubtext}</span>
                  </div>
                ) : (
                  <div className="relative group">
                    <img 
                      src={config.baseImage} 
                      alt="Reference" 
                      className="max-h-48 mx-auto object-contain border border-gray-200"
                    />
                    <button 
                      onClick={clearImage}
                      className="absolute top-2 right-2 bg-white/90 p-1.5 rounded-full shadow-md text-gray-700 hover:text-red-600 transition-colors"
                    >
                      <X className="w-4 h-4" />
                    </button>
                    <div className="mt-2 text-xs text-green-600 font-medium flex items-center justify-center">
                      <ImageIcon className="w-3 h-3 mr-1" /> {t.studio.imageLoaded}
                    </div>
                  </div>
                )}
                <input 
                  type="file" 
                  ref={fileInputRef} 
                  className="hidden" 
                  accept="image/png, image/jpeg, image/webp"
                  onChange={handleImageUpload}
                />
              </div>
            </div>
          </div>

          <div className="space-y-6">
             {/* Fashion configuration section - Disabled when in Mannequin Mode */}
             <div className={`transition-all duration-300 ${config.designMode === DesignMode.GARMENT && config.presentationMode === PresentationMode.MANNEQUIN_BASE ? 'opacity-40 pointer-events-none grayscale' : ''}`}>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    {t.studio.styleAesthetics}
                  </label>
                  
                  {/* Multi-Select Dropdown with Tags */}
                  <div className="relative">
                    <div 
                        className="w-full p-2 border border-gray-300 bg-white min-h-[44px] flex flex-wrap gap-2 cursor-pointer focus-within:ring-1 focus-within:ring-fashion-900 focus-within:border-fashion-900 transition-colors"
                        onClick={() => setIsStyleDropdownOpen(!isStyleDropdownOpen)}
                    >
                        {config.styles.length === 0 && (
                            <span className="text-gray-400 text-sm self-center ml-1">{t.studio.selectStyles}</span>
                        )}
                        
                        {config.styles.map(style => (
                            <span key={style} className="bg-fashion-100 text-fashion-900 text-xs font-medium px-2 py-1 flex items-center border border-fashion-200 shadow-sm animate-fade-in">
                                {style}
                                <button 
                                    onClick={(e) => { e.stopPropagation(); removeStyle(style); }} 
                                    className="ml-1.5 text-fashion-600 hover:text-red-500 focus:outline-none"
                                    title="Remove style"
                                >
                                    <X className="w-3 h-3" />
                                </button>
                            </span>
                        ))}
                        
                        {config.styles.length > 0 && (
                            <button
                                onClick={(e) => { e.stopPropagation(); clearStyles(); }}
                                className="ml-auto mr-1 p-1 text-gray-400 hover:text-red-500 rounded-full hover:bg-gray-100 transition-colors"
                                title="Clear all styles"
                            >
                                <X className="w-4 h-4" />
                            </button>
                        )}
                        
                        <div className={`self-center text-gray-400 pr-1 ${config.styles.length === 0 ? 'ml-auto' : 'ml-1'}`}>
                            <ChevronDown className={`w-4 h-4 transition-transform duration-200 ${isStyleDropdownOpen ? 'rotate-180' : ''}`} />
                        </div>
                    </div>

                    {/* Dropdown Menu */}
                    {isStyleDropdownOpen && (
                        <>
                            <div className="fixed inset-0 z-10" onClick={() => setIsStyleDropdownOpen(false)}></div>
                            <div className="absolute z-20 w-full bg-white border border-gray-300 mt-1 shadow-lg max-h-60 overflow-y-auto animate-in fade-in zoom-in-95 duration-100 origin-top">
                                {STYLES.map(style => {
                                    const isSelected = config.styles.includes(style);
                                    return (
                                        <button
                                            key={style}
                                            onClick={() => isSelected ? removeStyle(style) : addStyle(style)}
                                            className={`w-full text-left px-4 py-3 text-sm hover:bg-gray-50 flex items-center justify-between border-b border-gray-50 last:border-0 transition-colors ${isSelected ? 'bg-fashion-50 text-fashion-900 font-semibold' : 'text-gray-700'}`}
                                        >
                                            <span>{style}</span>
                                            {isSelected && <Check className="w-3.5 h-3.5 text-fashion-900" />}
                                        </button>
                                    )
                                })}
                            </div>
                        </>
                    )}
                  </div>
                  <p className="text-xs text-gray-400 mt-1.5">
                    {t.studio.blendStyles}
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-4 mt-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">{t.studio.material}</label>
                    <select
                      value={config.material}
                      onChange={(e) => handleConfigChange({ material: e.target.value as MaterialType })}
                      className="w-full p-3 border border-gray-300 bg-white rounded-none focus:ring-1 focus:ring-fashion-900"
                    >
                      {MATERIALS.map((mat) => (
                        <option key={mat} value={mat}>{mat}</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">{t.studio.finish}</label>
                    <select
                      value={config.materialFinish}
                      onChange={(e) => handleConfigChange({ materialFinish: e.target.value as MaterialFinish })}
                      className="w-full p-3 border border-gray-300 bg-white rounded-none focus:ring-1 focus:ring-fashion-900"
                    >
                      {MATERIAL_FINISHES.map((finish) => (
                        <option key={finish} value={finish}>{finish}</option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Background Selection - Only for Garment Mode */}
                {config.designMode === DesignMode.GARMENT && (
                  <div className="mt-6 animate-fade-in">
                    <label className="block text-sm font-medium text-gray-700 mb-2">{t.studio.background}</label>
                    <select
                      value={config.background}
                      onChange={(e) => handleConfigChange({ background: e.target.value as BackgroundType })}
                      className="w-full p-3 border border-gray-300 bg-white rounded-none focus:ring-1 focus:ring-fashion-900"
                    >
                      {BACKGROUNDS.map((bg) => (
                        <option key={bg} value={bg}>{bg}</option>
                      ))}
                    </select>
                  </div>
                )}
                 
                <div className="mt-6">
                  <label className="block text-sm font-medium text-gray-700 mb-2 flex items-center">
                    <Palette className="w-4 h-4 mr-2" />
                    {t.common.colorPalette}
                  </label>
                  <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
                    {/* Primary */}
                    <div className="p-2 border border-gray-300 bg-white flex flex-col justify-between h-24">
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-[10px] text-gray-500 uppercase tracking-tighter">{t.common.primary}</span>
                        <button 
                          onClick={() => handleConfigChange({ primaryColorGradient: !config.primaryColorGradient })}
                          className={`p-1 rounded transition-colors ${config.primaryColorGradient ? 'bg-fashion-100 text-fashion-900' : 'text-gray-400 hover:bg-gray-100'}`}
                          title={config.primaryColorGradient ? 'Switch to Solid' : 'Switch to Gradient'}
                        >
                          {config.primaryColorGradient ? <MoveHorizontal className="w-2.5 h-2.5" /> : <Circle className="w-2.5 h-2.5" />}
                        </button>
                      </div>
                      <div className="flex items-center justify-between">
                        <input
                          type="color"
                          value={config.primaryColor}
                          onChange={(e) => handleConfigChange({ primaryColor: e.target.value })}
                          className="h-8 w-8 border-none p-0 bg-transparent cursor-pointer rounded-sm"
                          title="Choose primary color"
                        />
                        <span className="text-gray-400 font-mono text-[9px] uppercase">{config.primaryColor}</span>
                      </div>
                    </div>
                    
                    {/* Secondary */}
                    <div className="p-2 border border-gray-300 bg-white flex flex-col justify-between h-24">
                      <span className="text-[10px] text-gray-500 mb-1 uppercase tracking-tighter">{t.common.secondary}</span>
                      <div className="flex items-center justify-between">
                        <input
                          type="color"
                          value={config.secondaryColor}
                          onChange={(e) => handleConfigChange({ secondaryColor: e.target.value })}
                          className="h-8 w-8 border-none p-0 bg-transparent cursor-pointer rounded-sm"
                          title="Choose secondary color"
                        />
                         <span className="text-gray-400 font-mono text-[9px] uppercase">{config.secondaryColor}</span>
                      </div>
                    </div>

                    {/* Accent */}
                    <div className="p-2 border border-gray-300 bg-white flex flex-col justify-between h-24">
                      <span className="text-[10px] text-gray-500 mb-1 uppercase tracking-tighter">{t.common.accent}</span>
                      <div className="flex items-center justify-between">
                        <input
                          type="color"
                          value={config.accentColor}
                          onChange={(e) => handleConfigChange({ accentColor: e.target.value })}
                          className="h-8 w-8 border-none p-0 bg-transparent cursor-pointer rounded-sm"
                          title="Choose accent color"
                        />
                        <span className="text-gray-400 font-mono text-[9px] uppercase">{config.accentColor}</span>
                      </div>
                    </div>

                    {/* Suggest Palette Button Card */}
                    <button 
                        onClick={handleSuggestColors}
                        disabled={isGeneratingPalette}
                        className="p-2 border border-fashion-200 bg-fashion-50 hover:bg-white flex flex-col items-center justify-center h-24 transition-all group hover:shadow-md disabled:opacity-50"
                    >
                        {isGeneratingPalette ? (
                          <Loader2 className="w-6 h-6 animate-spin text-fashion-900" />
                        ) : (
                          <Sparkles className="w-6 h-6 text-accent-gold group-hover:scale-110 transition-transform" />
                        )}
                        <span className="text-[10px] font-bold text-fashion-900 mt-2 text-center uppercase tracking-tight leading-tight">
                          {t.common.suggestColors}
                        </span>
                    </button>
                  </div>
                </div>
                
                 <div className="mt-6">
                  <label className="block text-sm font-medium text-gray-700 mb-2 flex items-center justify-between">
                    <span>{t.studio.detailsLabel}</span>
                    <span className="text-xs font-normal text-gray-400">Optional</span>
                  </label>
                  <textarea
                    value={config.details}
                    onChange={(e) => handleConfigChange({ details: e.target.value }, false)}
                    onBlur={() => addToHistory(config)}
                    placeholder={t.studio.detailsPlaceholder}
                    className="w-full p-3 border border-gray-300 rounded-none focus:ring-1 focus:ring-fashion-900 min-h-[100px] text-sm resize-y"
                  />
                  
                  {/* Quick-Add Embellishments */}
                  <div className="mt-3 flex flex-wrap gap-2">
                    {EMBELLISHMENTS.map(item => (
                        <button
                            key={item}
                            onClick={() => addEmbellishment(item)}
                            className="text-xs bg-gray-50 hover:bg-gray-100 text-gray-600 hover:text-fashion-900 px-2.5 py-1.5 rounded-full transition-colors border border-gray-200 flex items-center"
                            title="Add to details"
                        >
                            <Plus className="w-3 h-3 mr-1" />
                            {item}
                        </button>
                    ))}
                  </div>

                  <p className="text-xs text-gray-400 mt-2">
                    {t.studio.detailsHint}
                  </p>
                </div>
            </div>

            {/* Resolution Selector */}
            <div className="border border-gray-200 bg-gray-50 p-4">
              <label className="block text-sm font-medium text-gray-700 mb-2 flex items-center">
                <Monitor className="w-4 h-4 mr-2" />
                {t.studio.resolution}
              </label>
              <select
                value={config.resolution}
                onChange={(e) => handleConfigChange({ resolution: e.target.value as Resolution })}
                className="w-full p-3 border border-gray-300 bg-white rounded-none focus:ring-1 focus:ring-fashion-900"
              >
                {Object.entries(Resolution).map(([key, value]) => (
                  <option key={key} value={value}>
                    {key} ({value})
                  </option>
                ))}
              </select>
              <p className="text-xs text-gray-500 mt-2">
                {t.studio.resolutionHint}
              </p>
            </div>

          </div>
        </div>

        {error && (
          <div className="mt-6 p-4 bg-red-50 text-red-700 flex items-center text-sm border-l-4 border-red-500">
            <AlertCircle className="w-5 h-5 mr-2 flex-shrink-0" />
            {error}
          </div>
        )}

        <div className="mt-8 flex justify-end">
          <Button 
            onClick={handleGenerate} 
            isLoading={isGenerating} 
            className="w-full md:w-auto min-w-[200px]"
            icon={<Wand2 className="w-5 h-5" />}
          >
            {config.designMode === DesignMode.GARMENT
               ? (config.presentationMode === PresentationMode.MANNEQUIN_BASE ? t.studio.generateMannequin : (config.baseImage ? t.studio.redesign : t.studio.generateConcept))
               : t.studio.generatePattern
            }
          </Button>
        </div>
      </div>
    </div>
  );
};
