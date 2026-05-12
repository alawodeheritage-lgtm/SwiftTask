import React, { useState, useEffect } from 'react';
import { supabase } from '../../supabaseClient';
import Swal from 'sweetalert2';

interface FocusViewProps {
  activeTask?: { title: string };
  dark: boolean;
  notificationsEnabled?: boolean; // Added prop
}

const modes = {
  focus: 1500,
  shortBreak: 300,
  longBreak: 900,
};

const FocusView: React.FC<FocusViewProps> = ({ activeTask, dark, notificationsEnabled = true }) => {
  const [mode, setMode] = useState<'focus' | 'shortBreak' | 'longBreak'>('focus');
  const [seconds, setSeconds] = useState(modes.focus);
  const [isActive, setIsActive] = useState(false);
  const [sessionsCompleted, setSessionsCompleted] = useState(0);
  const [dailyMinutes, setDailyMinutes] = useState(0);
  const [sessionGoal, setSessionGoal] = useState("");
  const [currentTimerMax, setCurrentTimerMax] = useState(modes.focus);
  const [history, setHistory] = useState<any[]>([]);
  const [hasStarted, setHasStarted] = useState(false);

  const hours = Math.floor(dailyMinutes / 60);
  const mins = dailyMinutes % 60;
  const formattedTotal = hours > 0 ? `${hours}h ${mins}m` : `${dailyMinutes}m`;

  // --- DATA FETCHING ---
  const fetchSessionHistory = async () => {
    const { data: { session } } = await supabase.auth.getSession();
    const user = session?.user;

    if (user) {
      const { data, error } = await supabase
        .from('focus_history')
        .select('*')
        .eq('user_id', user.id)
        .order('completed_at', { ascending: false })
        .limit(10);

      if (error) {
        console.error("Fetch Error:", error.message);
        return;
      }

      if (data) {
        setHistory(data);
        setSessionsCompleted(data.length);
        const total = data.reduce((acc, curr) => acc + (curr.duration_minutes || 0), 0);
        setDailyMinutes(total);
      }
    }
  };

  useEffect(() => {
    fetchSessionHistory();

    const channel = supabase
      .channel('focus_updates')
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'focus_history' },
        () => fetchSessionHistory()
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  // --- SAVE LOGIC ---
  const saveFocusSession = async (minsToSave: number) => {
    const { data: { session: authSession } } = await supabase.auth.getSession();
    const user = authSession?.user;

    if (user) {
      const finalGoal = activeTask?.title || sessionGoal || "Deep Work Session";
      const actualMins = minsToSave > 0 ? minsToSave : 1;

      const { error } = await supabase
        .from('focus_history')
        .insert({
          user_id: user.id,
          goal: finalGoal,
          duration_minutes: actualMins,
          completed_at: new Date().toISOString()
        });

      if (error) {
        console.error("Save Error:", error.message);
      } else {
        fetchSessionHistory();
      }
    }
  };

  // --- TIMER ENGINE ---
  useEffect(() => {
    let interval: any = null;
    if (isActive && seconds > 0) {
      interval = setInterval(() => setSeconds((prev) => prev - 1), 1000);
    } else if (seconds === 0 && isActive) {
      // 1. BEEP LOGIC
      const beep = new Audio("https://actions.google.com/sounds/v1/alarms/beep_short.ogg");
      beep.play().catch(e => console.log("Audio play failed:", e));

      // 2. SYSTEM NOTIFICATION
      if (notificationsEnabled && Notification.permission === "granted") {
        new Notification(mode === 'focus' ? "Session Complete 🎉" : "Break Finished ☕", {
          body: mode === 'focus' ? "Time for a break or next task." : "Ready to get back to work?",
        });
      }

      // 3. SWEETALERT TOAST
      Swal.fire({
        toast: true,
        position: "top",
        icon: "success",
        title: mode === 'focus' ? "Focus session complete" : "Break finished",
        timer: 2000,
        showConfirmButton: false,
        background: dark ? '#1e293b' : '#fff',
        color: dark ? '#fff' : '#000'
      });

      if (mode === 'focus') {
        saveFocusSession(Math.floor(currentTimerMax / 60));
        setMode('shortBreak');
      } else {
        setMode('focus');
      }
      setIsActive(false);
    }
    return () => clearInterval(interval);
  }, [isActive, seconds, mode, currentTimerMax, notificationsEnabled, dark]);

  useEffect(() => {
    setSeconds(modes[mode]);
    setCurrentTimerMax(modes[mode]);
    setIsActive(false);
    setHasStarted(false);
  }, [mode]);

  const handleTune = () => {
    if (isActive) return;
    const increment = 300;
    setSeconds((prev) => {
      const nextValue = prev + increment;
      const finalValue = nextValue > 7200 ? 60 : nextValue;
      setCurrentTimerMax(finalValue);
      return finalValue;
    });
  };

  const formatTime = (sec: number) => {
    const h = Math.floor(sec / 3600);
    const m = Math.floor((sec % 3600) / 60);
    const s = sec % 60;
    if (h > 0) return `${h}:${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  const rawProgress = ((currentTimerMax - seconds) / currentTimerMax) * 100;
  // Fix: If seconds is greater than or equal to max, progress is ALWAYS 0
  const progress = seconds >= currentTimerMax ? 0 : Math.max(0, Math.min(100, rawProgress));

  return (
    <div className={`min-h-screen pb-48 font-['Inter'] transition-colors duration-500 ${dark ? "bg-[#0f172a] text-white" : "bg-[#f7f9fb] text-[#4b41e1]"}`}>
      <header className={`backdrop-blur-md sticky top-0 z-50 flex justify-between items-center px-6 py-4 border-b ${dark ? "bg-[#0f172a]/80 border-slate-800" : "bg-[#f7f9fb]/80 border-[#eceef0]"}`}>
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-[#4b41e1] flex items-center justify-center text-white font-black italic shadow-lg">S</div>
          <span className="font-['Manrope'] font-black text-xl italic uppercase tracking-tighter">SwiftTask</span>
        </div>
      </header>

      <main className="px-6 pt-12 max-w-2xl mx-auto flex flex-col items-center text-center">
        <div className={`flex gap-2 mb-12 p-1.5 rounded-full ${dark ? "bg-slate-800" : "bg-[#f2f4f6]"}`}>
          {(Object.keys(modes) as Array<keyof typeof modes>).map((m) => (
            <button key={m} onClick={() => setMode(m)} className={`px-6 py-2 rounded-full text-[10px] font-black uppercase tracking-widest transition-all ${mode === m ? 'bg-white text-[#4b41e1] shadow-sm' : 'text-[#767586]'}`}>
              {m.replace(/([A-Z])/g, ' $1')}
            </button>
          ))}
        </div>

        <div className="relative w-80 h-80 flex items-center justify-center mb-10">
          <svg className="w-full h-full transform -rotate-90 absolute" viewBox="0 0 320 320">
            {/* Background Circle (The grey/dark track) */}
            <circle
              cx="160"
              cy="160"
              r="140"
              stroke={dark ? "#1e293b" : "#f2f4f6"}
              strokeWidth="10"
              fill="transparent"
            />
            {/* Progress Circle (The blue line) */}
            <circle
              cx="160"
              cy="160"
              r="140"
              stroke="#4b41e1"
              strokeWidth="10"
              fill="transparent"
              strokeDasharray="880"
              strokeLinecap="round"
              style={{
                /* FORCE HIDDEN IF:
                   1. not started
                   2. OR progress is 0
                */
                strokeDashoffset: (!hasStarted || Math.round(progress) <= 0) ? 880 : 880 - (880 * progress) / 100,
                transition: isActive ? 'stroke-dashoffset 1s linear' : 'none'
              }}
            />
          </svg>
          <div className="flex flex-col items-center z-10">
            <span className="text-7xl font-['Manrope'] font-black tracking-tighter">{formatTime(seconds)}</span>
            <p className="text-[#767586] text-[10px] font-black uppercase tracking-[0.3em] mt-2">
              {isActive ? "Stay locked in 🚀" : "Ready for work?"}
            </p>
          </div>
        </div>

        <p className="text-sm font-medium text-[#767586] mb-10">
          {hasStarted ? `${isActive ? "Focus session running..." : "Paused"} • ${Math.round(progress)}%` : "Ready to start"}
        </p>

        <div className="flex items-center justify-center gap-2.5 w-full max-w-[380px] mb-16">
          <button onClick={() => { setIsActive(false); setSeconds(modes[mode]); setCurrentTimerMax(modes[mode]); setHasStarted(false); }} className="h-11 px-6 rounded-xl bg-[#0891b2] text-white flex items-center justify-center transition-all active:scale-95 shadow-md">
            <span className="material-symbols-outlined">reset</span>
          </button>
          <button onClick={() => { setIsActive(!isActive); if (!isActive) setHasStarted(true); }} className={`flex-1 h-11 flex items-center justify-center rounded-xl transition-all active:scale-95 ${isActive ? 'bg-[#fff5f5] text-[#c53030]' : 'bg-[#4b41e1] text-white shadow-xl shadow-[#4b41e1]/20'}`}>
            <span className="font-['Manrope'] font-black text-[11px] uppercase tracking-[0.25em]">{isActive ? 'Pause' : 'Start Session'}</span>
          </button>
          <button onClick={handleTune} className="w-14 h-11 rounded-xl bg-[#fef3c7] text-[#92400e] flex items-center justify-center transition-all active:scale-95 shadow-md">
            <span className="material-symbols-outlined">tune</span>
          </button>
        </div>

        <div className={`w-full p-6 rounded-[2.5rem] border transition-all duration-500 flex items-center gap-5 shadow-sm mb-12 ${isActive ? (dark ? 'bg-slate-800 border-slate-700' : 'bg-[#f8fafc] border-[#e2e8f0]') : (dark ? 'bg-slate-900 border-slate-800' : 'bg-white border-[#f2f4f6]')}`}>
          <div className={`w-12 h-12 rounded-2xl flex items-center justify-center transition-colors ${isActive ? 'bg-[#4b41e1] text-white' : 'bg-[#4b41e1]/5 text-[#4b41e1]'}`}>
            <span className="material-symbols-outlined">{isActive ? 'lock' : 'target'}</span>
          </div>
          <div className="text-left flex-1">
            <p className="text-[9px] font-black text-[#767586] uppercase tracking-widest">{isActive ? 'Current Objective' : 'Set Your Target'}</p>
            {!isActive ? (
              <input type="text" value={activeTask?.title || sessionGoal} onChange={(e) => setSessionGoal(e.target.value)} placeholder="What are we finishing?" className={`w-full bg-transparent font-bold outline-none border-b border-transparent focus:border-[#4b41e1]/20 transition-all ${dark ? "text-white placeholder:text-slate-600" : "text-[#191c1e]"}`} />
            ) : (
              <h4 className={`font-bold ${dark ? "text-white" : "text-[#191c1e]"}`}>{activeTask?.title || sessionGoal || "Deep Work Session"}</h4>
            )}
          </div>
        </div>

        <div className={`mt-12 grid grid-cols-2 gap-10 w-full text-center border-t pt-10 ${dark ? "border-slate-800" : "border-[#f2f4f6]"}`}>
          <div>
            <p className="text-[10px] font-black text-[#767586] uppercase tracking-widest">Sessions</p>
            <h5 className="text-xl font-black">{sessionsCompleted}</h5>
          </div>
          <div>
            <p className="text-[10px] font-black text-[#767586] uppercase tracking-widest">Total Focused</p>
            <h5 className="text-xl font-black">{formattedTotal}</h5>
          </div>
        </div>

        <section className="w-full mt-12 space-y-4">
          <h3 className="text-left font-black uppercase tracking-[0.2em] text-[10px] opacity-50 px-2">Recent Successes</h3>
          <div className="space-y-3">
            {history.map((session) => (
              <div key={session.id} className={`flex justify-between items-center p-5 rounded-[2rem] border transition-all ${dark ? "bg-[#1e293b]/50 border-slate-800" : "bg-white border-[#eceef0]"}`}>
                <div className="text-left">
                  <p className="font-bold text-sm">{session.goal}</p>
                  <p className="text-[9px] font-bold opacity-50 uppercase tracking-tighter">
                    {session.completed_at ? new Date(session.completed_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : "Just now"}
                  </p>
                </div>
                <div className="bg-[#4b41e1]/10 px-3 py-1 rounded-full text-[#4b41e1] text-[10px] font-black">{session.duration_minutes}M</div>
              </div>
            ))}
          </div>
        </section>
      </main>
    </div>
  );
};

export default FocusView;