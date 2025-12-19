import React, { useState } from 'react';
import { Globe, Palette, Check, Sparkles, ShieldCheck, BrainCircuit, X, ChevronRight, FileText, Save } from 'lucide-react';
import { useLanguage } from '../App';

interface SettingsProps {
  currentTheme: string;
  onThemeChange: (theme: string) => void;
  primaryColor: string;
}

const Settings: React.FC<SettingsProps> = ({ currentTheme, onThemeChange, primaryColor }) => {
  const { lang, setLang, t } = useLanguage();
  const [modalType, setModalType] = useState<'data' | 'ai' | null>(null);
  const [pendingLang, setPendingLang] = useState(lang);
  const [pendingTheme, setPendingTheme] = useState(currentTheme);
  const [isApplying, setIsApplying] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);

  const themes = [
    { id: 'emerald', color: 'bg-emerald-600', label: 'Emerald' },
    { id: 'ocean', color: 'bg-blue-600', label: 'Ocean' },
    { id: 'blossom', color: 'bg-rose-600', label: 'Blossom' },
    { id: 'twilight', color: 'bg-indigo-600', label: 'Twilight' },
  ];

  const languages = [
    { id: 'en', label: 'English' },
    { id: 'es', label: 'Español' },
    { id: 'fr', label: 'Français' },
    { id: 'pt', label: 'Português' },
    { id: 'ru', label: 'Русский' },
    { id: 'ar', label: 'العربية' },
    { id: 'ja', label: '日本語' },
    { id: 'ko', label: '한국어' },
    { id: 'zh', label: '简体中文' },
    { id: 'ms', label: 'Bahasa Melayu' },
    { id: 'ta', label: 'தமிழ்' }
  ];

  const handleApply = () => {
    setIsApplying(true);
    // Simulate a brief delay for persistence
    setTimeout(() => {
      onThemeChange(pendingTheme);
      setLang(pendingLang as any);
      setIsApplying(false);
      setShowSuccess(true);
      setTimeout(() => setShowSuccess(false), 3000);
    }, 600);
  };

  const hasChanges = pendingLang !== lang || pendingTheme !== currentTheme;

  const renderModalContent = () => {
    if (modalType === 'data') {
      return (
        <div className="space-y-6">
          <section>
            <h5 className="font-bold text-slate-800 mb-2">1. Your Privacy Matters</h5>
            <p className="text-slate-600 text-sm leading-relaxed">FloraAI is committed to protecting the privacy of our users. We only collect data that is necessary to provide you with the best plant identification and care experience.</p>
          </section>
          <section>
            <h5 className="font-bold text-slate-800 mb-2">2. Camera & Image Data</h5>
            <p className="text-slate-600 text-sm leading-relaxed">Images sent for identification are processed using the Google Gemini API. These images are used solely for identifying the plant and diagnosing issues. We do not store your photos on our long-term servers without your explicit consent.</p>
          </section>
          <section>
            <h5 className="font-bold text-slate-800 mb-2">3. Geolocation Data</h5>
            <p className="text-slate-600 text-sm leading-relaxed">We use your geolocation to fetch real-time weather and environmental data to help you care for your plants. This data is processed locally and via Google Search, and we do not track your movement or store location history.</p>
          </section>
          <section>
            <h5 className="font-bold text-slate-800 mb-2">4. Data Ownership</h5>
            <p className="text-slate-600 text-sm leading-relaxed">You own your data. You can delete your plant collection and profile at any time, which will remove all associated records from your local browser storage.</p>
          </section>
        </div>
      );
    }

    return (
      <div className="space-y-6">
        <section>
          <h5 className="font-bold text-slate-800 mb-2">1. Powered by Advanced AI</h5>
          <p className="text-slate-600 text-sm leading-relaxed">FloraAI utilizes Google's Gemini models for botanical analysis. While highly accurate, AI can occasionally provide incorrect identifications or diagnoses.</p>
        </section>
        <section>
          <h5 className="font-bold text-slate-800 mb-2">2. Not a Professional Substitute</h5>
          <p className="text-slate-600 text-sm leading-relaxed">The advice provided by FloraAI is for informational purposes only. For rare, valuable, or edible plants, always consult a certified horticulturist or botanical expert.</p>
        </section>
        <section>
          <h5 className="font-bold text-slate-800 mb-2">3. Safety Warning</h5>
          <p className="text-slate-600 text-sm leading-relaxed">Never ingest or handle a plant based solely on an AI identification. Some plants are highly toxic and can cause severe reactions. Always verify through multiple sources.</p>
        </section>
        <section>
          <h5 className="font-bold text-slate-800 mb-2">4. Continuous Learning</h5>
          <p className="text-slate-600 text-sm leading-relaxed">Our AI models are constantly being updated with new botanical research. We strive for the highest level of trust and scientific accuracy in every interaction.</p>
        </section>
      </div>
    );
  };

  return (
    <div className="max-w-3xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500 pb-20">
      <div className="flex items-center justify-between">
        <div className="space-y-1">
          <h3 className="text-2xl font-bold text-slate-800">{t('settings')}</h3>
          <p className="text-slate-500">{t('theme_desc')}</p>
        </div>
        {showSuccess && (
          <div className="flex items-center gap-2 text-emerald-600 font-bold animate-in fade-in zoom-in">
            <Check className="w-5 h-5" /> {t('link_copied').replace('Link', 'Settings')}
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 gap-6">
        {/* Language Section */}
        <div className="bg-white p-8 rounded-[2rem] border border-slate-100 shadow-sm space-y-6">
          <div className="flex items-center gap-4">
            <div className={`p-3 rounded-2xl ${primaryColor.replace('bg-', 'bg-').replace('600', '50')} ${primaryColor.replace('bg-', 'text-')}`}>
              <Globe className="w-6 h-6" />
            </div>
            <div>
              <h4 className="font-bold text-slate-800">{t('language')}</h4>
              <p className="text-xs text-slate-500">{t('lang_desc')}</p>
            </div>
          </div>
          
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
            {languages.map((l) => (
              <button
                key={l.id}
                onClick={() => setPendingLang(l.id as any)}
                className={`p-4 rounded-2xl border-2 transition-all text-xs font-bold ${pendingLang === l.id ? `${primaryColor.replace('bg-', 'border-')} ${primaryColor.replace('bg-', 'bg-').replace('600', '50')} ${primaryColor.replace('bg-', 'text-')}` : 'border-slate-50 bg-slate-50 text-slate-500 hover:border-slate-200'}`}
              >
                {l.label}
              </button>
            ))}
          </div>
        </div>

        {/* Theme Section */}
        <div className="bg-white p-8 rounded-[2rem] border border-slate-100 shadow-sm space-y-6">
          <div className="flex items-center gap-4">
            <div className={`p-3 rounded-2xl ${primaryColor.replace('bg-', 'bg-').replace('600', '50')} ${primaryColor.replace('bg-', 'text-')}`}>
              <Palette className="w-6 h-6" />
            </div>
            <div>
              <h4 className="font-bold text-slate-800">{t('theme')}</h4>
              <p className="text-xs text-slate-500">{t('theme_desc')}</p>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {themes.map((theme) => (
              <button
                key={theme.id}
                onClick={() => setPendingTheme(theme.id)}
                className={`group relative flex flex-col items-center gap-3 p-4 rounded-3xl border-2 transition-all ${pendingTheme === theme.id ? `${primaryColor.replace('bg-', 'border-')} bg-slate-50` : 'border-transparent hover:bg-slate-50'}`}
              >
                <div className={`w-12 h-12 rounded-full ${theme.color} shadow-lg flex items-center justify-center transition-transform group-hover:scale-110`}>
                  {pendingTheme === theme.id && <Check className="w-6 h-6 text-white" />}
                </div>
                <span className={`text-xs font-bold ${pendingTheme === theme.id ? primaryColor.replace('bg-', 'text-') : 'text-slate-500'}`}>
                  {theme.label}
                </span>
              </button>
            ))}
          </div>
        </div>

        {/* Apply Button */}
        <div className="sticky bottom-4 z-50 animate-in slide-in-from-bottom-2 duration-500">
           <button 
            disabled={!hasChanges || isApplying}
            onClick={handleApply}
            className={`w-full py-5 rounded-3xl font-black text-white shadow-2xl transition-all flex items-center justify-center gap-3 ${
              hasChanges 
                ? `${primaryColor} hover:opacity-90 hover:scale-[1.01] active:scale-95` 
                : 'bg-slate-300 cursor-not-allowed'
            }`}
           >
             {isApplying ? (
               <div className="flex items-center gap-2">
                 <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                 <span>Applying...</span>
               </div>
             ) : (
               <>
                 <Save className="w-6 h-6" />
                 <span>{t('apply_settings')}</span>
               </>
             )}
           </button>
        </div>

        {/* Trust & Transparency Section */}
        <div className="bg-white p-8 rounded-[2rem] border border-slate-100 shadow-sm space-y-6">
          <div className="flex items-center gap-4">
            <div className={`p-3 rounded-2xl bg-amber-50 text-amber-600`}>
              <ShieldCheck className="w-6 h-6" />
            </div>
            <div>
              <h4 className="font-bold text-slate-800">{t('transparency')}</h4>
              <p className="text-xs text-slate-500">{t('transparency_desc')}</p>
            </div>
          </div>

          <div className="space-y-3">
            <button 
              onClick={() => setModalType('data')}
              className="w-full flex items-center justify-between p-5 bg-slate-50 rounded-2xl border border-slate-100 hover:bg-slate-100 transition-all group"
            >
              <div className="flex items-center gap-4">
                <FileText className="w-5 h-5 text-slate-400 group-hover:text-amber-600" />
                <span className="text-sm font-bold text-slate-700">{t('view_data_policy')}</span>
              </div>
              <ChevronRight className={`w-4 h-4 text-slate-300 ${lang === 'ar' ? 'rotate-180' : ''}`} />
            </button>

            <button 
              onClick={() => setModalType('ai')}
              className="w-full flex items-center justify-between p-5 bg-slate-50 rounded-2xl border border-slate-100 hover:bg-slate-100 transition-all group"
            >
              <div className="flex items-center gap-4">
                <BrainCircuit className="w-5 h-5 text-slate-400 group-hover:text-blue-600" />
                <span className="text-sm font-bold text-slate-700">{t('view_ai_guidelines')}</span>
              </div>
              <ChevronRight className={`w-4 h-4 text-slate-300 ${lang === 'ar' ? 'rotate-180' : ''}`} />
            </button>
          </div>
        </div>
      </div>

      {/* Policy Modal */}
      {modalType && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-white w-full max-w-lg rounded-[2.5rem] shadow-2xl overflow-hidden animate-in zoom-in duration-300 flex flex-col max-h-[90vh]">
            <div className="px-8 py-6 border-b border-slate-100 flex items-center justify-between sticky top-0 bg-white z-10">
              <div className="flex items-center gap-3">
                {modalType === 'data' ? <ShieldCheck className="w-6 h-6 text-amber-600" /> : <BrainCircuit className="w-6 h-6 text-blue-600" />}
                <h4 className="font-black text-slate-800">{t(modalType === 'data' ? 'view_data_policy' : 'view_ai_guidelines')}</h4>
              </div>
              <button onClick={() => setModalType(null)} className="p-2 hover:bg-slate-100 rounded-full transition-colors">
                <X className="w-5 h-5 text-slate-400" />
              </button>
            </div>
            <div className="p-8 overflow-y-auto custom-scrollbar">
              {renderModalContent()}
            </div>
            <div className="px-8 py-6 border-t border-slate-50 bg-slate-50/50 flex justify-end">
              <button 
                onClick={() => setModalType(null)} 
                className="px-6 py-2 bg-slate-800 text-white text-sm font-bold rounded-xl hover:bg-slate-700 transition-colors"
              >
                {t('close')}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Settings;