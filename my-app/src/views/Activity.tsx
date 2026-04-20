import React from 'react';
import { type Task } from '../types';// Ensure this points to your shared Task interface

interface ActivityViewProps {
  tasks: Task[];
  dark: boolean;
}

const ActivityView: React.FC<ActivityViewProps> = ({ tasks, dark }) => {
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
      {/* HEADER: Matches HomeView design */}
      <header className={`backdrop-blur-md sticky top-0 z-50 flex justify-between items-center px-6 py-4 border-b transition-colors ${dark ? "bg-[#0f172a]/80 border-slate-800" : "bg-[#f7f9fb]/80 border-[#eceef0]"
        }`}>
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-[#4b41e1] flex items-center justify-center text-white font-black italic shadow-lg shadow-[#4b41e1]/20">S</div>
          <span className={`font-['Manrope'] font-black text-xl tracking-tighter uppercase italic ${dark ? "text-white" : "text-[#4b41e1]"
            }`}>
            SwiftTask
          </span>
        </div>
      </header>

      <main className="px-6 pt-10 max-w-2xl mx-auto space-y-6">
        {/* INSIGHT SECTION */}
        <section className="mb-10 text-left">
          <p className="text-[#767586] text-[10px] font-black uppercase tracking-[0.3em] mb-1">Status Report</p>
          <h2 className={`text-3xl font-bold tracking-tight ${dark ? "text-white" : "text-[#191c1e]"}`}>
            {getInsight()}
          </h2>
        </section>

        {/* PROGRESS CARD: Done vs Overall % */}
        <div className={`p-8 rounded-[2.5rem] border shadow-sm transition-colors ${dark ? "bg-slate-800 border-slate-700" : "bg-white border-[#f2f4f6]"
          }`}>
          <div className="flex justify-between items-end">
            <div>
              <p className="text-[10px] font-black text-[#767586] uppercase tracking-widest mb-2">Completion Rate</p>
              <h4 className="text-6xl font-black text-[#4b41e1] tracking-tighter">{completionRate}%</h4>
            </div>
            <div className="text-right">
              <p className="text-[10px] font-black text-[#767586] uppercase tracking-widest mb-1">Log</p>
              <p className={`font-bold ${dark ? "text-slate-300" : "text-[#191c1e]"}`}>
                {completedCount} of {total} Done
              </p>
            </div>
          </div>
          {/* Visual Bar */}
          <div className={`mt-8 h-2 w-full rounded-full overflow-hidden ${dark ? "bg-slate-700" : "bg-[#f2f4f6]"}`}>
            <div
              className="h-full bg-[#4b41e1] transition-all duration-700 ease-out"
              style={{ width: `${completionRate}%` }}
            />
          </div>
        </div>

        {/* PRIORITY BREAKDOWN: High, Medium, Low */}
        <div className={`p-8 rounded-[2.5rem] border shadow-sm transition-colors ${dark ? "bg-slate-800 border-slate-700" : "bg-white border-[#f2f4f6]"
          }`}>
          <p className="text-[10px] font-black uppercase tracking-widest text-[#767586] mb-6">Priority Distribution</p>
          <div className="space-y-6">
            {(['high', 'medium', 'low'] as const).map((p) => (
              <div key={p} className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className={`w-3 h-3 rounded-full ${p === 'high' ? 'bg-red-500' : p === 'medium' ? 'bg-yellow-500' : 'bg-green-500'}`} />
                  <span className={`font-bold capitalize ${dark ? "text-slate-200" : "text-[#191c1e]"}`}>
                    {p} Priority
                  </span>
                </div>
                <div className="flex items-center gap-4">
                  <span className="text-sm font-bold text-[#767586]">{priorities[p]} Tasks</span>
                  <div className={`w-24 h-1.5 rounded-full overflow-hidden ${dark ? "bg-slate-700" : "bg-[#f2f4f6]"}`}>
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

export default ActivityView;