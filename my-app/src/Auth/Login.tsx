import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, EyeOff } from 'lucide-react';
import { supabase } from '../../supabaseClient';
import Swal from 'sweetalert2';

const Login: React.FC = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [checkingAuth, setCheckingAuth] = useState(true);
  const navigate = useNavigate();

  // Check for existing session on mount (Anti-Flicker)
  useEffect(() => {
    const checkSession = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      if (session) {
        navigate('/dashboard');
      } else {
        setCheckingAuth(false);
      }
    };
    checkSession();
  }, [navigate]);

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) {
      setLoading(false);
      Swal.fire({
        icon: 'error',
        title: 'Authentication Failed',
        text: error.message,
        confirmButtonColor: '#4b41e1',
        background: '#fff',
        borderRadius: '2rem',
      });
    } else {
      setLoading(false);

      const Toast = Swal.mixin({
        toast: true,
        position: 'top',
        showConfirmButton: false,
        timer: 1500,
        timerProgressBar: true,
        background: '#fff',
        color: '#191c1e',
      });

      await Toast.fire({
        icon: 'success',
        title: 'Access Granted',
        text: 'Welcome back to SwiftTask'
      });

      navigate('/dashboard');
    }
  };

  // Show Loader while checking session
  if (checkingAuth) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#f7f9fb]">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-[#4b41e1]"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#f7f9fb] flex items-center justify-center font-['Inter'] p-6">
      <div className="w-full max-w-[850px] grid grid-cols-1 lg:grid-cols-12 bg-white rounded-[2rem] overflow-hidden shadow-[0_40px_100px_-20px_rgba(0,0,0,0.05)]">

        {/* Left Side: Branding */}
        <div className="lg:col-span-5 bg-[#4b41e1] p-10 lg:p-14 text-white flex flex-col justify-between relative overflow-hidden">
          <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full blur-3xl -mr-32 -mt-32"></div>
          <div className="relative z-10">
            <div className="w-12 h-12 bg-white rounded-xl flex items-center justify-center mb-8 shadow-lg">
              <span className="text-[#4b41e1] font-black text-2xl font-['Manrope']">S</span>
            </div>
            <h1 className="text-4xl lg:text-5xl font-extrabold font-['Manrope'] tracking-tighter leading-tight">
              Master Your <br /> Workflow.
            </h1>
          </div>
          <div className="relative z-10 opacity-60">
            <p className="text-sm font-medium tracking-widest uppercase mb-2">System v4.0</p>
            <p className="text-xs italic">"Efficiency meets modern engineering."</p>
          </div>
        </div>

        {/* Right Side: Form */}
        <div className="lg:col-span-7 p-10 lg:p-16 bg-white">
          <div className="max-w-md mx-auto">
            <header className="mb-8">
              <h2 className="text-3xl font-bold text-[#191c1e] tracking-tight mb-3">Sign In</h2>
              <p className="text-[#767586] text-sm">Welcome back to your digital TaskMaster.</p>
            </header>

            <form className="space-y-6" onSubmit={handleAuth}>
              <div className="group">
                <label className="block text-[10px] font-black uppercase tracking-[0.2em] text-[#767586] mb-2 group-focus-within:text-[#4b41e1] transition-colors">
                  Email
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@swifttask.com"
                  className="w-full bg-white border border-[#e1e3e5] focus:border-[#4b41e1] focus:outline-none focus:ring-0 py-4 px-4 rounded-xl transition-all duration-300 placeholder:text-[#767586]/40 font-medium"
                />
              </div>

              <div className="group">
                <div className="flex justify-between items-end mb-2">
                  <label className="text-[10px] font-black uppercase tracking-[0.2em] text-[#767586] group-focus-within:text-[#4b41e1] transition-colors">
                    Password
                  </label>
                  <a href="#" className="text-[10px] font-bold text-[#4b41e1] hover:underline uppercase tracking-wider">Forgot?</a>
                </div>
                <div className="relative">
                  <input
                    type={showPassword ? "text" : "password"}
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full bg-white border border-[#e1e3e5] focus:border-[#4b41e1] focus:outline-none focus:ring-0 py-4 px-4 pr-12 rounded-xl transition-all duration-300 placeholder:text-[#767586]/40 font-medium"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-[#767586] hover:text-[#4b41e1] transition-colors flex items-center justify-center"
                  >
                    {showPassword ? <EyeOff size={20} strokeWidth={2.5} /> : <Eye size={20} strokeWidth={2.5} />}
                  </button>
                </div>
              </div>

              <div className="flex items-center space-x-3">
                <input type="checkbox" className="w-5 h-5 rounded-[4px] border border-[#e1e3e5] text-[#4b41e1] focus:ring-0 transition-all cursor-pointer" id="remember" />
                <label htmlFor="remember" className="text-sm font-semibold text-[#191c1e] cursor-pointer">Remember me</label>
              </div>

              <button
                type="submit"
                disabled={loading}
                className={`w-full bg-[#4b41e1] text-white py-5 rounded-2xl font-bold uppercase tracking-[0.3em] text-xs shadow-xl shadow-[#4b41e1]/20 hover:scale-[1.02] active:scale-[0.98] transition-all duration-200 mt-2 ${loading ? 'opacity-70 cursor-wait' : ''}`}
              >
                {loading ? "Authenticating..." : "Authenticate Access"}
              </button>
            </form>

            <footer className="mt-12 pt-8 border-t border-[#f2f4f6] text-center">
              <p className="text-sm text-[#767586]">
                New to the system?{' '}
                <Link to="/signup" className="text-[#4b41e1] font-bold hover:underline">
                  Create Account
                </Link>
              </p>
            </footer>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;