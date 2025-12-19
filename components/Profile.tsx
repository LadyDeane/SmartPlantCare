
import React, { useState } from 'react';
import { User, Shield, BookOpen, Camera, Save, Check } from 'lucide-react';
import { useLanguage } from '../App';

interface UserProfile {
  name: string;
  level: string;
  bio: string;
  avatar: string;
}

interface ProfileProps {
  profile: UserProfile;
  onSave: (profile: UserProfile) => void;
}

const Profile: React.FC<ProfileProps> = ({ profile, onSave }) => {
  const { t } = useLanguage();
  const [formData, setFormData] = useState<UserProfile>(profile);
  const [showSaved, setShowSaved] = useState(false);

  const avatars = [
    "https://api.dicebear.com/7.x/avataaars/svg?seed=Felix",
    "https://api.dicebear.com/7.x/avataaars/svg?seed=Aiden",
    "https://api.dicebear.com/7.x/avataaars/svg?seed=Aneka",
    "https://api.dicebear.com/7.x/avataaars/svg?seed=Jasper",
  ];

  const handleSave = () => {
    onSave(formData);
    setShowSaved(true);
    setTimeout(() => setShowSaved(false), 3000);
  };

  return (
    <div className="max-w-3xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex items-center justify-between">
        <h3 className="text-2xl font-bold text-slate-800">{t('profile')}</h3>
        {showSaved && (
          <div className="flex items-center gap-2 text-emerald-600 font-bold animate-bounce">
            <Check className="w-5 h-5" /> Saved!
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {/* Avatar Selection */}
        <div className="md:col-span-1 space-y-4">
          <div className="bg-white p-6 rounded-[2rem] border border-slate-100 shadow-sm flex flex-col items-center">
            <div className="w-32 h-32 rounded-full border-4 border-emerald-100 p-1 mb-6">
              <img src={formData.avatar} alt="Current Avatar" className="w-full h-full rounded-full bg-slate-50" />
            </div>
            <p className="text-xs font-bold text-slate-400 uppercase mb-4">Choose Avatar</p>
            <div className="grid grid-cols-2 gap-2">
              {avatars.map((av) => (
                <button 
                  key={av}
                  onClick={() => setFormData({...formData, avatar: av})}
                  className={`w-12 h-12 rounded-full border-2 transition-all ${formData.avatar === av ? 'border-emerald-500 scale-110 shadow-lg' : 'border-transparent hover:border-slate-200'}`}
                >
                  <img src={av} className="w-full h-full rounded-full" />
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Form Fields */}
        <div className="md:col-span-2 space-y-6">
          <div className="bg-white p-8 rounded-[2rem] border border-slate-100 shadow-sm space-y-6">
            <div className="space-y-2">
              <label className="text-xs font-bold text-slate-400 uppercase flex items-center gap-2">
                <User className="w-3 h-3" /> {t('username')}
              </label>
              <input 
                type="text" 
                value={formData.name}
                onChange={(e) => setFormData({...formData, name: e.target.value})}
                className="w-full px-4 py-3 bg-slate-50 border border-slate-100 rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none font-medium"
              />
            </div>

            <div className="space-y-2">
              <label className="text-xs font-bold text-slate-400 uppercase flex items-center gap-2">
                <Shield className="w-3 h-3" /> {t('garden_level')}
              </label>
              <select 
                value={formData.level}
                onChange={(e) => setFormData({...formData, level: e.target.value})}
                className="w-full px-4 py-3 bg-slate-50 border border-slate-100 rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none font-medium"
              >
                <option value="Beginner">{t('beginner')}</option>
                <option value="Intermediate">{t('intermediate')}</option>
                <option value="Master">{t('expert')}</option>
              </select>
            </div>

            <div className="space-y-2">
              <label className="text-xs font-bold text-slate-400 uppercase flex items-center gap-2">
                <BookOpen className="w-3 h-3" /> {t('bio')}
              </label>
              <textarea 
                value={formData.bio}
                onChange={(e) => setFormData({...formData, bio: e.target.value})}
                rows={4}
                className="w-full px-4 py-3 bg-slate-50 border border-slate-100 rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none font-medium resize-none"
              />
            </div>

            <button 
              onClick={handleSave}
              className="w-full py-4 bg-emerald-600 text-white rounded-2xl font-bold flex items-center justify-center gap-2 hover:bg-emerald-700 transition-all hover:scale-[1.01] shadow-lg shadow-emerald-100"
            >
              <Save className="w-5 h-5" /> {t('save_changes')}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Profile;
