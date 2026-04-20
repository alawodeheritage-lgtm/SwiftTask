import React, { useState } from 'react';

interface SettingsViewProps {
  dark: boolean;
  setDark: (v: boolean) => void;
  // --- NEW PROPS FOR NOTIFICATION LOGIC ---
  notificationsEnabled: boolean;
  setNotificationsEnabled: (v: boolean) => void;
  // ----------------------------------------
  onLogout?: () => void;
  user?: {
    firstName?: string;
    lastName?: string;
    email: string;
    full_name?: string;
  };
}

const SettingsView: React.FC<SettingsViewProps> = ({
  dark,
  setDark,
  notificationsEnabled,
  setNotificationsEnabled,
  user,
  onLogout
}) => {
  // 1. DYNAMIC IDENTITY LOGIC
  const firstName = user?.full_name?.split(" ")[0] || user?.firstName || "User";
  const email = user?.email || "loading@swifttask.com";

  // Force the initial based on the first name (e.g., Smith -> S)
  const userInitial = firstName.charAt(0).toUpperCase();

  // 2. FOCUS GOAL STATE
  const [goal, setGoal] = useState(4);

  // Helper to prevent negative numbers
  const handleGoalChange = (val: string) => {
    const num = parseInt(val);
    if (isNaN(num) || num < 0) {
      setGoal(0);
    } else {
      setGoal(num);
    }
  };

  return (
    <div className={`min-h-screen font-['Manrope'] transition-colors duration-500 pb-48 ${dark ? "bg-[#0f172a] text-white" : "bg-[#f7f9fb] text-[#191c1e]"}`}>

      <header className={`backdrop-blur-md border-b sticky top-0 z-50 transition-all duration-500 ${dark ? "bg-[#0f172a]/80 border-slate-800" : "bg-white/80 border-[#eceef0]"}`}>
        {/* Changed max-w-2xl to max-w-full to push items to the extreme edges */}
        <div className="max-w-full mx-auto flex items-center justify-between px-6 py-4">

          <div className="flex items-center gap-3">
            {/* Circle Logo with dynamic initial */}
            <div className="w-10 h-10 rounded-full bg-[#4b41e1] flex items-center justify-center text-white font-black italic shadow-lg shadow-[#4b41e1]/20">
              {userInitial}
            </div>

            {/* SwiftTask text - Blue in light mode */}
            <span className={`font-['Manrope'] font-black text-xl tracking-tighter italic uppercase ${dark ? "text-white" : "text-[#4b41e1]"}`}>
              SwiftTask
            </span>
          </div>

          {/* Verified Badge - Now stays on the far right */}
          <span className="text-[10px] font-black uppercase tracking-widest text-[#4b41e1] bg-[#4b41e1]/10 px-3 py-1 rounded-full border border-[#4b41e1]/20">
            Verified
          </span>

        </div>
      </header>

      <main className="max-w-2xl mx-auto px-6 py-10 space-y-8">
        <div className="text-left">
          <p className="text-[10px] text-[#767586] font-black uppercase tracking-[0.2em] mb-1 opacity-70">Preferences</p>
          <h1 className="text-4xl font-bold tracking-tighter">Settings</h1>
        </div>

        {/* PROFILE CARD */}
        <section className={`rounded-[2rem] p-6 border flex items-center gap-5 transition-all duration-500 ${dark ? "bg-[#1e293b] border-slate-800" : "bg-white border-[#eceef0] shadow-sm"}`}>
          <div className="w-16 h-16 rounded-2xl bg-[#4b41e1] flex items-center justify-center text-white text-2xl font-black shadow-lg shadow-[#4b41e1]/30">
            {userInitial}
          </div>
          <div className="flex-1 text-left">
            <h3 className="font-bold text-xl tracking-tight">{firstName}</h3>
            <p className={`text-sm font-medium ${dark ? "text-slate-400" : "text-[#767586]"}`}>{email}</p>
          </div>
        </section>

        {/* ACCOUNT INFO */}
        <section className={`rounded-[2rem] border p-8 transition-all duration-500 ${dark ? "bg-[#1e293b] border-slate-800" : "bg-white border-[#eceef0] shadow-sm"}`}>
          <h4 className="font-bold mb-4 text-left">Account Details</h4>
          <div className="space-y-4 text-sm">
            <div className="flex justify-between">
              <span className="opacity-50 font-bold uppercase text-[10px] tracking-widest">Email Address</span>
              <span className="font-bold">{email}</span>
            </div>
            <div className="flex justify-between">
              <span className="opacity-50 font-bold uppercase text-[10px] tracking-widest">Client ID</span>
              <span className="font-bold tracking-tighter text-[#4b41e1]">
                @{firstName.toLowerCase()}
              </span>
            </div>
          </div>
        </section>

        <section className={`rounded-[2rem] border divide-y transition-all duration-500 overflow-hidden ${dark ? "bg-[#1e293b] border-slate-800 divide-slate-800" : "bg-white border-[#eceef0] divide-[#eceef0] shadow-sm"}`}>

          <div className="flex items-center justify-between px-8 py-6">
            <div className="text-left">
              <h4 className="font-bold text-base">Appearance</h4>
              <p className={`text-sm font-medium ${dark ? "text-slate-400" : "text-[#767586]"}`}>Light or dark mode</p>
            </div>
            <div className={`rounded-xl p-1.5 flex gap-1 ${dark ? "bg-[#0f172a]" : "bg-[#f1f3f5]"}`}>
              <button onClick={() => setDark(false)} className={`px-5 py-2 text-[11px] font-black uppercase tracking-widest rounded-lg transition-all ${!dark ? "bg-white shadow-md text-[#4b41e1]" : "text-slate-500"}`}>Light</button>
              <button onClick={() => setDark(true)} className={`px-5 py-2 text-[11px] font-black uppercase tracking-widest rounded-lg transition-all ${dark ? "bg-[#4b41e1] text-white shadow-lg shadow-[#4b41e1]/20" : "text-slate-500"}`}>Dark</button>
            </div>
          </div>

          <div className="flex items-center justify-between px-8 py-6">
            <div className="text-left">
              <h4 className="font-bold text-base">Notifications</h4>
              <p className={`text-sm font-medium ${dark ? "text-slate-400" : "text-[#767586]"}`}>Alerts & reminders</p>
            </div>
            <button
              onClick={() => setNotificationsEnabled(!notificationsEnabled)} // Using global prop
              className={`w-12 h-6 rounded-full transition-all relative ${notificationsEnabled ? "bg-[#4b41e1]" : "bg-gray-300 dark:bg-slate-700"}`}
            >
              <div className={`absolute top-1 w-4 h-4 bg-white rounded-full transition-all ${notificationsEnabled ? "left-7" : "left-1"}`} />
            </button>
          </div>

          <div className="flex items-center justify-between px-8 py-6">
            <div className="text-left">
              <h4 className="font-bold text-base">Daily Focus Goal</h4>
              <p className={`text-sm font-medium ${dark ? "text-slate-400" : "text-[#767586]"}`}>Sessions per day</p>
            </div>
            <input
              type="number"
              min="0"
              value={goal}
              onChange={(e) => handleGoalChange(e.target.value)}
              className={`w-14 text-center font-bold rounded-xl p-2 outline-none border-2 transition-all ${dark ? "bg-slate-800 border-slate-700 text-white" : "bg-[#f2f4f6] border-transparent text-[#191c1e]"} focus:border-[#4b41e1]`}
            />
          </div>

          <div className="flex items-center justify-between px-8 py-6">
            <div className="text-left">
              <h4 className="font-bold text-base">Status</h4>
              <p className={`text-sm font-medium ${dark ? "text-slate-400" : "text-[#767586]"}`}>Current availability</p>
            </div>
            <span className="text-xs text-green-500 font-black uppercase tracking-widest flex items-center gap-2 bg-green-500/10 px-4 py-2 rounded-full border border-green-500/20">
              <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></span>
              Active
            </span>
          </div>
        </section>

        <div className="flex justify-center pt-6">
          <button
            onClick={onLogout}
            className="w-full max-w-[280px] bg-[#ef4444] text-white py-4 rounded-2xl text-[12px] font-black uppercase tracking-[0.3em] shadow-lg active:scale-95 transition-all cursor-pointer"
          >
            Logout Account
          </button>
        </div>
      </main>
    </div>
  );
};

export default SettingsView;