import React, { useState } from 'react';
import Swal from 'sweetalert2';
import { type Task } from '../types';
import { supabase } from '../../supabaseClient'; // Ensure this import is correct

interface HomeViewProps {
  tasks: Task[];
  setTasks: React.Dispatch<React.SetStateAction<Task[]>>;
  dark: boolean;
  user: any; // We need the user to save tasks to their ID
}

const HomeView: React.FC<HomeViewProps> = ({ tasks, setTasks, dark, user }) => {
  const [activeFilter, setActiveFilter] = useState('All');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newPriority, setNewPriority] = useState<'low' | 'medium' | 'high'>('medium');
  const [newTime, setNewTime] = useState('12:00');

  const Toast = Swal.mixin({
    toast: true,
    position: 'top',
    showConfirmButton: false,
    timer: 2000,
    background: dark ? '#1e293b' : '#ffffff',
    color: dark ? '#f8fafc' : '#191c1e',
    iconColor: '#4b41e1',
  });

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return "Good morning.";
    if (hour < 18) return "Focus on";
    return "Winding down.";
  };

  // 1. TOGGLE TASK (Supabase Update)
  const toggleTask = async (id: string) => {
    const task = tasks.find(t => t.id === id);
    if (!task) return;

    const newStatus = task.status === 'active' ? 'completed' : 'active';

    const { error } = await supabase
      .from('tasks')
      .update({ status: newStatus })
      .eq('id', id);

    if (error) {
      Toast.fire({ icon: 'error', title: 'Sync Error' });
    } else {
      if (newStatus === 'completed') Toast.fire({ icon: 'success', title: 'Objective Secured' });
      setTasks(prev => prev.map(t => t.id === id ? { ...t, status: newStatus } : t));
    }
  };

  // 2. SAVE TASK (Supabase Insert)
  const handleSaveTask = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim() || !user) return;

    const newTaskData = {
      title: newTitle,
      time: newTime,
      priority: newPriority,
      status: 'active',
      user_id: user.id, // Links task to current user
      tag: "General",
    };

    const { data, error } = await supabase
      .from('tasks')
      .insert([newTaskData])
      .select();

    if (error) {
      Toast.fire({ icon: 'error', title: 'Upload Failed' });
      console.error(error);
    } else if (data) {
      setTasks((prev) => [data[0], ...prev]);
      setIsModalOpen(false);
      setNewTitle('');
      setNewTime('12:00');
      Toast.fire({ icon: 'success', title: 'Objective Synchronized' });
    }
  };

  // 3. DELETE TASK (Supabase Delete)
  const handleDeleteRequest = (taskId: string) => {
    Swal.fire({
      title: 'Discard Objective?',
      text: "This action cannot be undone.",
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#e71414',
      cancelButtonColor: dark ? '#334155' : '#f2f4f6',
      background: dark ? '#1e293b' : '#ffffff',
      color: dark ? '#f8fafc' : '#191c1e',
      confirmButtonText: 'Yes, Delete',
      borderRadius: '2rem',
    }).then(async (result) => {
      if (result.isConfirmed) {
        const { error } = await supabase
          .from('tasks')
          .delete()
          .eq('id', taskId);

        if (error) {
          Toast.fire({ icon: 'error', title: 'Delete Failed' });
        } else {
          setTasks(prev => prev.filter(t => t.id !== taskId));
          Toast.fire({ icon: 'success', title: 'Objective Removed' });
        }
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
    <div className={`pb-48 min-h-screen transition-colors duration-500 ${dark ? 'bg-[#0f172a]' : 'bg-[#f7f9fb]'}`}>

      {/* Header */}
      <header className={`backdrop-blur-md sticky top-0 z-50 flex justify-between items-center px-6 py-4 border-b transition-colors duration-500 ${dark ? 'bg-[#0f172a]/80 border-slate-800' : 'bg-white/80 border-[#eceef0]'}`}>
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-[#4b41e1] flex items-center justify-center text-white font-black italic shadow-lg shadow-[#4b41e1]/20">S</div>
          <span className={`font-black text-xl tracking-tighter italic uppercase ${dark ? "text-white" : "text-[#4b41e1]"}`}>
            SwiftTask
          </span>
        </div>
      </header>

      <main className="px-6 pt-10 max-w-2xl mx-auto">
        <section className="mb-10">
          <h2 className={`text-[3.5rem] font-bold tracking-tighter leading-[1.1] transition-colors duration-500 ${dark ? 'text-white' : 'text-[#191c1e]'}`}>
            {getGreeting()} <br /> what matters.
          </h2>
          <p className={`${dark ? 'text-slate-400' : 'text-[#767586]'} text-lg mt-2 opacity-70`}>
            You have {tasks.filter(t => t.status === 'active').length} tasks to prioritize.
          </p>
        </section>

        {/* Filters */}
        <div className={`flex gap-2 mb-8 p-1.5 rounded-full w-fit transition-colors ${dark ? 'bg-slate-800' : 'bg-[#f2f4f6]'}`}>
          {['All', 'Active', 'Completed'].map(f => (
            <button
              key={f}
              onClick={() => setActiveFilter(f)}
              className={`px-6 py-2 rounded-full text-[11px] font-black uppercase tracking-widest transition-all ${activeFilter === f
                ? (dark ? 'bg-[#4b41e1] text-white shadow-lg' : 'bg-white text-[#4b41e1] shadow-sm')
                : (dark ? 'text-slate-400' : 'text-[#767586]')
                }`}
            >
              {f}
            </button>
          ))}
        </div>

        {/* Task Cards */}
        <div className="space-y-4">
          {filtered.map(task => (
            <div key={task.id} className="group relative flex items-center gap-3">
              {/* Task Content Card */}
              <div
                onClick={() => toggleTask(task.id)}
                className={`flex-1 p-6 rounded-[2rem] flex items-center gap-5 transition-all border active:scale-[0.98] cursor-pointer ${dark ? 'bg-[#1e293b] border-slate-800' : 'bg-white border-[#f2f4f6]'
                  }`}
              >
                <div className={`w-6 h-6 border-2 rounded-lg flex items-center justify-center transition-colors ${task.status === 'completed' ? 'bg-[#4b41e1] border-[#4b41e1]' : (dark ? 'border-slate-700' : 'border-[#eceef0]')
                  }`}>
                  {task.status === 'completed' && <span className="text-white text-xs">✓</span>}
                </div>
                <div className="flex-1 text-left">
                  <div className="flex justify-between items-start">
                    <div className="flex gap-2 items-center mb-1">
                      <span className="text-[9px] font-black uppercase tracking-widest text-[#4b41e1] bg-[#4b41e1]/10 px-2 py-0.5 rounded">{task.tag}</span>
                      <span className={`text-[9px] font-black uppercase px-2 py-0.5 rounded ${task.priority === 'high' ? 'bg-red-500/10 text-red-500' :
                          task.priority === 'medium' ? 'bg-yellow-500/10 text-yellow-500' :
                            'bg-green-500/10 text-green-500'
                        }`}>{task.priority}</span>
                    </div>
                    <span className={`text-[10px] font-bold ${dark ? 'text-slate-500' : 'text-[#767586]'}`}>{task.time}</span>
                  </div>
                  <h3 className={`font-bold text-lg transition-colors ${task.status === 'completed' ? 'opacity-30 line-through' : (dark ? 'text-slate-100' : 'text-[#191c1e]')}`}>{task.title}</h3>
                </div>
              </div>

              {/* UNIFORM WASTE BIN BUTTON */}
              {task.status === 'completed' && (
                <button
                  onClick={(e) => { e.stopPropagation(); handleDeleteRequest(task.id); }}
                  className={`w-20 self-stretch rounded-[2rem] transition-all active:scale-95 flex items-center justify-center border ${dark
                      ? 'bg-red-500/10 text-red-500 border-red-500/20 hover:bg-red-500/20'
                      : 'bg-red-50 text-red-500 border-red-100 hover:bg-red-100'
                    }`}
                >
                  <svg
                    width="24"
                    height="24"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M3 6h18"></path>
                    <path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"></path>
                    <path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"></path>
                    <line x1="10" y1="11" x2="10" y2="17"></line>
                    <line x1="14" y1="11" x2="14" y2="17"></line>
                  </svg>
                </button>
              )}
            </div>
          ))}
        </div>
      </main>

      {/* Floating Add Button */}
      <button onClick={() => setIsModalOpen(true)} className="fixed bottom-32 right-8 w-16 h-16 bg-[#4b41e1] text-white rounded-[1.5rem] shadow-2xl flex items-center justify-center text-3xl z-40 hover:scale-105 active:scale-95 transition-all">+</button>

      {/* NEW TASK MODAL */}
      {isModalOpen && (
        <div className="fixed inset-0 z-[200] flex items-end sm:items-center justify-center p-4">
          <div className="absolute inset-0 bg-[#0f172a]/80 backdrop-blur-sm" onClick={() => setIsModalOpen(false)}></div>
          <form onSubmit={handleSaveTask} className={`relative w-full max-w-md rounded-[2.5rem] p-8 shadow-2xl animate-in slide-in-from-bottom duration-300 ${dark ? 'bg-[#1e293b] text-white' : 'bg-white text-[#191c1e]'}`}>
            <button type="button" onClick={() => setIsModalOpen(false)} className={`absolute top-6 right-6 w-10 h-10 flex items-center justify-center rounded-full transition-all active:scale-90 ${dark ? 'bg-slate-800 text-slate-300' : 'bg-[#f2f4f6] text-[#191c1e]'}`}>
              <span className="text-xl font-black">✕</span>
            </button>
            <h3 className="text-2xl font-black tracking-tighter mb-8">New Task</h3>
            <div className="space-y-6">
              <div>
                <label className="text-[10px] font-black uppercase tracking-widest text-[#767586] block mb-2">Title</label>
                <input autoFocus value={newTitle} onChange={(e) => setNewTitle(e.target.value)} className={`w-full border-none rounded-2xl p-5 font-bold outline-none focus:ring-2 ring-[#4b41e1]/10 text-lg ${dark ? 'bg-slate-800 text-white placeholder:text-slate-600' : 'bg-[#f2f4f6] text-[#191c1e]'}`} placeholder="What's the goal?" />
              </div>
              <div>
                <label className="text-[10px] font-black uppercase tracking-widest text-[#767586] block mb-2">Schedule Time</label>
                <input type="time" value={newTime} onChange={(e) => setNewTime(e.target.value)} className={`w-full border-none rounded-2xl p-5 font-bold outline-none ${dark ? 'bg-slate-800 text-[#4b41e1]' : 'bg-[#f2f4f6] text-[#4b41e1]'}`} />
              </div>
              <div>
                <label className="text-[10px] font-black uppercase tracking-widest text-[#767586] block mb-2">Priority</label>
                <div className="flex gap-2">
                  {(['low', 'medium', 'high'] as const).map((p) => (
                    <button key={p} type="button" onClick={() => setNewPriority(p)} className={`flex-1 py-4 rounded-xl text-[10px] font-black uppercase tracking-widest border-2 transition-all ${newPriority === p ? 'border-[#4b41e1] bg-[#4b41e1]/5 text-[#4b41e1]' : (dark ? 'border-slate-800 text-slate-500' : 'border-[#f2f4f6] text-[#767586]')}`}>{p}</button>
                  ))}
                </div>
              </div>
              <button type="submit" className="w-full bg-[#4b41e1] text-white py-5 rounded-2xl font-black uppercase tracking-[0.2em] text-xs shadow-xl shadow-[#4b41e1]/20 mt-4 active:scale-95 transition-transform">Confirm Task</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};

export default HomeView;