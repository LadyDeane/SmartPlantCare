
import React, { useState } from 'react';
import { ChevronLeft, ChevronRight, Droplets, Scissors, FlaskConical, CircleCheck, CheckCircle2, Box } from 'lucide-react';
import { Plant, CareTask } from '../types';

interface CareCalendarProps {
  plants: Plant[];
  onCompleteTask: (plant: Plant) => void;
  primaryColor: string;
}

const CareCalendar: React.FC<CareCalendarProps> = ({ plants, onCompleteTask, primaryColor }) => {
  const [currentDate, setCurrentDate] = useState(new Date());

  const daysInMonth = (year: number, month: number) => new Date(year, month + 1, 0).getDate();
  const firstDayOfMonth = new Date(currentDate.getFullYear(), currentDate.getMonth(), 1).getDay();
  
  const monthNames = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

  const calendarDays = Array.from({ length: daysInMonth(currentDate.getFullYear(), currentDate.getMonth()) }, (_, i) => i + 1);

  const getTasksForDay = (day: number) => {
    const dayTasks: { plant: Plant, task: CareTask }[] = [];
    plants.forEach(plant => {
      (plant.tasks || []).forEach(task => {
        const tDate = new Date(task.date);
        if (tDate.getDate() === day && tDate.getMonth() === currentDate.getMonth() && tDate.getFullYear() === currentDate.getFullYear()) {
          dayTasks.push({ plant, task });
        }
      });
    });
    return dayTasks;
  };

  const handleCompleteTask = (plant: Plant, taskId: string) => {
    const updatedTasks = plant.tasks.map(t => t.id === taskId ? { ...t, isCompleted: true } : t);
    onCompleteTask({ ...plant, tasks: updatedTasks });
  };

  const accentColor = primaryColor.replace('bg-', 'text-');

  const countPending = (type: CareTask['type']) => {
    return plants.reduce((acc, p) => acc + (p.tasks?.filter(t => t.type === type && !t.isCompleted).length || 0), 0);
  };

  return (
    <div className="max-w-5xl mx-auto space-y-8 animate-in fade-in zoom-in duration-500 pb-10">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h3 className="text-2xl font-bold text-slate-800">Care Calendar</h3>
          <p className="text-slate-500">Stay on top of your gardening routine.</p>
        </div>
        
        <div className="flex items-center gap-4 bg-white px-4 py-2 rounded-2xl border border-slate-200 shadow-sm">
          <button onClick={() => setCurrentDate(new Date(currentDate.setMonth(currentDate.getMonth() - 1)))} className="p-1 hover:text-emerald-600 transition-colors">
            <ChevronLeft className="w-5 h-5" />
          </button>
          <span className="font-bold text-slate-700 min-w-[140px] text-center">
            {monthNames[currentDate.getMonth()]} {currentDate.getFullYear()}
          </span>
          <button onClick={() => setCurrentDate(new Date(currentDate.setMonth(currentDate.getMonth() + 1)))} className="p-1 hover:text-emerald-600 transition-colors">
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        <div className="lg:col-span-3 bg-white rounded-[2rem] border border-slate-100 shadow-sm overflow-hidden">
          <div className="grid grid-cols-7 bg-slate-50 border-b border-slate-100 py-4">
            {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => (
              <div key={day} className="text-center text-xs font-bold text-slate-400 uppercase tracking-widest">{day}</div>
            ))}
          </div>
          <div className="grid grid-cols-7">
            {Array.from({ length: firstDayOfMonth }).map((_, i) => (
              <div key={`empty-${i}`} className="h-24 sm:h-32 border-b border-r border-slate-50"></div>
            ))}
            {calendarDays.map(day => {
              const tasks = getTasksForDay(day);
              const isToday = day === new Date().getDate() && currentDate.getMonth() === new Date().getMonth();
              
              return (
                <div key={day} className={`h-24 sm:h-32 border-b border-r border-slate-50 p-2 relative group hover:bg-slate-50 transition-colors cursor-pointer`}>
                  <span className={`text-sm font-bold ${isToday ? `${primaryColor} text-white w-7 h-7 flex items-center justify-center rounded-full shadow-lg` : 'text-slate-400 group-hover:text-emerald-600'}`}>
                    {day}
                  </span>
                  <div className="mt-2 space-y-1 overflow-hidden">
                    {tasks.map(({ plant, task }, i) => (
                      <div 
                        key={i} 
                        onClick={() => !task.isCompleted && handleCompleteTask(plant, task.id)}
                        className={`flex items-center gap-1.5 px-1.5 py-0.5 rounded-lg text-[10px] font-bold ${
                          task.isCompleted ? 'bg-slate-100 text-slate-400 line-through' :
                          task.type === 'watering' ? 'bg-blue-50 text-blue-600' : 
                          task.type === 'fertilizing' ? 'bg-purple-50 text-purple-600' :
                          task.type === 'repotting' ? 'bg-orange-50 text-orange-600' : 'bg-amber-50 text-amber-600'
                        }`}
                      >
                        {task.isCompleted ? <CheckCircle2 className="w-3 h-3" /> : 
                         task.type === 'watering' ? <Droplets className="w-3 h-3" /> : 
                         task.type === 'repotting' ? <Box className="w-3 h-3" /> : 
                         task.type === 'fertilizing' ? <FlaskConical className="w-3 h-3" /> : <Scissors className="w-3 h-3" />}
                        <span className="truncate">{plant.commonName}</span>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="space-y-6">
          <div className={`${primaryColor} text-white p-6 rounded-[2rem] shadow-xl relative overflow-hidden`}>
            <h4 className="font-bold mb-4 flex items-center gap-2">
              <CircleCheck className="w-5 h-5 text-white/70" />
              Pending Tasks
            </h4>
            <div className="space-y-4 relative z-10">
              {plants.flatMap(p => (p.tasks || []).filter(t => !t.isCompleted)).length === 0 ? (
                <p className="text-xs text-white/70 italic">All caught up!</p>
              ) : (
                plants.flatMap(p => (p.tasks || []).filter(t => !t.isCompleted).map(t => ({ p, t }))).slice(0, 3).map(({p, t}) => (
                  <div key={t.id} className="flex gap-4">
                    <div className="w-1 bg-white/30 rounded-full h-10"></div>
                    <div>
                      <p className="text-xs text-white/50 uppercase tracking-tighter">{new Date(t.date).toLocaleDateString()}</p>
                      <p className="font-semibold text-sm">{p.commonName} {t.type}</p>
                    </div>
                  </div>
                ))
              )}
            </div>
            <div className="absolute -bottom-6 -right-6 w-32 h-32 bg-white/10 rounded-full"></div>
          </div>

          <div className="bg-white p-6 rounded-[2rem] border border-slate-100 shadow-sm">
            <h4 className="font-bold text-slate-800 mb-4">Task Breakdown</h4>
            <div className="space-y-4">
              <TaskTypeIcon icon={<Droplets className="text-blue-500" />} label="Watering" count={countPending('watering')} color="bg-blue-50" />
              <TaskTypeIcon icon={<FlaskConical className="text-purple-500" />} label="Fertilizing" count={countPending('fertilizing')} color="bg-purple-50" />
              <TaskTypeIcon icon={<Scissors className="text-amber-500" />} label="Pruning" count={countPending('pruning')} color="bg-amber-50" />
              <TaskTypeIcon icon={<Box className="text-orange-500" />} label="Repotting" count={countPending('repotting')} color="bg-orange-50" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

const TaskTypeIcon: React.FC<{ icon: React.ReactNode, label: string, count: number, color: string }> = ({ icon, label, count, color }) => (
  <div className="flex items-center justify-between">
    <div className="flex items-center gap-3">
      <div className={`p-2 rounded-xl ${color}`}>
        {icon}
      </div>
      <span className="text-sm font-semibold text-slate-700">{label}</span>
    </div>
    <span className="text-xs font-bold text-slate-400 bg-slate-50 px-2 py-1 rounded-full">{count}</span>
  </div>
);

export default CareCalendar;
