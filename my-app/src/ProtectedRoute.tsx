import React, { useEffect, useState } from 'react';
import { Navigate } from 'react-router-dom';
import { supabase } from '../supabaseClient';

const ProtectedRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // undefined = checking, null = logged out, object = logged in
  const [session, setSession] = useState<any>(undefined);

  useEffect(() => {
    // Check current session
    supabase.auth.getSession().then(({ data: { session: currentSession } }) => {
      setSession(currentSession);
    });

    // Listen for sign-out/sign-in
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, currentSession) => {
      setSession(currentSession);
    });

    return () => subscription.unsubscribe();
  }, []);

  // While checking, show your custom loader
  if (session === undefined) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#f7f9fb]">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-[#4b41e1]"></div>
      </div>
    );
  }

  // If definitely no session, kick to login
  if (!session) {
    return <Navigate to="/login" replace />;
  }

  // If session exists, show the Dashboard
  return <>{children}</>;
};

export default ProtectedRoute;