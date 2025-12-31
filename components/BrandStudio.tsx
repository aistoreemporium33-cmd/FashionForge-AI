
import React, { useState } from 'react';
import { Button } from './Button';
import { generateBrandLogo } from '../services/geminiService';
import { Tag, Download, Sparkles, Palette, Type } from 'lucide-react';
import { BrandConfig, LogoStyle, LogoTexture, AppLanguage } from '../types';
import { LOGO_STYLES, LOGO_TEXTURES, TRANSLATIONS } from '../constants';

interface BrandStudioProps {
  language: AppLanguage;
}

export const BrandStudio: React.FC<BrandStudioProps> = ({ language }) => {
  const [config, setConfig] = useState<BrandConfig>({
    name: 'FashionForge',
    tagline: 'Est. 2024',
    style: LogoStyle.MINIMALIST,
    texture: LogoTexture.FLAT_VECTOR,
    iconElement: 'Needle & Thread',
    primaryColor: '#0f172a', // Deep Blue (Fashion-900 like)
    secondaryColor: '#d4af37', // Gold
  });
  
  const [logoUrl, setLogoUrl] = useState<string | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);

  const t = TRANSLATIONS[language].brand;
  const tCommon = TRANSLATIONS[language].common;

  const handleGenerate = async () => {
    if (!config.name.trim()) return;
    setIsGenerating(true);
    try {
      const url = await generateBrandLogo(config);
      setLogoUrl(url);
    } catch (e) {
      console.error(e);
    } finally {
      setIsGenerating(false);
    }
  };

  const handleRandomPalette = () => {
    const palettes = [
      ['#0f172a', '#d4af37'], // Deep Navy & Gold
      ['#18181b', '#ffffff'], // Minimalist Mono
      ['#450a0a', '#fecaca'], // Burgundy & Rose
      ['#064e3b', '#d1fae5'], // Emerald & Mint
      ['#312e81', '#e0e7ff'], // Royal Indigo
      ['#78350f', '#fef3c7'], // Leather & Cream
      ['#831843', '#fbcfe8'], // Berry & Pink
      ['#1e293b', '#94a3b8'], // Slate Grey Tone
    ];
    const randomPair = palettes[Math.floor(Math.random() * palettes.length)];
    setConfig(prev => ({
      ...prev,
      primaryColor: randomPair[0],
      secondaryColor: randomPair[1]
    }));
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-start">
      <div className="space-y-8">
        <div>
          <h2 className="text-3xl font-serif text-fashion-900 mb-4">{t.title}</h2>
          <p className="text-gray-600 mb-6">
            {t.subtitle}
          </p>
          
          <div className="bg-white p-6 border border-gray-200 shadow-sm space-y-6">
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">{t.name}</label>
              <input
                type="text"
                value={config.name}
                onChange={(e) => setConfig({...config, name: e.target.value})}
                placeholder="E.g. VALENTIA"
                className="w-full p-4 border border-gray-300 rounded-none focus:ring-1 focus:ring-fashion-900 font-serif text-lg tracking-wide"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">{t.tagline}</label>
              <input
                type="text"
                value={config.tagline}
                onChange={(e) => setConfig({...config, tagline: e.target.value})}
                placeholder="E.g. MILANO • PARIS"
                className="w-full p-3 border border-gray-300 rounded-none focus:ring-1 focus:ring-fashion-900 text-sm tracking-widest uppercase"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">{t.style}</label>
                <select
                  value={config.style}
                  onChange={(e) => setConfig({ ...config, style: e.target.value as LogoStyle })}
                  className="w-full p-3 border border-gray-300 bg-white rounded-none focus:ring-1 focus:ring-fashion-900"
                >
                  {LOGO_STYLES.map((style) => (
                    <option key={style} value={style}>{style}</option>
                  ))}
                </select>
              </div>
               <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">{t.texture}</label>
                <select
                  value={config.texture}
                  onChange={(e) => setConfig({ ...config, texture: e.target.value as LogoTexture })}
                  className="w-full p-3 border border-gray-300 bg-white rounded-none focus:ring-1 focus:ring-fashion-900"
                >
                  {LOGO_TEXTURES.map((texture) => (
                    <option key={texture} value={texture}>{texture}</option>
                  ))}
                </select>
              </div>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">{t.icon}</label>
              <input
                  type="text"
                  value={config.iconElement}
                  onChange={(e) => setConfig({...config, iconElement: e.target.value})}
                  placeholder="E.g. Scissors, Silhouette"
                  className="w-full p-3 border border-gray-300 bg-white rounded-none focus:ring-1 focus:ring-fashion-900"
              />
            </div>

            <div>
               <label className="block text-sm font-medium text-gray-700 mb-2 flex items-center justify-between">
                 <div className="flex items-center">
                   <Palette className="w-4 h-4 mr-2" />
                   {t.colors}
                 </div>
                 <button 
                   onClick={handleRandomPalette}
                   className="text-xs text-fashion-600 hover:text-fashion-900 flex items-center bg-fashion-50 px-2 py-1 rounded-sm border border-fashion-100 transition-colors"
                   title="Generate Professional Palette"
                 >
                   <Sparkles className="w-3 h-3 mr-1 text-accent-gold" />
                   {t.shuffle}
                 </button>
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

            <Button 
              onClick={handleGenerate} 
              isLoading={isGenerating} 
              className="w-full"
              icon={<Tag className="w-4 h-4" />}
            >
              {t.generate}
            </Button>
          </div>
        </div>

        <div className="space-y-6">
            <div className="bg-white p-8 border border-gray-200 shadow-lg min-h-[400px] flex items-center justify-center relative bg-gray-50">
                {!logoUrl ? (
                <div className="text-center text-gray-400">
                    <div className="w-24 h-24 mx-auto mb-4 border-2 border-dashed border-gray-300 rounded-full flex items-center justify-center">
                        <Type className="w-8 h-8 opacity-20" />
                    </div>
                    <p>{t.waiting}</p>
                </div>
                ) : (
                <div className="w-full h-full flex flex-col items-center">
                    <img src={logoUrl} alt="Generated Logo" className="w-auto max-h-[300px] object-contain shadow-md mb-6 bg-white p-4" />
                    <a 
                    href={logoUrl} 
                    download={`brand-logo-${config.name}.png`}
                    className="inline-flex items-center text-sm font-medium text-fashion-900 hover:text-fashion-700 underline"
                    >
                    <Download className="w-4 h-4 mr-2" />
                    {t.download}
                    </a>
                </div>
                )}
            </div>
            
             <div className="bg-fashion-900 text-white p-6">
                <h3 className="text-sm font-bold uppercase tracking-wider mb-2 flex items-center">
                    <Sparkles className="w-4 h-4 mr-2 text-accent-gold" />
                    {t.tipsTitle}
                </h3>
                <p className="text-sm text-gray-300 leading-relaxed">
                    {t.tip1}
                </p>
            </div>
        </div>
      </div>
    </div>
  );
};
