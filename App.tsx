import React, { useState, useEffect, createContext, useContext } from 'react';
import { 
  Home, Search, Calendar, Users, User, PlusCircle, Leaf, Globe, 
  Menu as MenuIcon, X, Settings as SettingsIcon, LogOut, ChevronRight, Layout, Palette, MessageSquareText, ShieldCheck
} from 'lucide-react';
import Dashboard from './components/Dashboard';
import PlantCollection from './components/PlantCollection';
import IdentifyPlant from './components/IdentifyPlant';
import CareCalendar from './components/CareCalendar';
import Community from './components/Community';
import Profile from './components/Profile';
import Settings from './components/Settings';
import Chat from './components/Chat';
import { Plant } from './types';
import { translations } from './translations';

type Language = 'en' | 'ms' | 'zh' | 'ta' | 'ja' | 'ko' | 'fr' | 'ru' | 'pt' | 'es' | 'ar';
type Theme = 'emerald' | 'ocean' | 'blossom' | 'twilight';
type View = 'dashboard' | 'plants' | 'identify' | 'calendar' | 'community' | 'profile' | 'settings' | 'assistant';

interface UserProfile {
  name: string;
  level: string;
  bio: string;
  avatar: string;
}

interface LanguageContextType {
  lang: Language;
  setLang: (lang: Language) => void;
  t: (key: string) => string;
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export const useLanguage = () => {
  const context = useContext(LanguageContext);
  if (!context) throw new Error("useLanguage must be used within LanguageProvider");
  return context;
};

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<View>('dashboard');
  
  const [plants, setPlants] = useState<Plant[]>(() => {
    try {
      const saved = localStorage.getItem('flora_plants');
      return saved ? JSON.parse(saved) : [];
    } catch (e) {
      console.error("Failed to load plants from storage", e);
      return [];
    }
  });

  const [lang, setLang] = useState<Language>(() => 
    (localStorage.getItem('flora_lang') as Language) || 'en'
  );

  const [theme, setTheme] = useState<Theme>(() => 
    (localStorage.getItem('flora_theme') as Theme) || 'emerald'
  );

