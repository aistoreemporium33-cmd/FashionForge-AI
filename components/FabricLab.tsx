
import React, { useState } from 'react';
import { Button } from './Button';
import { generateFabricPattern, translatePrompt } from '../services/geminiService';
import { Layers, Download, Sparkles, Palette, Globe, Loader2 } from 'lucide-react';
import { FabricConfig, PatternType, MaterialType, AppLanguage } from '../types';
import { PATTERN_TYPES, MATERIALS, INITIAL_PATTERN_PROMPTS, TRANSLATIONS } from '../constants';

interface FabricLabProps {
  language: AppLanguage;
}

export const FabricLab: React.FC<FabricLabProps> = ({ language }) => {
  const [config, setConfig] = useState<FabricConfig>({
    prompt: '',
    description: '',
    patternType: PatternType.GEOMETRIC,
    material: MaterialType.SILK,
    primaryColor: '#1a1a1a',
    secondaryColor: '#d4af37',
    details: ''
  });
  
  const [patternUrl, setPatternUrl] = useState<string | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [isTranslating, setIsTranslating] = useState(false);
  const [isInspiring, setIsInspiring] = useState(false);

  const t = TRANSLATIONS[language].fabric;
  const tCommon = TRANSLATIONS[language].common;

  const handleRandomPrompt = async () => {
    setIsInspiring(true);
    try {
      const randomPrompt = INITIAL_PATTERN_PROMPTS[Math.floor(Math.random() * INITIAL_PATTERN_PROMPTS.length)];
      if (language === 'de') {
        const translated = await translatePrompt(randomPrompt, 'de');
        setConfig(prev => ({ ...prev, prompt: translated }));
      } else {
        setConfig(prev => ({ ...prev, prompt: randomPrompt }));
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
      setConfig(prev => ({ ...prev, prompt: translatedText }));
    } catch (e) {
      console.error(e);
    } finally {
      setIsTranslating(false);
    }
  };

  const handleGenerate = async () => {
    if (!config.prompt.trim()) return;
    setIsGenerating(true);
    try {
      const url = await generateFabricPattern(config);
      setPatternUrl(url);
    } catch (e) {
      console.error(e);
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-start">
      <div className="space-y-8">
        <div>
          <h2 className="text-3xl font-serif text-fashion-900 mb-4">{t.title}</h2>
          <p className="text-gray-600 mb-6">
            {t.subtitle}
          </p>
          
          <div className="space-y-6">
            
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">{t.patternType}</label>
                <select
                  value={config.patternType}
                  onChange={(e) => setConfig({ ...config, patternType: e.target.value as PatternType })}
                  className="w-full p-3 border border-gray-300 bg-white rounded-none focus:ring-1 focus:ring-fashion-900"
                >
                  {PATTERN_TYPES.map((type) => (
                    <option key={type} value={type}>{type}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">{t.texture}</label>
                <select
                  value={config.material}
                  onChange={(e) => setConfig({ ...config, material: e.target.value as MaterialType })}
                  className="w-full p-3 border border-gray-300 bg-white rounded-none focus:ring-1 focus:ring-fashion-900"
                >
                  {MATERIALS.map((mat) => (
                    <option key={mat} value={mat}>{mat}</option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">{t.concept}</label>
              <div className="relative group">
                <textarea
                  value={config.prompt}
                  onChange={(e) => setConfig({...config, prompt: e.target.value})}
                  placeholder={t.conceptPlaceholder}
                  className="w-full p-4 pb-12 border border-gray-300 rounded-none focus:ring-1 focus:ring-fashion-900 min-h-[120px] resize-none"
                />
                
                <div className="absolute bottom-3 right-3 flex items-center space-x-2">
                    <button
                        type="button"
                        onClick={handleTranslate}
                        disabled={isTranslating}
                        className="flex items-center space-x-1 px-2 py-1.5 text-xs font-medium text-gray-500 hover:text-fashion-900 hover:bg-gray-100 rounded transition-colors disabled:opacity-50"
                        title={tCommon.translate}
                    >
                        {isTranslating ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Globe className="w-3.5 h-3.5 text-blue-500" />}
                        <span className="hidden sm:inline">{tCommon.translate}</span>
                    </button>
                    <div className="h-4 w-px bg-gray-300"></div>
                    <button
                        type="button"
                        onClick={handleRandomPrompt}
                        disabled={isInspiring}
                        className="flex items-center space-x-1 px-2 py-1.5 text-xs font-medium text-gray-500 hover:text-fashion-900 hover:bg-gray-100 rounded transition-colors disabled:opacity-50"
                        title="Inspire Me with a random pattern idea"
                    >
                        {isInspiring ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Sparkles className="w-3.5 h-3.5 text-accent-gold" />}
                        <span className="hidden sm:inline">{tCommon.inspireMe}</span>
                    </button>
                </div>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">{t.description}</label>
              <input
                type="text"
                value={config.description}
                onChange={(e) => setConfig({...config, description: e.target.value})}
                placeholder={t.descriptionPlaceholder}
                className="w-full p-3 border border-gray-300 rounded-none focus:ring-1 focus:ring-fashion-900"
              />
            </div>

            <div>
               <label className="block text-sm font-medium text-gray-700 mb-2 flex items-center">
                 <Palette className="w-4 h-4 mr-2" />
                 {tCommon.colorPalette}
               </label>
               <div className="grid grid-cols-2 gap-4">
                 <div className="p-3 border border-gray-300 bg-white flex items-center justify-between">
                   <span className="text-sm text-gray-600">{tCommon.primary}</span>
                   <div className="flex items-center">
                     <span className="text-gray-400 font-mono text-xs uppercase mr-2">{config.primaryColor}</span>
                     <input
                       type="color"
                       value={config.primaryColor}
                       onChange={(e) => setConfig({ ...config, primaryColor: e.target.value })}
                       className="h-6 w-6 border-none p-0 bg-transparent cursor-pointer rounded-sm"
                     />
                   </div>
                 </div>
                 <div className="p-3 border border-gray-300 bg-white flex items-center justify-between">
                   <span className="text-sm text-gray-600">{tCommon.secondary}</span>
                   <div className="flex items-center">
                     <span className="text-gray-400 font-mono text-xs uppercase mr-2">{config.secondaryColor}</span>
                     <input
                       type="color"
                       value={config.secondaryColor}
                       onChange={(e) => setConfig({ ...config, secondaryColor: e.target.value })}
                       className="h-6 w-6 border-none p-0 bg-transparent cursor-pointer rounded-sm"
                     />
                   </div>
                 </div>
               </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">{t.details}</label>
              <input
                type="text"
                value={config.details}
                onChange={(e) => setConfig({...config, details: e.target.value})}
                placeholder={t.detailsPlaceholder}
                className="w-full p-4 border border-gray-300 rounded-none focus:ring-1 focus:ring-fashion-900"
              />
            </div>

            <Button 
              onClick={handleGenerate} 
              isLoading={isGenerating} 
              className="w-full"
              icon={<Layers className="w-4 h-4" />}
            >
              {t.generate}
            </Button>
          </div>
        </div>

        <div className="space-y-6">
            <div className="bg-white p-4 border border-gray-200 shadow-lg min-h-[500px] flex items-center justify-center relative bg-[url('https://www.transparenttextures.com/patterns/graphy.png')]">
                {!patternUrl ? (
                <div className="text-center text-gray-400">
                    <Layers className="w-16 h-16 mx-auto mb-4 opacity-20" />
                    <p>{t.waiting}</p>
                </div>
                ) : (
                <div className="w-full h-full relative group">
                    <img src={patternUrl} alt="Generated Fabric" className="w-full h-auto object-cover max-h-[600px] shadow-sm" />
                    <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                        <a 
                        href={patternUrl} 
                        download="fabric-pattern.png"
                        className="bg-white text-fashion-900 px-6 py-2 flex items-center hover:bg-gray-100 transition-colors shadow-lg"
                        >
                        <Download className="w-4 h-4 mr-2" />
                        {t.download}
                        </a>
                    </div>
                </div>
                )}
            </div>
            
            <div className="bg-gray-50 p-6 border border-gray-200">
                <h3 className="text-sm font-bold text-gray-900 uppercase tracking-wider mb-4">{t.tipsTitle}</h3>
                <ul className="list-disc list-inside space-y-2 text-sm text-gray-600">
                    <li>{t.tip1}</li>
                    <li>{t.tip2}</li>
                    <li>{t.tip3}</li>
                </ul>
            </div>
        </div>
      </div>
    </div>
  );
};
