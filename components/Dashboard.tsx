
import React, { useState, useEffect } from 'react';
import { Activity, Droplets, Thermometer, Sun, ChevronRight, AlertCircle, CheckCircle2, Sparkles, Loader2, MapPin, Wind, Check } from 'lucide-react';
import { Plant, HealthStatus } from '../types';
import { useLanguage } from '../App';
import { getWeatherUpdate } from '../services/gemini';

interface DashboardProps {
  plants: Plant[];
  setActiveTab: (view: any) => void;
  primaryColor: string;
  onWater: (plant: Plant) => void;
}

const Dashboard: React.FC<DashboardProps> = ({ plants, setActiveTab, primaryColor, onWater }) => {
  const { t } = useLanguage();
  const [weatherData, setWeatherData] = useState<{ text: string, loading: boolean, error: string | null }>({
    text: '',
    loading: true,
    error: null
  });
  const [wateringId, setWateringId] = useState<string | null>(null);

  const healthyCount = plants.filter(p => p.healthStatus === HealthStatus.HEALTHY).length;
  const issuesCount = plants.length - healthyCount;

  const savedProfile = localStorage.getItem('flora_profile');
  const profileName = savedProfile ? JSON.parse(savedProfile).name : "Master";

  const accentColor = primaryColor.replace('bg-', 'text-');
  const lightBgColor = primaryColor.replace('bg-', 'bg-').replace('600', '50');

  useEffect(() => {
    const fetchWeather = async () => {
      if (!navigator.geolocation) {
        setWeatherData(prev => ({ ...prev, loading: false, error: "Geolocation not supported" }));
        return;
      }

      navigator.geolocation.getCurrentPosition(async (position) => {
        try {
          const { latitude, longitude } = position.coords;
          const weatherText = await getWeatherUpdate(latitude, longitude);
          setWeatherData({ text: weatherText || '', loading: false, error: null });
        } catch (err) {
          console.error("Weather fetch error:", err);
          setWeatherData(prev => ({ ...prev, loading: false, error: "Failed to fetch weather" }));
        }
      }, (err) => {
        console.error("Geolocation error:", err);
        setWeatherData(prev => ({ ...prev, loading: false, error: "Location access denied" }));
      });
    };

    fetchWeather();
  }, []);

  const handleQuickWater = (plant: Plant) => {
    setWateringId(plant.id);
    const now = new Date();
    const next = new Date();
    next.setDate(now.getDate() + 7); // Simple +7 default for quick water

    onWater({
      ...plant,
      lastWatered: now.toISOString(),
      nextWatering: next.toISOString()
    });

    setTimeout(() => setWateringId(null), 2000);
  };

  const extractTemp = (text: string) => {
    const match = text.match(/(-?\d+)\s*°C/);
    return match ? match[1] + "°C" : "--°C";
  };

  const extractHumidity = (text: string) => {
    const match = text.match(/(\d+)\s*%/);
    return match ? match[1] + "%" : "--%";
  };

  const extractCondition = (text: string) => {
    const conditions = ["Sunny", "Rainy", "Cloudy", "Clear", "Overcast", "Mist", "Fog", "Thunderstorm", "Partly Cloudy"];
    for (const cond of conditions) {
      if (text.toLowerCase().includes(cond.toLowerCase())) return cond;
    }
    return "Variable";
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h3 className="text-3xl font-black text-slate-800 tracking-tight flex items-center gap-3">
            Hello, {profileName}! <Sparkles className={`w-6 h-6 ${accentColor}`} />
          </h3>
          <p className="text-slate-500 mt-1 font-medium">Your garden looks extra green today.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className={`${primaryColor} p-8 rounded-[2.5rem] text-white shadow-2xl opacity-90 relative overflow-hidden group hover:scale-[1.02] transition-all duration-500`}>
          <div className="relative z-10">
            <p className="text-white/70 text-xs font-bold uppercase tracking-widest mb-2">{t('total_collection')}</p>
            <h3 className="text-5xl font-black">{plants.length}</h3>
            <p className="mt-6 text-[10px] font-bold bg-white/20 w-fit px-3 py-1.5 rounded-full uppercase">Green Finger Level Up</p>
          </div>
          <Leaf className="absolute -bottom-8 -right-8 w-40 h-40 text-white/10 rotate-12 group-hover:rotate-45 transition-transform duration-700" />
        </div>

        <div className="bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-sm flex flex-col justify-between hover:shadow-xl transition-shadow">
          <div className="flex items-center justify-between">
            <p className="text-slate-500 text-xs font-bold uppercase tracking-widest">{t('healthy_plants')}</p>
            <CheckCircle2 className={`w-6 h-6 ${accentColor}`} />
          </div>
          <h3 className="text-5xl font-black text-slate-800">{healthyCount}</h3>
          <div className="w-full bg-slate-100 h-3 rounded-full mt-6 overflow-hidden">
            <div className={`${primaryColor} h-full rounded-full transition-all duration-1000`} style={{ width: `${(healthyCount / (plants.length || 1)) * 100}%` }}></div>
          </div>
        </div>

        <div className="bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-sm flex flex-col justify-between hover:shadow-xl transition-shadow">
          <div className="flex items-center justify-between">
            <p className="text-slate-500 text-xs font-bold uppercase tracking-widest">{t('issues_detected')}</p>
            <AlertCircle className="text-amber-500 w-6 h-6" />
          </div>
          <h3 className="text-5xl font-black text-slate-800">{issuesCount}</h3>
          <p className="text-xs text-slate-400 mt-6 font-medium">Next check-up in 48 hours</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between mb-2 px-2">
            <h4 className="text-xl font-bold text-slate-800">{t('care_tasks_today')}</h4>
            <button 
              onClick={() => setActiveTab('calendar')}
              className={`${accentColor} text-sm font-bold hover:underline flex items-center gap-1`}
            >
              View Calendar <ChevronRight className="w-4 h-4" />
            </button>
          </div>
          
          <div className="space-y-4">
            {plants.length === 0 ? (
              <div className="bg-white border-2 border-dashed border-slate-100 rounded-[2.5rem] p-12 text-center">
                <Leaf className="w-16 h-16 text-slate-200 mx-auto mb-6" />
                <p className="text-slate-500 font-bold mb-6">Your plant collection is empty.</p>
                <button onClick={() => setActiveTab('identify')} className={`px-8 py-3 ${primaryColor} text-white rounded-2xl font-black shadow-lg hover:opacity-90 transition-all`}>Add Your First Plant</button>
              </div>
            ) : (
              plants.slice(0, 3).map((plant) => (
                <div key={plant.id} className="bg-white p-5 rounded-3xl border border-slate-100 flex items-center gap-5 hover:shadow-lg transition-shadow cursor-pointer group">
                  <div className="w-20 h-20 rounded-2xl overflow-hidden shadow-inner">
                    <img src={plant.imageUrl} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" />
                  </div>
                  <div className="flex-1">
                    <h5 className="font-bold text-slate-800 text-lg">{plant.commonName}</h5>
                    <p className="text-sm text-slate-500 font-medium">Needs watering soon • {plant.careGuide?.light || 'Moderate light'}</p>
                  </div>
                  <button 
                    onClick={(e) => { e.stopPropagation(); handleQuickWater(plant); }}
                    className={`${wateringId === plant.id ? 'bg-emerald-500 text-white' : `${lightBgColor} ${accentColor} hover:${primaryColor} hover:text-white`} w-12 h-12 rounded-2xl flex items-center justify-center transition-all shadow-sm`}
                  >
                    {wateringId === plant.id ? <Check className="w-6 h-6 animate-in zoom-in" /> : <Droplets className="w-6 h-6" />}
                  </button>
                </div>
              ))
            )}
          </div>
        </div>

        <div className="space-y-4">
          <h4 className="text-xl font-bold text-slate-800 px-2">{t('garden_environment')}</h4>
          <div className="bg-slate-900 text-white p-8 rounded-[2.5rem] relative overflow-hidden shadow-2xl min-h-[300px] flex flex-col justify-center">
            {weatherData.loading ? (
              <div className="flex flex-col items-center justify-center space-y-4">
                <Loader2 className="w-10 h-10 text-emerald-400 animate-spin" />
                <p className="text-slate-400 text-sm font-bold animate-pulse">Detecting Location...</p>
              </div>
            ) : weatherData.error ? (
              <div className="text-center space-y-4">
                <MapPin className="w-10 h-10 text-slate-600 mx-auto" />
                <p className="text-slate-400 text-sm">{weatherData.error}</p>
                <button onClick={() => window.location.reload()} className="text-xs font-bold text-emerald-400 hover:underline">Retry</button>
              </div>
            ) : (
              <div className="relative z-10 space-y-8 animate-in fade-in zoom-in">
                <div className="grid grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <div className="w-10 h-10 bg-slate-800 rounded-xl flex items-center justify-center"><Sun className="w-5 h-5 text-amber-400" /></div>
                    <p className="text-slate-400 text-[10px] font-bold uppercase tracking-widest">Condition</p>
                    <p className="font-black text-lg truncate">{extractCondition(weatherData.text)}</p>
                  </div>
                  <div className="space-y-2">
                    <div className="w-10 h-10 bg-slate-800 rounded-xl flex items-center justify-center"><Droplets className="w-5 h-5 text-blue-400" /></div>
                    <p className="text-slate-400 text-[10px] font-bold uppercase tracking-widest">Humidity</p>
                    <p className="font-black text-lg">{extractHumidity(weatherData.text)}</p>
                  </div>
                </div>
                <div className="pt-6 border-t border-slate-800 flex items-center gap-6">
                  <div className="w-16 h-16 bg-slate-800 rounded-2xl flex items-center justify-center"><Thermometer className="w-8 h-8 text-red-400" /></div>
                  <div>
                    <p className="text-slate-400 text-[10px] font-bold uppercase tracking-widest leading-none mb-2">Current Temp</p>
                    <p className="text-4xl font-black">{extractTemp(weatherData.text)}</p>
                  </div>
                </div>
                <p className="text-[9px] text-slate-500 italic mt-4 line-clamp-2">{weatherData.text}</p>
              </div>
            )}
            <div className={`${primaryColor.replace('bg-', 'bg-').replace('600', '500')}/10 absolute top-0 right-0 w-48 h-48 blur-3xl rounded-full -mr-20 -mt-20`}></div>
          </div>
        </div>
      </div>
    </div>
  );
};

const Leaf: React.FC<{ className?: string }> = ({ className }) => (
  <svg className={className} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10Z"/><path d="M2 21c0-3 1.85-5.36 5.08-6C10.9 14.36 12 14 15 12c-2 3-2.36 4.1-3 7.08-0.64 3.23-3 5.08-6 5.08Z"/>
  </svg>
);

export default Dashboard;
