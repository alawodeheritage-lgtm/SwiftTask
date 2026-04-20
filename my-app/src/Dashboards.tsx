import React, { useState, useEffect } from 'react';
import Swal from 'sweetalert2';


// --- TYPES ---
interface Task {
  id: string;
  title: string;
  description: string;
  tag: string;
  time: string;
  priority: 'low' | 'medium' | 'high'; // Added this
  createdAt: string;                  // Added this for sorting later
  status: 'active' | 'completed';
}

const Dashboard: React.FC = () => {
  const [currentTab, setCurrentTab] = useState('Home');
  const [dark, setDark] = useState(false); // ✅ here

  // Shared Task State (so it persists between tab switches)
  // Inside your Dashboard component:
  const [tasks, setTasks] = useState<Task[]>(() => {
    // Check browser storage (Persistence)
    const saved = localStorage.getItem("swifttask_tasks");
    if (saved) return JSON.parse(saved);

    // Default tasks if storage is empty
    return [
      {
        id: '1',
        title: 'Finalize Q4 Marketing Deck',
        description: 'Preparation for executive board meeting',
        tag: 'Strategic',
        time: '2:00 PM',
        priority: 'high',            // New field
        createdAt: new Date().toISOString(), // New field
        status: 'active'
      },
      {
        id: '2',
        title: 'Update Design Tokens',
        description: 'Align with the new SwiftTask system',
        tag: 'Internal',
        time: '6:00 PM',
        priority: 'medium',          // New field
        createdAt: new Date().toISOString(),
        status: 'active'
      },
    ];
  });

  // ADD THIS: This is the "Auto-Save" helper
  React.useEffect(() => {
    localStorage.setItem("swifttask_tasks", JSON.stringify(tasks));
  }, [tasks]);
  const renderContent = () => {
    switch (currentTab) {
      case 'Home':
        return <HomeView tasks={tasks} setTasks={setTasks} dark={dark} />;
      case 'Activity':
        return <ActivityView tasks={tasks} dark={dark} />;
      case 'Focus':
        return <FocusView dark={dark} />;
      case 'Settings':
        return <SettingsView dark={dark} setDark={setDark} />;
      default:
        return <HomeView tasks={tasks} setTasks={setTasks} dark={dark} />;
    }
  };

  return (
    <div className={`${dark ? "bg-[#0f172a] text-slate-100" : "bg-[#f7f9fb] text-[#191c1e]"} min-h-screen transition-colors duration-500`}>
      <div className="animate-in fade-in duration-500">
        {renderContent()}
      </div>

      {/* Professional Kinetic Bottom Navigation */}
      <nav className={`fixed bottom-0 left-0 w-full flex justify-around items-center px-4 py-8 backdrop-blur-2xl border-t z-[100] rounded-t-[2.5rem] transition-colors duration-500 ${dark
        ? "bg-[#1e293b]/90 border-slate-700 shadow-2xl shadow-black/20"
        : "bg-white/90 border-[#eceef0]"
        }`}>
        <NavItem label="Home" isActive={currentTab === 'Home'} onClick={() => setCurrentTab('Home')} dark={dark} />
        <NavItem label="Activity" isActive={currentTab === 'Activity'} onClick={() => setCurrentTab('Activity')} dark={dark} />
        <NavItem label="Focus" isActive={currentTab === 'Focus'} onClick={() => setCurrentTab('Focus')} dark={dark} />
        <NavItem label="Settings" isActive={currentTab === 'Settings'} onClick={() => setCurrentTab('Settings')} dark={dark} />
      </nav>
    </div>
  );
};

// --- SUB-VIEWS ---

// 1. Define the props interface to get rid of 'any'
interface HomeViewProps {
  tasks: Task[];
  setTasks: React.Dispatch<React.SetStateAction<Task[]>>;
}

// --- SWEETALERT CONFIGURATION (Matches your UI Style) ---
const Toast = Swal.mixin({
  toast: true,
  position: 'top',
  showConfirmButton: false,
  timer: 2000,
  background: '#ffffff',
  color: '#191c1e',
  iconColor: '#4b41e1',
});

