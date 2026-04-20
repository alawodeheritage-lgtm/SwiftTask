import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, EyeOff } from 'lucide-react';
import Swal from 'sweetalert2';
import { supabase } from '../../supabaseClient';

const Signup: React.FC = () => {
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  // Logic states
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [authChecking, setAuthChecking] = useState(true); // Initial session check

  const navigate = useNavigate();

  // 1. SILENT CHECK FOR SESSION (Prevents form flicker)
  useEffect(() => {
    const checkUser = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      if (session) {
        navigate('/dashboard', { replace: true });
      } else {
        setAuthChecking(false); // Only show form if no session exists
      }
    };
    checkUser();
  }, [navigate]);

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    if (password !== confirmPassword) {
      setLoading(false);
      setError("Passwords do not match");
      return;
    }

    const { error: sbError } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          full_name: fullName,
        }
      }
    });

    if (sbError) {
      setLoading(false);
      Swal.fire({
        icon: 'error',
        title: 'Signup Failed',
        text: sbError.message,
        confirmButtonColor: '#4b41e1',
        background: '#fff',
        borderRadius: '2rem',
      });
    } else {
      setLoading(false);
      await Swal.fire({
        icon: 'success',
        title: 'Account Created!',
        text: 'Your workspace is ready. Please sign in to continue.',
        confirmButtonColor: '#4b41e1',
        background: '#fff',
        borderRadius: '2rem',
      });
      navigate('/login');
    }
  };

  // 2. THE LOADER SCREEN
  if (authChecking) {
    return (
      <div className="min-h-screen bg-[#f7f9fb] flex items-center justify-center">
        <div className="w-8 h-8 border-4 border-[#4b41e1] border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  // 3. THE UI (Only renders if NOT logged in)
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
              Join <br /> SwiftTask.
            </h1>
          </div>
          <div className="relative z-10 opacity-60">
            <p className="text-sm font-medium tracking-widest uppercase mb-2">System v4.0</p>
            <p className="text-xs italic">"Efficiency meets modern engineering."</p>
          </div>
        </div>

        {/* Right Side: The Form */}
        <div className="lg:col-span-7 p-10 lg:p-16 bg-white">
          <div className="max-w-md mx-auto">
            <header className="mb-8">
              <h2 className="text-2xl font-bold text-[#191c1e] tracking-tight mb-2">Create Account</h2>
              <p className="text-[#767586] text-sm">Start your journey into deep focus.</p>
            </header>

            <form className="space-y-5" onSubmit={handleSignup}>
              <div className="group">
                <label className="block text-[10px] font-black uppercase tracking-[0.2em] text-[#767586] mb-2 group-focus-within:text-[#4b41e1] transition-colors">
                  Full Name
                </label>
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Leonardo Da Vinci"
                  className="w-full bg-white border border-[#e1e3e5] focus:border-[#4b41e1] focus:outline-none focus:ring-0 py-3.5 px-4 rounded-xl transition-all duration-300 placeholder:text-[#767586]/40 font-medium text-sm"
                />
              </div>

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
                  className="w-full bg-white border border-[#e1e3e5] focus:border-[#4b41e1] focus:outline-none focus:ring-0 py-3.5 px-4 rounded-xl transition-all duration-300 placeholder:text-[#767586]/40 font-medium text-sm"
                />
              </div>

              <div className="group">
                <label className="block text-[10px] font-black uppercase tracking-[0.2em] text-[#767586] mb-2 group-focus-within:text-[#4b41e1] transition-colors">
                  Password
                </label>
                <div className="relative">
                  <input
                    type={showPassword ? "text" : "password"}
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full bg-white border border-[#e1e3e5] focus:border-[#4b41e1] focus:outline-none focus:ring-0 py-3.5 px-4 pr-12 rounded-xl transition-all duration-300 placeholder:text-[#767586]/40 font-medium text-sm"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-[#767586] hover:text-[#4b41e1] transition-colors flex items-center justify-center"
                  >
                    {showPassword ? <EyeOff size={18} strokeWidth={2.5} /> : <Eye size={18} strokeWidth={2.5} />}
                  </button>
                </div>
              </div>

              <div className="group">
                <label className="block text-[10px] font-black uppercase tracking-[0.2em] text-[#767586] mb-2 group-focus-within:text-[#4b41e1] transition-colors">
                  Confirm Password
                </label>
                <div className="relative">
                  <input
                    type={showConfirmPassword ? "text" : "password"}
                    required
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="••••••••"
                    className={`w-full bg-white border ${error ? 'border-red-400' : 'border-[#e1e3e5]'} focus:border-[#4b41e1] focus:outline-none focus:ring-0 py-3.5 px-4 pr-12 rounded-xl transition-all duration-300 placeholder:text-[#767586]/40 font-medium text-sm`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-[#767586] hover:text-[#4b41e1] transition-colors flex items-center justify-center"
                  >
                    {showConfirmPassword ? <EyeOff size={18} strokeWidth={2.5} /> : <Eye size={18} strokeWidth={2.5} />}
                  </button>
                </div>
                {error && <p className="text-[10px] text-red-500 mt-2 font-bold uppercase tracking-wider">{error}</p>}
              </div>

              <button
                type="submit"
                disabled={loading}
                className={`w-full bg-[#4b41e1] text-white py-5 rounded-2xl font-bold uppercase tracking-[0.3em] text-xs shadow-xl shadow-[#4b41e1]/20 hover:scale-[1.02] active:scale-[0.98] transition-all duration-200 mt-4 ${loading ? 'opacity-70 cursor-not-allowed' : ''}`}
              >
                {loading ? "Creating..." : "Create Profile"}
              </button>
            </form>

            <footer className="mt-10 pt-6 border-t border-[#f2f4f6] text-center">
              <p className="text-sm text-[#767586]">
                Already have an account?{' '}
                <Link to="/login" className="text-[#4b41e1] font-bold hover:underline">
                  Sign In
                </Link>
              </p>
            </footer>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Signup;