  const [userProfile, setUserProfile] = useState<UserProfile>(() => {
    try {
      const saved = localStorage.getItem('flora_profile');
      return saved ? JSON.parse(saved) : {
        name: "Garden Master",
        level: "Intermediate",
        bio: "I love watching my urban jungle grow!",
        avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=Jasper"
      };
    } catch (e) {
      return {
        name: "Garden Master",
        level: "Intermediate",
        bio: "I love watching my urban jungle grow!",
        avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=Jasper"
      };
    }
  });

  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);

  const isRtl = lang === 'ar';

  useEffect(() => {
    try {
      localStorage.setItem('flora_plants', JSON.stringify(plants));
    } catch (e) {
      console.warn("Storage quota exceeded. Some data may not persist.", e);
    }
  }, [plants]);

  useEffect(() => {
    localStorage.setItem('flora_lang', lang);
    document.documentElement.dir = isRtl ? 'rtl' : 'ltr';
    document.documentElement.lang = lang;
  }, [lang, isRtl]);

  useEffect(() => {
    localStorage.setItem('flora_theme', theme);
  }, [theme]);

  useEffect(() => {
    try {
      localStorage.setItem('flora_profile', JSON.stringify(userProfile));
    } catch (e) {
      console.warn("Profile could not be saved to storage", e);
    }
  }, [userProfile]);

  const addPlant = (newPlant: Plant) => {
    setPlants(prev => [...prev, newPlant]);
  };

  const removePlant = (id: string) => {
    setPlants(prev => prev.filter(p => p.id !== id));
  };

  const updatePlant = (updatedPlant: Plant) => {
    setPlants(prev => prev.map(p => p.id === updatedPlant.id ? updatedPlant : p));
  };

  const t = (key: string) => translations[lang]?.[key] || translations['en'][key] || key;

  const navigateTo = (view: View) => {
    setActiveTab(view);
    setIsMenuOpen(false);
    setIsProfileOpen(false);
  };

  const getThemeClasses = () => {
    switch (theme) {
      case 'ocean': return { bg: 'bg-blue-600', sidebar: 'bg-blue-800', border: 'border-blue-500', text: 'text-blue-600', shadow: 'shadow-blue-100' };
      case 'blossom': return { bg: 'bg-rose-600', sidebar: 'bg-rose-800', border: 'border-rose-500', text: 'text-rose-600', shadow: 'shadow-rose-100' };
      case 'twilight': return { bg: 'bg-indigo-600', sidebar: 'bg-indigo-800', border: 'border-indigo-500', text: 'text-indigo-600', shadow: 'shadow-indigo-100' };
      default: return { bg: 'bg-emerald-600', sidebar: 'bg-emerald-800', border: 'border-emerald-500', text: 'text-emerald-600', shadow: 'shadow-emerald-100' };
    }
  };

  const currentTheme = getThemeClasses();

  const renderContent = () => {
    switch (activeTab) {
      case 'dashboard': return <Dashboard plants={plants} setActiveTab={setActiveTab} primaryColor={currentTheme.bg} onWater={(p) => updatePlant(p)} />;
      case 'plants': return <PlantCollection plants={plants} onRemove={removePlant} onUpdate={updatePlant} primaryColor={currentTheme.bg} />;
      case 'identify': return <IdentifyPlant onSave={addPlant} primaryColor={currentTheme.bg} />;
      case 'calendar': return <CareCalendar plants={plants} primaryColor={currentTheme.bg} onCompleteTask={(p) => updatePlant(p)} />;
      case 'community': return <Community primaryColor={currentTheme.bg} />;
      case 'assistant': return <Chat primaryColor={currentTheme.bg} />;
      case 'profile': return <Profile profile={userProfile} onSave={setUserProfile} />;
      case 'settings': return <Settings currentTheme={theme} onThemeChange={(t) => setTheme(t as Theme)} primaryColor={currentTheme.bg} />;
      default: return <Dashboard plants={plants} setActiveTab={setActiveTab} primaryColor={currentTheme.bg} onWater={(p) => updatePlant(p)} />;
    }
  };

  return (
    <LanguageContext.Provider value={{ lang, setLang, t }}>
      <div dir={isRtl ? 'rtl' : 'ltr'} className="flex h-screen bg-slate-50 text-slate-900 overflow-hidden relative">
        <aside className={`hidden lg:flex flex-col w-72 ${currentTheme.sidebar} text-white p-8 transition-colors duration-500`}>
          <div className="flex items-center gap-3 mb-12">
            <div className="bg-white/10 p-2 rounded-xl">
              <Leaf className="w-8 h-8 text-white" />
            </div>
            <h1 className="text-2xl font-bold tracking-tight">FloraAI</h1>
          </div>
          <nav className="flex-1 space-y-2">
            <NavItem icon={<Home />} label={t('dashboard')} active={activeTab === 'dashboard'} onClick={() => navigateTo('dashboard')} isRtl={isRtl} />
            <NavItem icon={<MessageSquareText />} label={t('assistant')} active={activeTab === 'assistant'} onClick={() => navigateTo('assistant')} isRtl={isRtl} />
            <NavItem icon={<Search />} label={t('identify')} active={activeTab === 'identify'} onClick={() => navigateTo('identify')} isRtl={isRtl} />
            <NavItem icon={<Layout />} label={t('plants')} active={activeTab === 'plants'} onClick={() => navigateTo('plants')} isRtl={isRtl} />
            <NavItem icon={<Calendar />} label={t('calendar')} active={activeTab === 'calendar'} onClick={() => navigateTo('calendar')} isRtl={isRtl} />
            <NavItem icon={<Users />} label={t('community')} active={activeTab === 'community'} onClick={() => navigateTo('community')} isRtl={isRtl} />
          </nav>
          <div className="mt-auto space-y-4">
             <div className="pt-4 border-t border-white/10">
                <NavItem icon={<SettingsIcon />} label={t('settings')} active={activeTab === 'settings'} onClick={() => navigateTo('settings')} isRtl={isRtl} />
             </div>
            <div className="bg-white/10 p-4 rounded-2xl border border-white/5">
              <div className="flex items-center gap-3">
                <img src={userProfile.avatar} className="w-10 h-10 rounded-full bg-white/20" alt="Avatar" />
                <div className="overflow-hidden">
                  <p className="font-bold text-sm truncate">{userProfile.name}</p>
                  <p className="text-[10px] opacity-70 uppercase tracking-wider">{userProfile.level}</p>
                </div>
              </div>
            </div>
          </div>
        </aside>

        {isMenuOpen && (
          <div className="lg:hidden fixed inset-0 z-[100] bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-300">
            <div className={`absolute ${isRtl ? 'left-0' : 'right-0'} top-0 h-full w-[80%] max-w-sm ${currentTheme.sidebar} text-white p-8 shadow-2xl animate-in ${isRtl ? 'slide-in-from-left' : 'slide-in-from-right'} duration-300`}>
              <button onClick={() => setIsMenuOpen(false)} className={`absolute top-6 ${isRtl ? 'left-6' : 'right-6'} p-2 bg-white/10 rounded-xl`}>
                <X className="w-6 h-6" />
              </button>
              <div className="flex items-center gap-3 mb-12">
                <Leaf className="w-8 h-8" />
                <h1 className="text-2xl font-bold">FloraAI</h1>
              </div>
              <nav className="space-y-1">
                <NavItem icon={<Home />} label={t('dashboard')} active={activeTab === 'dashboard'} onClick={() => navigateTo('dashboard')} isRtl={isRtl} />
                <NavItem icon={<MessageSquareText />} label={t('assistant')} active={activeTab === 'assistant'} onClick={() => navigateTo('assistant')} isRtl={isRtl} />
                <NavItem icon={<Search />} label={t('identify')} active={activeTab === 'identify'} onClick={() => navigateTo('identify')} isRtl={isRtl} />
                <NavItem icon={<Layout />} label={t('plants')} active={activeTab === 'plants'} onClick={() => navigateTo('plants')} isRtl={isRtl} />
                <NavItem icon={<Calendar />} label={t('calendar')} active={activeTab === 'calendar'} onClick={() => navigateTo('calendar')} isRtl={isRtl} />
                <NavItem icon={<Users />} label={t('community')} active={activeTab === 'community'} onClick={() => navigateTo('community')} isRtl={isRtl} />
                <div className="my-4 border-t border-white/10"></div>
                <NavItem icon={<User />} label={t('profile')} active={activeTab === 'profile'} onClick={() => navigateTo('profile')} isRtl={isRtl} />
                <NavItem icon={<SettingsIcon />} label={t('settings')} active={activeTab === 'settings'} onClick={() => navigateTo('settings')} isRtl={isRtl} />
              </nav>
            </div>
          </div>
        )}

        <main className="flex-1 flex flex-col overflow-hidden">
          <header className="h-20 bg-white border-b flex items-center justify-between px-6 md:px-10 sticky top-0 z-50">
            <div className="flex items-center gap-4">
              <button onClick={() => setIsMenuOpen(true)} className="lg:hidden p-2 text-slate-500 hover:bg-slate-50 rounded-xl">
                <MenuIcon className="w-6 h-6" />
              </button>
              <h2 className="text-xl font-bold text-slate-700 md:block">
                {t(activeTab)}
              </h2>
            </div>
            <div className="flex items-center gap-4">
              <div className="relative">
                <button 
                  onClick={() => setIsProfileOpen(!isProfileOpen)}
                  className={`flex items-center gap-3 p-1 ${isRtl ? 'pl-3' : 'pr-3'} hover:bg-slate-50 rounded-full transition-colors border border-transparent hover:border-slate-100`}
                >
                  <div className={`w-10 h-10 rounded-full ${currentTheme.bg.replace('600', '50')} border-2 border-white overflow-hidden shadow-sm`}>
                    <img src={userProfile.avatar} alt="Avatar" />
                  </div>
                  <div className={`hidden sm:block ${isRtl ? 'text-right' : 'text-left'}`}>
                    <p className="text-xs font-bold text-slate-800 leading-none">{userProfile.name}</p>
                    <p className="text-[10px] text-slate-400 font-medium">{userProfile.level}</p>
                  </div>
                </button>
                {isProfileOpen && (
                  <div className={`absolute ${isRtl ? 'left-0' : 'right-0'} mt-3 w-56 bg-white rounded-2xl shadow-2xl border border-slate-100 py-2 animate-in fade-in zoom-in duration-200`}>
                    <button onClick={() => navigateTo('profile')} className={`w-full flex items-center gap-3 px-4 py-3 text-sm text-slate-600 hover:bg-slate-50 transition-colors ${isRtl ? 'flex-row-reverse text-right' : 'text-left'}`}>
                      <User className="w-4 h-4" /> {t('profile')}
                    </button>
                    <button onClick={() => navigateTo('settings')} className={`w-full flex items-center gap-3 px-4 py-3 text-sm text-slate-600 hover:bg-slate-50 transition-colors ${isRtl ? 'flex-row-reverse text-right' : 'text-left'}`}>
                      <SettingsIcon className="w-4 h-4" /> {t('settings')}
                    </button>
                    <div className="my-1 border-t border-slate-50"></div>
                    <button className={`w-full flex items-center gap-3 px-4 py-3 text-sm text-red-500 hover:bg-red-50 transition-colors ${isRtl ? 'flex-row-reverse text-right' : 'text-left'}`}>
                      <LogOut className="w-4 h-4" /> Sign Out
                    </button>
                  </div>
                )}
              </div>
            </div>
          </header>
          <div className="flex-1 overflow-y-auto p-4 md:p-8 relative">
            {renderContent()}
            
            {/* Global Production Footer */}
            <footer className="mt-12 py-8 border-t border-slate-200 flex flex-col md:flex-row items-center justify-between gap-4 text-slate-400">
               <div className="flex items-center gap-2">
                 <ShieldCheck className="w-4 h-4" />
                 <span className="text-[10px] font-bold uppercase tracking-[0.2em]">Secured by FloraAI v1.0.4</span>
               </div>
               <div className="flex gap-6 text-[10px] font-bold uppercase tracking-widest">
                 <button onClick={() => navigateTo('settings')} className="hover:text-slate-600 transition-colors">Privacy Policy</button>
                 <button onClick={() => navigateTo('settings')} className="hover:text-slate-600 transition-colors">Terms of Use</button>
                 <span>© 2025 FloraAI Global</span>
               </div>
            </footer>
          </div>
        </main>
      </div>
    </LanguageContext.Provider>
  );
};

const NavItem: React.FC<{ icon: React.ReactNode, label: string, active: boolean, onClick: () => void, isRtl?: boolean }> = ({ icon, label, active, onClick, isRtl }) => (
  <button 
    onClick={onClick}
    className={`w-full flex items-center justify-between px-5 py-3.5 rounded-2xl transition-all group ${active ? 'bg-white/10 text-white shadow-lg' : 'text-white/70 hover:bg-white/5 hover:text-white'} ${isRtl ? 'flex-row-reverse' : ''}`}
  >
    <div className={`flex items-center gap-3 ${isRtl ? 'flex-row-reverse' : ''}`}>
      {React.cloneElement(icon as React.ReactElement, { className: 'w-5 h-5' })}
      <span className="font-bold text-sm">{label}</span>
    </div>
    {active && <ChevronRight className={`w-4 h-4 opacity-70 ${isRtl ? 'rotate-180' : ''}`} />}
  </button>
);

export default App;
