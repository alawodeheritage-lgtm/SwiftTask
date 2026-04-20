import React, { useState, useEffect } from 'react';
import { supabase } from '../supabaseClient';
import { useNavigate } from 'react-router-dom';
import { type Task } from './types';
import Home from './views/Home';
import Activity from './views/Activity';
import Focus from './views/Focus';
import Settings from './views/Settings';

const Dashboard: React.FC = () => {
  const [currentTab, setCurrentTab] = useState('Home');
  const navigate = useNavigate();
  const [user, setUser] = useState<any>(null);
  const [tasks, setTasks] = useState<Task[]>([]);

  // 1. PERSISTENT DARK MODE LOGIC
  const [dark, setDark] = useState<boolean>(() => {
    const savedDark = localStorage.getItem('swifttask_darkmode');
    return savedDark === 'true';
  });

  // --- NEW: PERSISTENT NOTIFICATION LOGIC ---
  const [notificationsEnabled, setNotificationsEnabled] = useState<boolean>(() => {
    const savedNotif = localStorage.getItem('swifttask_notifs');
    return savedNotif !== 'false'; // Default to true if never set
  });

  // Save Notif changes
  useEffect(() => {
    localStorage.setItem('swifttask_notifs', notificationsEnabled.toString());
  }, [notificationsEnabled]);

  // Request Browser Permission once on mount
  useEffect(() => {
    if ("Notification" in window && Notification.permission !== "granted" && Notification.permission !== "denied") {
      Notification.requestPermission();
    }
  }, []);
  // ------------------------------------------

  useEffect(() => {
    localStorage.setItem('swifttask_darkmode', dark.toString());
    if (dark) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [dark]);

  useEffect(() => {
    const initialize = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      if (session) {
        setUser(session.user);
        const { data, error } = await supabase
          .from('tasks')
          .select('*')
          .eq('user_id', session.user.id)
          .order('created_at', { ascending: false });

        if (!error && data) setTasks(data);
      } else {
        navigate('/login');
      }
    };

    initialize();

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
      if (!session) navigate('/login');
    });

    return () => subscription.unsubscribe();
  }, [navigate]);

  const handleLogout = async () => {
    await supabase.auth.signOut();
    navigate('/login');
  };

  const renderContent = () => {
    const fullName = user?.user_metadata?.full_name || user?.user_metadata?.first_name || "User";

    const userData = {
      firstName: fullName.split(" ")[0],
      full_name: fullName,
      email: user?.email || ""
    };

    const userInitial = userData.firstName.charAt(0).toUpperCase();

    switch (currentTab) {
      case 'Home':
        return (
          <Home
            tasks={tasks}
            setTasks={setTasks}
            dark={dark}
            user={user}
            userInitial={userInitial}
          />
        );
      case 'Activity':
        return <Activity tasks={tasks} dark={dark} userInitial={userInitial} />;
      case 'Focus':
        return (
          <Focus
            dark={dark}
            userInitial={userInitial}
            notificationsEnabled={notificationsEnabled} // Integrated Notif logic
          />
        );
      case 'Settings':
        return (
          <Settings
            dark={dark}
            setDark={setDark}
            notificationsEnabled={notificationsEnabled} // Integrated Notif logic
            setNotificationsEnabled={setNotificationsEnabled} // Integrated Notif logic
            user={userData}
            onLogout={handleLogout}
          />
        );
      default:
        return (
          <Home
            tasks={tasks}
            setTasks={setTasks}
            dark={dark}
            user={user}
            userInitial={userInitial}
          />
        );
    }
  };

  return (
    <div className={`min-h-screen transition-colors duration-500 ${dark ? "bg-[#0f172a] text-slate-100" : "bg-[#f7f9fb] text-[#191c1e]"}`}>
      <div className="animate-in fade-in duration-500">
        {renderContent()}
      </div>

      <nav className={`fixed bottom-0 left-0 w-full flex justify-around items-center px-8 py-6 backdrop-blur-2xl border-t z-[100] rounded-t-[2rem] transition-all duration-500 ${dark ? "bg-[#1e293b]/95 border-slate-700" : "bg-white/95 border-[#eceef0]"}`}>
        <NavItem label="Home" isActive={currentTab === 'Home'} onClick={() => setCurrentTab('Home')} />
        <NavItem label="Activity" isActive={currentTab === 'Activity'} onClick={() => setCurrentTab('Activity')} />
        <NavItem label="Focus" isActive={currentTab === 'Focus'} onClick={() => setCurrentTab('Focus')} />
        <NavItem label="Settings" isActive={currentTab === 'Settings'} onClick={() => setCurrentTab('Settings')} />
      </nav>
    </div>
  );
};

const NavItem = ({ label, isActive, onClick }: { label: string, isActive: boolean, onClick: () => void }) => (
  <button onClick={onClick} className="flex flex-col items-center gap-1 group outline-none border-none bg-transparent cursor-pointer">
    <span className={`text-[13px] font-bold tracking-wide transition-all duration-300 ${isActive ? "text-[#4b41e1] scale-105" : "text-[#94a3b8]"}`}>
      {label}
    </span>
    <div className={`w-1.5 h-1.5 rounded-full bg-[#4b41e1] transition-all duration-300 ${isActive ? "opacity-100 scale-100" : "opacity-0 scale-0"}`} />
  </button>
);

export default Dashboard;