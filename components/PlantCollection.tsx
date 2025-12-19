
import React, { useState } from 'react';
import { MoreVertical, Droplets, Thermometer, Heart, ArrowRight, Trash2, X, Activity, Sun, Sprout, ShieldAlert, CheckCircle2, Calendar, Clock, Check, Scissors, FlaskConical, Box } from 'lucide-react';
import { Plant, HealthStatus, CareTask } from '../types';
import { useLanguage } from '../App';

interface PlantCollectionProps {
  plants: Plant[];
  onRemove: (id: string) => void;
  onUpdate: (plant: Plant) => void;
  primaryColor: string;
}

const PlantCollection: React.FC<PlantCollectionProps> = ({ plants, onRemove, onUpdate, primaryColor }) => {
  const { t } = useLanguage();
  const [activeMenu, setActiveMenu] = useState<string | null>(null);
  const [selectedPlant, setSelectedPlant] = useState<Plant | null>(null);
  const [isWatering, setIsWatering] = useState(false);
  
  // Scheduler State
  const [showScheduler, setShowScheduler] = useState(false);
  const [scheduleType, setScheduleType] = useState<CareTask['type']>('watering');
  const [scheduleDate, setScheduleDate] = useState(new Date().toISOString().split('T')[0]);

  const accentColor = primaryColor.replace('bg-', 'text-');
  const lightBgColor = primaryColor.replace('bg-', 'bg-').replace('600', '50');

  const getWateringFrequencyDays = (guide: string): number => {
    const num = parseInt(guide.match(/\d+/)?.[0] || "");
    if (!isNaN(num)) {
      if (guide.toLowerCase().includes('week')) return num * 7;
      if (guide.toLowerCase().includes('day')) return num;
      return num;
    }
    if (guide.toLowerCase().includes('week')) return 7;
    if (guide.toLowerCase().includes('day')) return 1;
    return 3;
  };

  const handleWatered = () => {
    if (!selectedPlant) return;
    setIsWatering(true);

    const freq = getWateringFrequencyDays(selectedPlant.careGuide?.watering || "");
    const now = new Date();
    const nextDate = new Date();
    nextDate.setDate(now.getDate() + freq);

    const updated: Plant = {
      ...selectedPlant,
      lastWatered: now.toISOString(),
      nextWatering: nextDate.toISOString()
    };

    onUpdate(updated);
    setSelectedPlant(updated);

    setTimeout(() => setIsWatering(false), 2000);
  };

  const handleConfirmSchedule = () => {
    if (!selectedPlant) return;

    const newTask: CareTask = {
      id: Math.random().toString(36).substr(2, 9),
      type: scheduleType,
      date: new Date(scheduleDate).toISOString(),
      isCompleted: false
    };

    const updated: Plant = {
      ...selectedPlant,
      tasks: [...(selectedPlant.tasks || []), newTask]
    };

    onUpdate(updated);
    setSelectedPlant(updated);
    setShowScheduler(false);
  };

  const calculateDaysLeft = (nextDate: string) => {
    const diff = new Date(nextDate).getTime() - new Date().getTime();
    const days = Math.ceil(diff / (1000 * 60 * 60 * 24));
    return days > 0 ? `${days} days left` : 'Due today';
  };

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-right-4 duration-500">
      <div className="flex items-center justify-between">
        <h3 className="text-2xl font-bold text-slate-800">{t('plants')} ({plants.length})</h3>
        <div className="flex gap-2">
          <select className="bg-white border border-slate-200 px-4 py-2 rounded-xl text-sm text-slate-600 focus:outline-none focus:ring-2 focus:ring-slate-300 shadow-sm transition-all">
            <option>All Plants</option>
            <option>Healthy</option>
            <option>Needs Attention</option>
          </select>
        </div>
      </div>

      {plants.length === 0 ? (
        <div className="bg-white rounded-[2.5rem] p-20 text-center shadow-sm border border-slate-100">
          <div className={`w-24 h-24 ${lightBgColor} ${accentColor} rounded-full flex items-center justify-center mx-auto mb-8 shadow-inner`}>
            <Sprout className="w-12 h-12" />
          </div>
          <h4 className="text-2xl font-black text-slate-800 mb-2">Your garden is waiting...</h4>
          <p className="text-slate-500 max-w-sm mx-auto mb-8 font-medium">
            Identify a plant or describe it to start your personalized collection and care routine.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
          {plants.map((plant) => (
            <div key={plant.id} className="bg-white rounded-[2.5rem] overflow-hidden border border-slate-100 shadow-sm hover:shadow-2xl transition-all group relative">
              <div className="relative h-56">
                <img src={plant.imageUrl} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" alt={plant.commonName} />
                <div className="absolute top-4 left-4">
                  <span className={`px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest text-white shadow-xl ${
                    plant.healthStatus === HealthStatus.HEALTHY ? primaryColor : 'bg-amber-500'
                  }`}>
                    {plant.healthStatus}
                  </span>
                </div>
                
                <div className="absolute top-4 right-4">
                  <button 
                    onClick={() => setActiveMenu(activeMenu === plant.id ? null : plant.id)}
                    className="p-2.5 bg-black/30 backdrop-blur-md rounded-2xl text-white hover:bg-black/50 transition-colors shadow-lg"
                  >
                    <MoreVertical className="w-5 h-5" />
                  </button>
                  
                  {activeMenu === plant.id && (
                    <div className="absolute right-0 mt-3 w-40 bg-white rounded-2xl shadow-2xl border border-slate-100 py-2 z-10 animate-in fade-in zoom-in duration-200">
                      <button 
                        onClick={() => { onRemove(plant.id); setActiveMenu(null); }}
                        className="w-full flex items-center gap-3 px-4 py-3 text-xs font-bold text-red-500 hover:bg-red-50 transition-colors"
                      >
                        <Trash2 className="w-4 h-4" /> Delete Plant
                      </button>
                    </div>
                  )}
                </div>
              </div>
              
              <div className="p-8 space-y-5">
                <div>
                  <h4 className="font-black text-slate-800 text-xl leading-tight mb-1">{plant.commonName}</h4>
                  <p className="text-xs text-slate-400 italic font-medium">{plant.species}</p>
                </div>

                <div className="flex items-center justify-between py-4 border-y border-slate-50">
                  <div className="flex flex-col gap-1">
                    <div className="flex items-center gap-1.5 text-blue-500">
                      <Droplets className="w-3.5 h-3.5" />
                      <span className="text-[10px] font-black uppercase tracking-widest">Water</span>
                    </div>
                    <span className="text-xs font-bold text-slate-700">{calculateDaysLeft(plant.nextWatering)}</span>
                  </div>
                  <div className="flex flex-col gap-1 items-end">
                    <div className="flex items-center gap-1.5 text-amber-500">
                      <Sun className="w-3.5 h-3.5" />
                      <span className="text-[10px] font-black uppercase tracking-widest">Light</span>
                    </div>
                    <span className="text-xs font-bold text-slate-700 truncate max-w-[80px]">{plant.careGuide?.light || "---"}</span>
                  </div>
                </div>

                <button 
                  onClick={() => setSelectedPlant(plant)}
                  className={`w-full flex items-center justify-between px-6 py-4 bg-slate-900 text-white rounded-2xl hover:${primaryColor} transition-all group shadow-lg active:scale-95`}
                >
                  <span className="text-sm font-bold">Plant Details</span>
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Details Modal */}
      {selectedPlant && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm animate-in fade-in duration-300">
          <div className="bg-white w-full max-w-5xl rounded-[3rem] shadow-2xl overflow-hidden animate-in zoom-in duration-500 flex flex-col lg:flex-row h-[90vh]">
            {/* Left Side: Image & Status */}
            <div className="lg:w-2/5 relative h-64 lg:h-full">
              <img src={selectedPlant.imageUrl} className="w-full h-full object-cover" alt={selectedPlant.commonName} />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent"></div>
              <button 
                onClick={() => { setSelectedPlant(null); setShowScheduler(false); }}
                className="absolute top-6 left-6 p-3 bg-white/20 backdrop-blur-md rounded-2xl text-white hover:bg-white/40 transition-all"
              >
                <X className="w-6 h-6" />
              </button>
              
              <div className="absolute bottom-8 left-8 right-8 text-white space-y-2">
                <span className={`px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest ${selectedPlant.healthStatus === HealthStatus.HEALTHY ? 'bg-emerald-500' : 'bg-amber-500'} shadow-lg`}>
                  {selectedPlant.healthStatus}
                </span>
                <h3 className="text-4xl font-black">{selectedPlant.commonName}</h3>
                <p className="text-white/70 italic font-medium">{selectedPlant.species}</p>
              </div>
            </div>

            {/* Right Side: Details */}
            <div className="lg:w-3/5 overflow-y-auto p-10 custom-scrollbar space-y-10 relative">
              {/* Scheduler Sub-View Overlay */}
              {showScheduler && (
                <div className="absolute inset-0 z-50 bg-white p-10 animate-in slide-in-from-bottom duration-300">
                   <button onClick={() => setShowScheduler(false)} className="mb-8 flex items-center gap-2 text-slate-400 hover:text-slate-800 transition-colors font-bold text-sm">
                      <X className="w-4 h-4" /> Cancel Scheduling
                   </button>
                   <h4 className="text-3xl font-black text-slate-800 mb-8">Schedule Care Task</h4>
                   
                   <div className="space-y-8">
                     <div>
                       <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-4 block">Task Type</label>
                       <div className="grid grid-cols-2 gap-4">
                         {[
                           { id: 'watering', label: 'Watering', icon: <Droplets /> },
                           { id: 'fertilizing', label: 'Fertilizing', icon: <FlaskConical /> },
                           { id: 'pruning', label: 'Pruning', icon: <Scissors /> },
                           { id: 'repotting', label: 'Repotting', icon: <Box /> },
                         ].map(type => (
                           <button 
                             key={type.id}
                             onClick={() => setScheduleType(type.id as any)}
                             className={`flex items-center gap-4 p-5 rounded-3xl border-2 transition-all ${scheduleType === type.id ? `border-slate-800 bg-slate-50` : 'border-slate-100 hover:border-slate-200'}`}
                           >
                             <div className={`p-2 rounded-xl ${scheduleType === type.id ? 'bg-slate-800 text-white' : 'bg-slate-100 text-slate-400'}`}>{type.icon}</div>
                             <span className="font-bold text-slate-700">{type.label}</span>
                           </button>
                         ))}
                       </div>
                     </div>

                     <div>
                       <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-4 block">Target Date</label>
                       <input 
                         type="date" 
                         value={scheduleDate}
                         onChange={(e) => setScheduleDate(e.target.value)}
                         className="w-full p-5 bg-slate-50 border border-slate-100 rounded-3xl outline-none focus:ring-4 focus:ring-slate-100 font-bold text-slate-800"
                       />
                     </div>

                     <button 
                       onClick={handleConfirmSchedule}
                       className={`w-full py-6 ${primaryColor} text-white rounded-[2.5rem] font-black shadow-2xl hover:opacity-90 active:scale-95 transition-all`}
                     >
                       Confirm New Task
                     </button>
                   </div>
                </div>
              )}

              {/* Care Grid */}
              <section>
                <h5 className="text-xs font-black text-slate-300 uppercase tracking-[0.2em] mb-6 flex items-center gap-3">
                  <Activity className="w-4 h-4" /> Essential Care Guide
                </h5>
                <div className="grid grid-cols-2 gap-4">
                  <CareCard icon={<Droplets />} label="Watering" value={selectedPlant.careGuide?.watering || "Standard"} color="text-blue-500" />
                  <CareCard icon={<Sun />} label="Light" value={selectedPlant.careGuide?.light || "Indirect sunlight"} color="text-amber-500" />
                  <CareCard icon={<Thermometer />} label="Temperature" value={selectedPlant.careGuide?.temperature || "18-24°C"} color="text-rose-500" />
                  <CareCard icon={<Sprout />} label="Soil Type" value={selectedPlant.careGuide?.soil || "Well-draining"} color="text-emerald-500" />
                </div>
              </section>

              {/* Diagnosis History */}
              <section>
                <h5 className="text-xs font-black text-slate-300 uppercase tracking-[0.2em] mb-6 flex items-center gap-3">
                  <ShieldAlert className="w-4 h-4" /> Health Timeline
                </h5>
                <div className="space-y-4">
                  {(selectedPlant.diagnoses || []).map((diag, i) => (
                    <div key={diag.id} className="bg-slate-50 p-6 rounded-[2rem] border border-slate-100 flex items-start gap-6">
                      <div className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 ${diag.result?.toLowerCase().includes('healthy') ? 'bg-emerald-100 text-emerald-600' : 'bg-amber-100 text-amber-600'}`}>
                        {diag.result?.toLowerCase().includes('healthy') ? <CheckCircle2 /> : <ShieldAlert />}
                      </div>
                      <div className="flex-1 space-y-3">
                        <div className="flex items-center justify-between">
                          <p className="font-black text-slate-800">{diag.result}</p>
                          <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{new Date(diag.date).toLocaleDateString()}</p>
                        </div>
                        <div className="flex items-center gap-4">
                          <span className="text-[10px] bg-white px-3 py-1 rounded-full font-bold border border-slate-100">Confidence: {(diag.confidence * 100).toFixed(0)}%</span>
                        </div>
                        {diag.treatmentPlan && diag.treatmentPlan.length > 0 && (
                          <div className="pt-4 border-t border-slate-200">
                            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Recommended Steps</p>
                            <ul className="text-xs text-slate-600 space-y-2">
                              {diag.treatmentPlan.map((step, idx) => (
                                <li key={idx} className="flex gap-2 font-medium">
                                  <span className="text-emerald-500 font-black">•</span> {step}
                                </li>
                              ))}
                            </ul>
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </section>

              {/* Quick Actions */}
              {!showScheduler && (
                <section className="pt-4 flex gap-4">
                  <button 
                    onClick={handleWatered}
                    disabled={isWatering}
                    className={`flex-1 py-5 ${isWatering ? 'bg-emerald-500' : primaryColor} text-white rounded-[2rem] font-black shadow-xl hover:opacity-90 active:scale-95 transition-all flex items-center justify-center gap-3`}
                  >
                    {isWatering ? (
                      <><Check className="w-5 h-5 animate-in zoom-in" /> All Hydrated!</>
                    ) : (
                      <><Droplets className="w-5 h-5" /> I Watered This</>
                    )}
                  </button>
                  <button 
                    onClick={() => setShowScheduler(true)}
                    className="px-8 py-5 bg-slate-100 text-slate-600 rounded-[2rem] font-black hover:bg-slate-200 transition-all flex items-center justify-center gap-3"
                  >
                     <Calendar className="w-5 h-5" /> Schedule
                  </button>
                </section>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

const CareCard: React.FC<{ icon: React.ReactNode, label: string, value: string, color: string }> = ({ icon, label, value, color }) => (
  <div className="bg-slate-50 p-6 rounded-[2rem] border border-slate-100 group hover:bg-white hover:shadow-xl transition-all duration-500">
    <div className={`w-10 h-10 rounded-2xl bg-white shadow-sm flex items-center justify-center mb-4 ${color}`}>
      {React.cloneElement(icon as React.ReactElement, { className: 'w-5 h-5' })}
    </div>
    <p className="text-[10px] text-slate-300 font-black uppercase tracking-widest mb-1">{label}</p>
    <p className="text-sm font-bold text-slate-800 leading-tight">{value}</p>
  </div>
);

export default PlantCollection;
