
import React, { useState } from 'react';
import { Button } from './Button';
import { translatePrompt } from '../services/geminiService';
import { Languages, Globe, Sparkles, Copy, Check, Loader2, ArrowRightLeft } from 'lucide-react';
import { TranslatorConfig, FashionLanguage, AppLanguage } from '../types';
import { FASHION_LANGUAGES, TRANSLATIONS } from '../constants';

interface TranslatorStudioProps {
  language: AppLanguage;
}

export const TranslatorStudio: React.FC<TranslatorStudioProps> = ({ language }) => {
  const [config, setConfig] = useState<TranslatorConfig>({
    sourceText: '',
    targetLanguage: 'English',
    optimizeForAI: true
  });
  
  const [translatedText, setTranslatedText] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [copied, setCopied] = useState(false);

  const t = TRANSLATIONS[language].translator;

  const handleTranslate = async () => {
    if (!config.sourceText.trim()) return;
    setIsProcessing(true);
    try {
      const result = await translatePrompt(config.sourceText, config.targetLanguage, config.optimizeForAI);
      setTranslatedText(result);
    } catch (e) {
      console.error(e);
    } finally {
      setIsProcessing(false);
    }
  };

  const copyToClipboard = () => {
    navigator.clipboard.writeText(translatedText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="max-w-5xl mx-auto space-y-12 animate-fade-in">
      <div className="text-center">
        <h2 className="text-4xl font-serif text-fashion-900 mb-4">{t.title}</h2>
        <p className="text-gray-600 font-light max-w-2xl mx-auto">
          {t.subtitle}
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-stretch">
        {/* Input Section */}
        <div className="flex flex-col space-y-4">
          <div className="flex items-center justify-between">
            <label className="text-sm font-bold text-fashion-900 uppercase tracking-widest flex items-center">
              <Languages className="w-4 h-4 mr-2" />
              {t.sourceLabel}
            </label>
            <span className="text-[10px] text-gray-400 uppercase font-bold tracking-tighter">Auto-Detecting Language...</span>
          </div>
          <textarea
            value={config.sourceText}
            onChange={(e) => setConfig({ ...config, sourceText: e.target.value })}
            placeholder={t.sourcePlaceholder}
            className="flex-grow p-6 border border-gray-300 bg-white focus:ring-1 focus:ring-fashion-900 focus:border-fashion-900 min-h-[300px] resize-none font-sans text-gray-800 leading-relaxed transition-all shadow-sm"
          />
        </div>

        {/* Output Section */}
        <div className="flex flex-col space-y-4">
          <div className="flex items-center justify-between">
            <label className="text-sm font-bold text-fashion-900 uppercase tracking-widest flex items-center">
              <Globe className="w-4 h-4 mr-2" />
              {t.translatedLabel}
            </label>
            <div className="flex items-center space-x-2">
               <span className="text-[10px] text-gray-400 uppercase font-bold tracking-tighter">Target:</span>
               <select
                 value={config.targetLanguage}
                 onChange={(e) => setConfig({ ...config, targetLanguage: e.target.value as FashionLanguage })}
                 className="text-[10px] bg-fashion-50 border-none font-bold text-fashion-900 uppercase tracking-widest p-1 focus:ring-0 cursor-pointer hover:text-fashion-800"
               >
                 {FASHION_LANGUAGES.map(lang => <option key={lang} value={lang}>{lang}</option>)}
               </select>
            </div>
          </div>
          <div className="relative flex-grow">
            <div 
              className={`w-full h-full p-6 border border-fashion-200 bg-fashion-50/30 font-serif text-xl italic text-fashion-900 min-h-[300px] overflow-y-auto leading-relaxed shadow-inner ${isProcessing ? 'opacity-50' : 'opacity-100'}`}
            >
              {isProcessing ? (
                <div className="flex flex-col items-center justify-center h-full space-y-4">
                  <Loader2 className="w-8 h-8 animate-spin text-fashion-900" />
                  <p className="text-sm font-sans font-medium uppercase tracking-widest non-italic">{t.processing}</p>
                </div>
              ) : (
                translatedText || <span className="text-gray-300 not-italic font-sans text-sm">{t.translatedPlaceholder}</span>
              )}
            </div>
            
            {translatedText && !isProcessing && (
              <button
                onClick={copyToClipboard}
                className="absolute top-4 right-4 p-2 bg-white text-fashion-900 shadow-md hover:bg-fashion-50 transition-colors rounded-sm border border-fashion-100"
                title={t.copy}
              >
                {copied ? <Check className="w-4 h-4 text-green-600" /> : <Copy className="w-4 h-4" />}
              </button>
            )}
          </div>
        </div>
      </div>

      <div className="bg-white border border-gray-200 p-8 shadow-sm">
        <div className="flex flex-col md:flex-row items-center justify-between gap-8">
          <div className="flex items-center space-x-6">
            <div className="flex items-center">
               <button 
                 onClick={() => setConfig({ ...config, optimizeForAI: !config.optimizeForAI })}
                 className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none ${config.optimizeForAI ? 'bg-fashion-900' : 'bg-gray-200'}`}
               >
                 <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${config.optimizeForAI ? 'translate-x-6' : 'translate-x-1'}`} />
               </button>
               <div className="ml-3">
                  <p className="text-sm font-bold text-fashion-900">{t.optimizeLabel}</p>
                  <p className="text-xs text-gray-500">{t.optimizeDescription}</p>
               </div>
            </div>
          </div>

          <Button 
            onClick={handleTranslate} 
            isLoading={isProcessing} 
            className="w-full md:w-auto min-w-[240px]"
            icon={<ArrowRightLeft className="w-5 h-5" />}
          >
            {isProcessing ? t.processing : (language === 'de' ? 'Übersetzung Verfeinern' : 'Refine Translation')}
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
         <div className="p-6 bg-white border border-gray-100 rounded-sm">
            <div className="w-10 h-10 bg-blue-50 flex items-center justify-center rounded-full mb-4">
               <Globe className="w-5 h-5 text-blue-600" />
            </div>
            <h4 className="text-sm font-bold text-fashion-900 uppercase mb-2">Multilingual Lexicon</h4>
            <p className="text-xs text-gray-500 leading-relaxed">Specialized fashion terminology covering Italian tailoring, French couture, and Japanese avant-garde silhouettes.</p>
         </div>
         <div className="p-6 bg-white border border-gray-100 rounded-sm">
            <div className="w-10 h-10 bg-accent-gold/10 flex items-center justify-center rounded-full mb-4">
               <Sparkles className="w-5 h-5 text-accent-gold" />
            </div>
            <h4 className="text-sm font-bold text-fashion-900 uppercase mb-2">Prompt Engineering</h4>
            <p className="text-xs text-gray-500 leading-relaxed">Converts vague descriptions into high-fidelity AI prompts with architectural detail and material specificity.</p>
         </div>
         <div className="p-6 bg-white border border-gray-100 rounded-sm">
            <div className="w-10 h-10 bg-fashion-100 flex items-center justify-center rounded-full mb-4">
               <ArrowRightLeft className="w-5 h-5 text-fashion-900" />
            </div>
            <h4 className="text-sm font-bold text-fashion-900 uppercase mb-2">Technical CAD Logic</h4>
            <p className="text-xs text-gray-500 leading-relaxed">Understands technical garment construction including darts, seams, gussets, and bias cuts for blueprints.</p>
         </div>
      </div>
    </div>
  );
};