const HomeView: React.FC<HomeViewProps> = ({ tasks, setTasks }) => {
  const [activeFilter, setActiveFilter] = useState('All');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newPriority, setNewPriority] = useState<'low' | 'medium' | 'high'>('medium');
  const [newTime, setNewTime] = useState('12:00');

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return "Good morning.";
    if (hour < 18) return "Focus on";
    return "Winding down.";
  };

  const toggleTask = (id: string) => {
    setTasks((prev) => {
      const task = prev.find(t => t.id === id);
      // Logic: If moving from active to completed, show toast
      if (task && task.status === 'active') {
        Toast.fire({ icon: 'success', title: 'Objective Secured' });
      }
      return prev.map(t => t.id === id ? { ...t, status: t.status === 'active' ? 'completed' : 'active' } : t);
    });
  };

  const handleSaveTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;
    const newTask: Task = {
      id: Date.now().toString(),
      title: newTitle,
      description: "New objective",
      tag: "General",
      time: newTime,
      priority: newPriority,
      createdAt: new Date().toISOString(),
      status: 'active'
    };
    setTasks((prev) => [newTask, ...prev]);
    setIsModalOpen(false);
    setNewTitle('');
    setNewTime('12:00');

    // SweetAlert Integration: Add success toast
    Toast.fire({ icon: 'success', title: 'Objective Synchronized' });
  };

  // --- DELETE CONFIRMATION LOGIC ---
  const handleDeleteRequest = (taskId: string) => {
    Swal.fire({
      title: 'Discard Objective?',
      text: "This action cannot be undone.",
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#e71414',
      cancelButtonColor: '#f2f4f6',
      confirmButtonText: 'Yes, Delete',
      cancelButtonText: 'Cancel',
      borderRadius: '2rem',
      color: '#191c1e',
      background: '#ffffff',
    }).then((result) => {
      if (result.isConfirmed) {
        setTasks(prev => prev.filter(t => t.id !== taskId));
        Toast.fire({ icon: 'success', title: 'Objective Removed' });
      }
    });
  };

  const filtered = tasks
    .filter(t => activeFilter === 'All' ? true : activeFilter === 'Active' ? t.status === 'active' : t.status === 'completed')
    .sort((a, b) => {
      const weights = { high: 3, medium: 2, low: 1 };
      return weights[b.priority] - weights[a.priority];
    });

  return (
    <div className="pb-48">
      <header className="bg-[#f7f9fb]/80 backdrop-blur-md sticky top-0 z-50 flex justify-between items-center px-6 py-4 border-b border-[#eceef0]">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-[#4b41e1] flex items-center justify-center text-white font-black italic shadow-lg shadow-[#4b41e1]/20">S</div>
          <span className="font-['Manrope'] font-black text-xl text-[#4b41e1] tracking-tighter uppercase italic">SwiftTask</span>
        </div>
      </header>

      <main className="px-6 pt-10 max-w-2xl mx-auto">
        <section className="mb-10">
          <h2 className="text-[3.5rem] font-bold tracking-tighter leading-[1.1]">
            {getGreeting()} <br /> what matters.
          </h2>
          <p className="text-[#767586] text-lg mt-2 opacity-70">You have {tasks.filter(t => t.status === 'active').length} tasks to prioritize.</p>
        </section>

        <div className="flex gap-2 mb-8 bg-[#f2f4f6] p-1.5 rounded-full w-fit">
          {['All', 'Active', 'Completed'].map(f => (
            <button key={f} onClick={() => setActiveFilter(f)} className={`px-6 py-2 rounded-full text-[11px] font-black uppercase tracking-widest transition-all ${activeFilter === f ? 'bg-white text-[#4b41e1] shadow-sm' : 'text-[#767586]'}`}>{f}</button>
          ))}
        </div>

        <div className="space-y-4">
          {filtered.map(task => (
            <div key={task.id} className="group relative flex items-center gap-3">
              <div
                onClick={() => toggleTask(task.id)}
                className="flex-1 bg-white p-6 rounded-[2rem] flex items-center gap-5 transition-all border border-[#f2f4f6] active:scale-[0.98]"
              >
                <div className={`w-6 h-6 border-2 rounded-lg flex items-center justify-center ${task.status === 'completed' ? 'bg-[#4b41e1] border-[#4b41e1]' : 'border-[#eceef0]'}`}>
                  {task.status === 'completed' && <span className="text-white text-xs">✓</span>}
                </div>
                <div className="flex-1">
                  <div className="flex justify-between items-start">
                    <div className="flex gap-2 items-center mb-1">
                      <span className="text-[9px] font-black uppercase tracking-widest text-[#4b41e1] bg-[#4b41e1]/5 px-2 py-0.5 rounded">{task.tag}</span>
                      <span className={`text-[9px] font-black uppercase px-2 py-0.5 rounded ${task.priority === 'high' ? 'bg-red-100 text-red-500' : task.priority === 'medium' ? 'bg-yellow-100 text-yellow-500' : 'bg-green-100 text-green-500'}`}>{task.priority}</span>
                    </div>
                    <span className="text-[10px] font-bold text-[#767586]">{task.time}</span>
                  </div>
                  <h3 className={`font-bold text-lg ${task.status === 'completed' ? 'line-through opacity-30' : ''}`}>{task.title}</h3>
                </div>
              </div>

              {task.status === 'completed' && (
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    handleDeleteRequest(task.id);
                  }}
                  className="p-4 bg-red-50 text-red-500 rounded-[1.5rem] hover:bg-red-100 transition-all active:scale-90"
                >
                  <span className="material-symbols-outlined text-[22px]">delete</span>
                </button>
              )}
            </div>
          ))}
        </div>

        <div className="mt-20 text-center">
          <p className="text-[10px] tracking-[0.4em] uppercase font-extralight text-[#767586] opacity-30">
            End of Objectives
          </p>
        </div>
      </main>

      <button onClick={() => setIsModalOpen(true)} className="fixed bottom-32 right-8 w-16 h-16 bg-[#4b41e1] text-white rounded-[1.5rem] shadow-2xl flex items-center justify-center text-3xl z-40">+</button>

      {isModalOpen && (
        <div className="fixed inset-0 z-[200] flex items-end sm:items-center justify-center p-4">
          <div className="absolute inset-0 bg-[#191c1e]/60 backdrop-blur-sm" onClick={() => setIsModalOpen(false)}></div>
          <form onSubmit={handleSaveTask} className="relative w-full max-w-md bg-white rounded-[2.5rem] p-8 shadow-2xl animate-in slide-in-from-bottom duration-300">
            <button type="button" onClick={() => setIsModalOpen(false)} className="absolute top-6 right-6 w-10 h-10 flex items-center justify-center rounded-full bg-[#f2f4f6] text-[#191c1e] hover:bg-[#eceef0] transition-all active:scale-90">
              <span className="text-xl font-black">✕</span>
            </button>
            <h3 className="text-2xl font-black tracking-tighter mb-8">New Task</h3>
            <div className="space-y-6">
              <div>
                <label className="text-[10px] font-black uppercase tracking-widest text-[#767586] block mb-2">Title</label>
                <input autoFocus value={newTitle} onChange={(e) => setNewTitle(e.target.value)} className="w-full bg-[#f2f4f6] border-none rounded-2xl p-5 font-bold outline-none focus:ring-2 ring-[#4b41e1]/10 text-lg" placeholder="What's the goal?" />
              </div>
              <div>
                <label className="text-[10px] font-black uppercase tracking-widest text-[#767586] block mb-2">Schedule Time</label>
                <input type="time" value={newTime} onChange={(e) => setNewTime(e.target.value)} className="w-full bg-[#f2f4f6] border-none rounded-2xl p-5 font-bold outline-none text-[#4b41e1]" />
              </div>
              <div>
                <label className="text-[10px] font-black uppercase tracking-widest text-[#767586] block mb-2">Priority</label>
                <div className="flex gap-2">
                  {(['low', 'medium', 'high'] as const).map((p) => (
                    <button key={p} type="button" onClick={() => setNewPriority(p)} className={`flex-1 py-4 rounded-xl text-[10px] font-black uppercase tracking-widest border-2 transition-all ${newPriority === p ? 'border-[#4b41e1] bg-[#4b41e1]/5 text-[#4b41e1]' : 'border-[#f2f4f6] text-[#767586]'}`}>{p}</button>
                  ))}
                </div>
              </div>
              <button type="submit" className="w-full bg-[#4b41e1] text-white py-5 rounded-2xl font-black uppercase tracking-[0.2em] text-xs shadow-xl shadow-[#4b41e1]/20 mt-4">Confirm Task</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};

const ActivityView: React.FC<{ tasks: Task[]; dark: boolean }> = ({ tasks, dark }) => {
  // --- REAL DATA LOGIC ---
  const total = tasks.length;
  const completedTasks = tasks.filter(t => t.status === "completed");
  const completedCount = completedTasks.length;

  // Percentage of tasks done vs overall
  const completionRate = total > 0 ? Math.round((completedCount / total) * 100) : 0;

  // Calculate counts strictly by High, Medium, Low
  const priorities = tasks.reduce((acc, task) => {
    acc[task.priority] = (acc[task.priority] || 0) + 1;
    return acc;
  }, { high: 0, medium: 0, low: 0 } as Record<string, number>);

  // Dynamic message based on progress
  const getInsight = () => {
    if (total === 0) return "Add your first objective.";
    if (completionRate === 100) return "Daily objectives secured. 🎯";
    if (completionRate >= 50) return "Solid momentum. Keep going.";
    return "Focus on high priority tasks.";
  };

  return (
    <div className={`min-h-screen pb-48 font-['Inter'] transition-colors duration-500 ${dark ? "bg-[#0f172a] text-white" : "bg-[#f7f9fb] text-[#191c1e]"
      }`}>
      {/* HEADER: Matches HomeView exactly */}
      <header className="bg-[#f7f9fb]/80 backdrop-blur-md sticky top-0 z-50 flex justify-between items-center px-6 py-4 border-b border-[#eceef0]">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-[#4b41e1] flex items-center justify-center text-white font-black italic shadow-lg shadow-[#4b41e1]/20">S</div>
          <span className="font-['Manrope'] font-black text-xl text-[#4b41e1] tracking-tighter uppercase italic">SwiftTask</span>
        </div>
      </header>

      <main className="px-6 pt-10 max-w-2xl mx-auto space-y-6">
        {/* INSIGHT SECTION */}
        <section className="mb-10">
          <p className="text-[#767586] text-[10px] font-black uppercase tracking-[0.3em] mb-1">Status Report</p>
          <h2 className="text-3xl font-bold tracking-tight text-[#191c1e]">
            {getInsight()}
          </h2>
        </section>

        {/* PROGRESS CARD: Done vs Overall % */}
        <div className="bg-white p-8 rounded-[2.5rem] border border-[#f2f4f6] shadow-sm">
          <div className="flex justify-between items-end">
            <div>
              <p className="text-[10px] font-black text-[#767586] uppercase tracking-widest mb-2">Completion Rate</p>
              <h4 className="text-6xl font-black text-[#4b41e1] tracking-tighter">{completionRate}%</h4>
            </div>
            <div className="text-right">
              <p className="text-[10px] font-black text-[#767586] uppercase tracking-widest mb-1">Log</p>
              <p className="font-bold text-[#191c1e]">{completedCount} of {total} Done</p>
            </div>
          </div>
          {/* Visual Bar */}
          <div className="mt-8 h-2 w-full bg-[#f2f4f6] rounded-full overflow-hidden">
            <div
              className="h-full bg-[#4b41e1] transition-all duration-700 ease-out"
              style={{ width: `${completionRate}%` }}
            />
          </div>
        </div>

        {/* PRIORITY BREAKDOWN: High, Medium, Low */}
        <div className="bg-white p-8 rounded-[2.5rem] border border-[#f2f4f6] shadow-sm">
          <p className="text-[10px] font-black uppercase tracking-widest text-[#767586] mb-6">Priority Distribution</p>
          <div className="space-y-6">
            {(['high', 'medium', 'low'] as const).map((p) => (
              <div key={p} className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className={`w-3 h-3 rounded-full ${p === 'high' ? 'bg-red-500' : p === 'medium' ? 'bg-yellow-500' : 'bg-green-500'}`} />
                  <span className="font-bold text-[#191c1e] capitalize">{p} Priority</span>
                </div>
                <div className="flex items-center gap-4">
                  <span className="text-sm font-bold text-[#767586]">{priorities[p]} Tasks</span>
                  <div className="w-24 h-1.5 bg-[#f2f4f6] rounded-full overflow-hidden">
                    <div
                      className={`h-full ${p === 'high' ? 'bg-red-500' : p === 'medium' ? 'bg-yellow-500' : 'bg-green-500'}`}
                      style={{ width: `${total > 0 ? (priorities[p] / total) * 100 : 0}%` }}
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* SYSTEM FOOTER */}
        <div className="pt-20 text-center">
          <p className="text-[10px] tracking-[0.5em] uppercase font-light text-[#767586] opacity-30">
            Analytics Synchronized
          </p>
        </div>
      </main>
    </div>
  );
};

// Define the modes for the Pomodoro logic
// Define the modes for the Pomodoro logic
const modes = {
  focus: 1500,      // 25 min
  shortBreak: 300,  // 5 min
  longBreak: 900    // 15 min
};

const FocusView: React.FC<{ activeTask?: { title: string }; dark: boolean }> = ({ activeTask, dark }) => {
  // --- STATE MANAGEMENT ---
  const [mode, setMode] = useState<'focus' | 'shortBreak' | 'longBreak'>('focus');
  const [seconds, setSeconds] = useState(modes.focus);
  const [isActive, setIsActive] = useState(false);
  const [sessionsCompleted, setSessionsCompleted] = useState(0);
  const [dailyMinutes, setDailyMinutes] = useState(0);
  const [sessionGoal, setSessionGoal] = useState("");

  // NEW: This tracks the "100%" mark for the ring, even if you tune it
  const [currentTimerMax, setCurrentTimerMax] = useState(modes.focus);

  // --- LOGIC: TIMER ENGINE ---
  useEffect(() => {
    let interval: any = null;

    if (isActive && seconds > 0) {
      interval = setInterval(() => {
        setSeconds((prev) => prev - 1);
      }, 1000);
    } else if (seconds === 0 && isActive) {
      // Session Finished Logic
      const audio = new Audio('https://actions.google.com/sounds/v1/alarms/beep_short.ogg');
      audio.play().catch(() => { });

      if (mode === 'focus') {
        setSessionsCompleted((prev) => prev + 1);
        // Add the ACTUAL minutes spent (based on what the timer was set to)
        setDailyMinutes((prev) => prev + Math.floor(currentTimerMax / 60));
        setMode('shortBreak');
      } else {
        setMode('focus');
      }
      setIsActive(false);
    }

    return () => clearInterval(interval);
  }, [isActive, seconds, mode, currentTimerMax]);

  // Handle Mode Swapping
  useEffect(() => {
    setSeconds(modes[mode]);
    setCurrentTimerMax(modes[mode]);
    setIsActive(false);
  }, [mode]);

  // --- HANDLERS ---
  const toggleTimer = () => setIsActive(!isActive);

  const handleReset = () => {
    setIsActive(false);
    setSeconds(modes[mode]);
    setCurrentTimerMax(modes[mode]);
  };

  const handleTune = () => {
    if (isActive) return; // Disable tuning while timer is running
    const increment = 300; // 5 minutes
    const maxTime = 60000; // Cap

    setSeconds((prev) => {
      const nextValue = prev + increment;
      const finalValue = nextValue > maxTime ? 1500 : nextValue;
      setCurrentTimerMax(finalValue); // Update the ring's max value
      return finalValue;
    });
  };

  const formatTime = (sec: number) => {
    const mins = Math.floor(sec / 60);
    const s = sec % 60;
    return `${mins.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  // Progress math: Uses currentTimerMax so the ring is always accurate
  const progress = ((currentTimerMax - seconds) / currentTimerMax) * 100;

  return (
    <div className={`min-h-screen pb-48 font-['Inter'] transition-colors duration-500 ${dark ? "bg-[#0f172a] text-white" : "bg-[#f7f9fb] text-[#191c1e]"
      }`}>
      <header className="bg-[#f7f9fb]/80 backdrop-blur-md sticky top-0 z-50 flex justify-between items-center px-6 py-4 border-b border-[#eceef0]">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-[#4b41e1] flex items-center justify-center text-white font-black italic shadow-lg shadow-[#4b41e1]/20">S</div>
          <span className="font-['Manrope'] font-black text-xl text-[#4b41e1] tracking-tighter uppercase italic">SwiftTask</span>
        </div>
      </header>

      <main className="px-6 pt-12 max-w-2xl mx-auto flex flex-col items-center">
        {/* 1) MODE SWITCHER */}
        <div className="flex gap-2 mb-12 bg-[#f2f4f6] p-1.5 rounded-full">
          {(Object.keys(modes) as Array<keyof typeof modes>).map((m) => (
            <button
              key={m}
              onClick={() => setMode(m)}
              className={`px-6 py-2 rounded-full text-[10px] font-black uppercase tracking-widest transition-all ${mode === m ? 'bg-white text-[#4b41e1] shadow-sm' : 'text-[#767586]'
                }`}
            >
              {m.replace(/([A-Z])/g, ' $1')}
            </button>
          ))}
        </div>

        {/* 3) TIMER RING */}
        <div className="relative w-80 h-80 flex items-center justify-center mb-10">
          <svg className="w-full h-full transform -rotate-90 absolute">
            <circle cx="160" cy="160" r="140" stroke="#f2f4f6" strokeWidth="10" fill="transparent" />
            <circle
              cx="160" cy="160" r="140" stroke="#4b41e1" strokeWidth="10" fill="transparent"
              strokeDasharray="880"
              style={{
                strokeDashoffset: 880 - (880 * Math.max(0, progress)) / 100,
                transition: 'stroke-dashoffset 1s linear'
              }}
              strokeLinecap="round"
            />
          </svg>
          <div className="flex flex-col items-center z-10 text-center">
            <span className="text-7xl font-['Manrope'] font-black tracking-tighter">
              {formatTime(seconds)}
            </span>
            <p className="text-[#767586] text-[10px] font-black uppercase tracking-[0.3em] mt-2">
              {isActive ? "Stay locked in 🚀" : "Ready for deep work?"}
            </p>
          </div>
        </div>

        <p className="text-sm font-medium text-[#767586] mb-10">
          {isActive ? "Focus session running..." : "Paused"} • {Math.max(0, Math.round(progress))}%
        </p>

        {/* CONTROL STRIP */}
        <div className="flex items-center justify-center gap-2.5 w-full max-w-[380px] mb-16">
          <button
            onClick={handleReset}
            className="h-11 px-6 rounded-xl bg-[#0891b2] text-white flex items-center justify-center transition-all hover:bg-[#0e7490] active:scale-95 shadow-md"
          >
            <span className="material-symbols-outlined text-[20px]">reset</span>
          </button>

          <button
            onClick={toggleTimer}
            className={`flex-1 h-11 flex items-center justify-center rounded-xl transition-all duration-300 active:scale-[0.98] ${isActive
              ? 'bg-[#fff5f5] border border-[#feb2b2] text-[#c53030] shadow-sm'
              : 'bg-[#4b41e1] text-white shadow-xl shadow-[#4b41e1]/20'
              }`}
          >
            <span className="font-['Manrope'] font-black text-[11px] uppercase tracking-[0.25em]">
              {isActive ? 'Pause Session' : 'Start Session'}
            </span>
          </button>

          <button
            onClick={handleTune}
            className={`w-14 h-11 rounded-xl flex items-center justify-center transition-all duration-300 active:scale-95 shadow-md ${seconds > modes[mode]
              ? 'bg-[#f59e0b] text-white shadow-amber-500/20'
              : 'bg-[#fef3c7] text-[#92400e] hover:bg-white hover:shadow-lg'
              }`}
          >
            <span className="material-symbols-outlined text-[18px]">tune</span>
          </button>
        </div>

        {/* TARGET CARD: Interactive Intent */}
        <div className={`w-full p-6 rounded-[2.5rem] border transition-all duration-500 flex items-center gap-5 shadow-sm ${isActive ? 'bg-[#f8fafc] border-[#e2e8f0]' : 'bg-white border-[#f2f4f6]'
          }`}>
          <div className={`w-12 h-12 rounded-2xl flex items-center justify-center transition-colors ${isActive ? 'bg-[#4b41e1] text-white' : 'bg-[#4b41e1]/5 text-[#4b41e1]'
            }`}>
            <span className="material-symbols-outlined">{isActive ? 'lock' : 'target'}</span>
          </div>

          <div className="text-left flex-1">
            <p className="text-[9px] font-black text-[#767586] uppercase tracking-widest">
              {isActive ? 'Current Objective' : 'Set Your Target'}
            </p>
            {isActive ? (
              <h4 className="font-bold text-[#191c1e]">{activeTask?.title || sessionGoal || "Deep Work Session"}</h4>
            ) : (
              <input
                type="text"
                value={activeTask?.title || sessionGoal}
                onChange={(e) => setSessionGoal(e.target.value)}
                placeholder="What are we finishing?"
                className="w-full bg-transparent font-bold text-[#191c1e] outline-none border-b border-transparent focus:border-[#4b41e1]/20 transition-all"
              />
            )}
          </div>
        </div>

        {/* STATS */}
        <div className="mt-12 grid grid-cols-2 gap-10 w-full text-center border-t border-[#f2f4f6] pt-10">
          <div>
            <p className="text-[10px] font-black text-[#767586] uppercase tracking-widest">Sessions</p>
            <h5 className="text-xl font-black">{sessionsCompleted}</h5>
          </div>
          <div>
            <p className="text-[10px] font-black text-[#767586] uppercase tracking-widest">Total Focused</p>
            <h5 className="text-xl font-black">{dailyMinutes}m</h5>
          </div>
        </div>
      </main>
    </div>
  );
};

const SettingsView: React.FC<{ dark: boolean; setDark: (v: boolean) => void }> = ({ dark, setDark }) => {
  return (
    <div className={`min-h-screen font-inter transition-colors duration-500 ${dark ? "bg-[#0f172a] text-white" : "bg-[#f7f9fb] text-[#191c1e]"
      }`}>

      {/* HEADER */}
      <header className="bg-white/80 backdrop-blur-md border-b border-[#eceef0] sticky top-0 z-50">
        <div className="max-w-4xl mx-auto flex items-center justify-between px-6 py-4">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-[#4b41e1] flex items-center justify-center text-white font-bold">
              S
            </div>
            <span className="font-semibold text-lg text-[#4b41e1] tracking-tight">
              SwiftTask
            </span>
          </div>

          <span className="text-xs font-medium text-[#4b41e1] bg-[#4b41e1]/10 px-3 py-1 rounded-full">
            Verified
          </span>
        </div>
      </header>

      <main className="max-w-2xl mx-auto px-6 py-10 space-y-8">

        {/* TITLE */}
        <div>
          <p className="text-xs text-[#767586] uppercase tracking-wide mb-1">
            Preferences
          </p>
          <h1 className="text-3xl font-semibold">Settings</h1>
        </div>

        {/* PROFILE */}
        <section className="bg-white rounded-xl p-6 border border-[#eceef0] flex items-center gap-5">
          <div className="relative">
            <img
              src="https://lh3.googleusercontent.com/aida-public/AB6AXuDFHA6WCqmY19FlwGE1JdWTz0VFvsJ1WZhILeDAwzleLZ64DuSKQpRSKuY2wjYZvJn_xHaiAkbC_GtbDAmc6P52fK8EvvIwN6BHSg19XvYUD93ehjjyUs-e7fJNfvy03er2VHDfoIxR1SKji_c_3EAn7IwakYJWBHk25ItiJ1-R0sIIbyUdMZNXedIMGUJaRSanRtpdbhHa832c1g-GDz97ahc7oZ7lRWKxfk3gmLa_WUYDnEaXY05fpVCINyOqnIpUkjHbpNechek"
              className="w-16 h-16 rounded-lg object-cover"
              alt="Profile"
            />
          </div>

          <div className="flex-1">
            <h3 className="font-semibold text-lg">UserId</h3>
            <p className="text-sm text-[#767586]">
              user@swifttask.com
            </p>
          </div>

          <button className="text-sm font-medium px-4 py-2 bg-[#f1f3f5] rounded-lg hover:bg-[#e6e8eb] transition">
            Edit
          </button>
        </section>

        {/* SETTINGS */}
        <section className="bg-white rounded-xl border border-[#eceef0] divide-y">

          {/* THEME */}
          <div className="flex items-center justify-between px-6 py-5">
            <div>
              <h4 className="font-medium">Appearance</h4>
              <p className="text-sm text-[#767586]">Light or dark mode</p>
            </div>

            <div className="flex bg-[#f1f3f5] rounded-lg p-1">
              <button
                onClick={() => setDark(false)}
                className={`px-4 py-1.5 text-sm rounded-md ${!dark ? "bg-white shadow-sm text-[#4b41e1]" : "text-[#767586]"
                  }`}
              >
                Light
              </button>

              <button
                onClick={() => setDark(true)}
                className={`px-4 py-1.5 text-sm rounded-md ${dark ? "bg-[#4b41e1] text-white" : "text-[#767586]"
                  }`}
              >
                Dark
              </button>
            </div>
          </div>

          {/* REGION */}
          {/* <div className="flex items-center justify-between px-6 py-5">
            <div>
              <h4 className="font-medium">System Region</h4>
              <p className="text-sm text-[#767586]">Server location</p>
            </div>

            <span className="text-sm font-medium text-[#191c1e]">
              US-East-1
            </span>
          </div> */}

          {/* STATUS */}
          <div className="flex items-center justify-between px-6 py-5">
            <div>
              <h4 className="font-medium">Status</h4>
              <p className="text-sm text-[#767586]">Current availability</p>
            </div>

            <span className="text-sm text-green-600 font-medium flex items-center gap-2">
              <span className="w-2 h-2 bg-green-600 rounded-full"></span>
              Active
            </span>
          </div>
        </section>

        {/* LOGOUT */}
        <section>
          <button className="w-full bg-red-500 text-white hover:bg-red-600 px-5 py-2.5 rounded-lg text-sm font-medium transition">
            Logout
          </button>
        </section>

        {/* FOOTER */}
        <footer className="text-center text-xs text-[#a1a1aa] pt-4">
          SwiftTask • v8.2.40
        </footer>

      </main>
    </div >
  );
};


// --- REUSABLE COMPONENTS ---

const Header = ({ title, dark }: { title: string, dark: boolean }) => (
  <header className={`backdrop-blur-md sticky top-0 z-50 flex justify-between items-center px-6 py-4 border-b transition-colors duration-500 ${dark
    ? "bg-[#0f172a]/80 border-slate-800"
    : "bg-[#f7f9fb]/80 border-[#eceef0]"
    }`}>
    <div className="flex items-center gap-3">
      <div className="w-10 h-10 rounded-full bg-[#4b41e1] flex items-center justify-center text-white font-black italic shadow-lg shadow-[#4b41e1]/20">S</div>
      <span className={`font-['Manrope'] font-black text-xl tracking-tighter uppercase italic ${dark ? "text-white" : "text-[#4b41e1]"
        }`}>
        {title}
      </span>
    </div>
  </header>
);

const NavItem = ({ label, isActive, onClick, dark }: { label: string, isActive: boolean, onClick: () => void, dark: boolean }) => (
  <button
    onClick={onClick}
    className="flex flex-col items-center justify-center transition-all active:scale-95 px-4"
  >
    {/* Thin Text Only */}
    <span className={`text-[11px] tracking-[0.2em] uppercase transition-all duration-300 ${isActive
      ? 'text-[#4b41e1] font-bold'
      : 'text-[#767586] font-extralight opacity-40'
      }`}>
      {label}
    </span>

    {/* Minimalist dot indicator so you still know which one is active */}
    <div className={`mt-1 w-1 h-1 rounded-full transition-all duration-500 ${isActive ? 'bg-[#4b41e1] opacity-100' : 'bg-transparent opacity-0'
      }`} />
  </button>
);


export default Dashboard;