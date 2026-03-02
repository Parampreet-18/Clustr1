import React, { useState } from 'react';
import { EyeOff, Mail, ArrowRight, ArrowLeft, Sparkles } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { Navigate } from 'react-router-dom';

const App = () => {
  const { user, signIn, signUp, loading } = useAuth();
  
  const [isSignUp, setIsSignUp] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [username, setUsername] = useState('');
  const [originalUsername, setOriginalUsername] = useState('');
  const [userId, setUserId] = useState('');
  const [error, setError] = useState(null);
  const [showPassword, setShowPassword] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      setError(null);
      if (isSignUp) {
        await signUp(email, password, originalUsername, userId);
      } else {
        await signIn(email, password);
      }
    } catch (err) {
      console.error('Auth error:', err);
      setError(err.message || "An authentication error occurred.");
    }
  };

  if (loading) return <LoadingScreen />;
  
  // Standard routing method as per your project requirements
  if (user) return <Navigate to="/feed" replace />;

  return (
    <div className="min-h-screen bg-[#1a0b5e] flex items-center justify-center p-6 font-sans text-white overflow-hidden relative">
      
      {/* Background Orbital Elements */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <div className="absolute top-[10%] left-[5%] w-64 h-64 bg-cyan-500/10 rounded-full blur-[100px] animate-pulse"></div>
        <div className="absolute bottom-[10%] right-[5%] w-80 h-80 bg-purple-600/10 rounded-full blur-[120px] animate-bounce duration-[10000ms]"></div>
      </div>

      <div className="max-w-6xl w-full grid md:grid-cols-2 gap-16 items-center z-10">
        
        {/* Left Side: Brand Identity */}
        <div className={`hidden md:flex flex-col space-y-10 transition-all duration-1000 transform ${!isSignUp ? 'translate-x-0' : 'translate-x-4'}`}>
          <div className="flex flex-col gap-6">
            <div className="relative w-20 h-20 group">
               <div className="absolute inset-0 border-2 border-cyan-400/30 rounded-full scale-125 animate-[spin_10s_linear_infinite]"></div>
               <div className="relative bg-white rounded-2xl p-2 shadow-[0_0_40px_rgba(34,211,238,0.2)] flex items-center justify-center">
                  <svg viewBox="0 0 100 100" className="w-full h-full">
                    <path d="M75,25 C60,10 30,15 20,40 C10,65 25,85 50,90 C75,95 85,75 85,75" fill="none" stroke="#1a0b5e" strokeWidth="12" strokeLinecap="round" />
                    <circle cx="75" cy="25" r="7" fill="#22d3ee" />
                    <circle cx="25" cy="75" r="7" fill="#d946ef" />
                  </svg>
               </div>
            </div>

            <div className="space-y-2">
              <h2 className="text-5xl font-black tracking-tighter text-white">
                clust<span className="text-cyan-400">r</span>
              </h2>
              <div className="flex items-center gap-2 text-cyan-400/80 font-medium tracking-widest text-xs uppercase">
                <Sparkles size={14} />
                Connecting the Dots
              </div>
            </div>
          </div>

          <div className="space-y-6 max-w-sm">
            <h1 className="text-4xl font-light leading-tight">
              {isSignUp ? "Create your" : "Continue your"} <br />
              <span className="font-bold border-b-2 border-cyan-500/50">journey of learning</span>
            </h1>
            <p className="text-sm text-gray-400 leading-relaxed">
              {isSignUp 
                ? "Join our global cluster of learners and teachers. Set up your unique identity to start exploring the feed."
                : "Sign in to continue your journey and access your personalized learning network."}
            </p>
          </div>
        </div>

        {/* Right Side: Auth Card */}
        <div className="flex justify-center md:justify-end">
          <div className="w-full max-w-md bg-white/5 backdrop-blur-2xl border border-white/10 rounded-[40px] p-8 md:p-10 shadow-2xl relative transition-all duration-500">
            
            <div className="text-center mb-8">
               <h3 className="text-2xl font-bold mb-2">
                  {isSignUp ? 'Create Account' : 'Welcome Back'}
               </h3>
               <p className="text-xs text-white/50">
                  {isSignUp ? 'Sign up to start learning and teaching' : 'Sign in to continue your journey'}
               </p>
            </div>

            {error && (
              <div className="mb-6 p-4 bg-red-500/10 border border-red-500/50 rounded-2xl text-[13px] text-red-400 flex items-center gap-2">
                <div className="w-1.5 h-1.5 rounded-full bg-red-400" />
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="flex flex-col gap-4">
              {isSignUp && (
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1.5">
                    <label className="text-[10px] uppercase font-bold tracking-widest text-cyan-400/70 ml-1">Username</label>
                    <input
                      type="text"
                      value={username}
                      onChange={e => {
                        const original = e.target.value;
                        const cleaned = original.toLowerCase().replace(/[^a-z0-9]/g, '');
                        setUsername(cleaned);
                        setOriginalUsername(original);
                      }}
                      placeholder="e.g. alex"
                      required={isSignUp}
                      minLength={3}
                      maxLength={20}
                      className="w-full bg-black/20 border border-white/10 rounded-xl px-4 py-3 text-sm focus:border-cyan-500 outline-none transition-all text-white"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-[10px] uppercase font-bold tracking-widest text-cyan-400/70 ml-1">User ID</label>
                    <input
                      type="text"
                      value={userId}
                      onChange={e => setUserId(e.target.value.replace(/[^a-zA-Z0-9]/g, ''))}
                      placeholder="ID_123"
                      required={isSignUp}
                      minLength={4}
                      maxLength={15}
                      className="w-full bg-black/20 border border-white/10 rounded-xl px-4 py-3 text-sm focus:border-cyan-500 outline-none transition-all text-white"
                    />
                  </div>
                </div>
              )}

              <div className="space-y-1.5">
                <label className="text-[10px] uppercase font-bold tracking-widest text-cyan-400/70 ml-1">Email address</label>
                <div className="relative">
                  <input
                    type="email"
                    value={email}
                    onChange={e => setEmail(e.target.value)}
                    placeholder="nexus@clustr.io"
                    required
                    className="w-full bg-black/20 border border-white/10 rounded-xl px-4 py-3 text-sm focus:border-cyan-500 outline-none transition-all text-white"
                  />
                  <Mail className="absolute right-4 top-1/2 -translate-y-1/2 w-4 h-4 opacity-20" />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-[10px] uppercase font-bold tracking-widest text-cyan-400/70 ml-1">Password</label>
                <div className="relative">
                  <input
                    type={showPassword ? "text" : "password"}
                    value={password}
                    onChange={e => setPassword(e.target.value)}
                    placeholder="••••••••"
                    required
                    minLength={6}
                    className="w-full bg-black/20 border border-white/10 rounded-xl px-4 py-3 text-sm focus:border-cyan-500 outline-none transition-all tracking-widest text-white"
                  />
                  <button 
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-4 top-1/2 -translate-y-1/2 opacity-20 hover:opacity-100 transition-opacity"
                  >
                    <EyeOff className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <button
                type="submit"
                className="w-full mt-4 px-6 py-4 rounded-2xl bg-gradient-to-r from-cyan-400 to-blue-500 text-[#1a0b5e] text-sm font-black uppercase tracking-widest shadow-lg shadow-cyan-500/20 hover:scale-[1.02] active:scale-[0.98] transition-all flex items-center justify-center gap-2 group"
              >
                {isSignUp ? 'Create Account' : 'Sign In'}
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </button>
            </form>

            <div className="mt-8 pt-6 border-t border-white/5 text-center">
               <p className="text-xs text-white/40 mb-4">
                  {isSignUp ? 'Already have a Clustr identity?' : "Don't have an account?"}
               </p>
               <button
                  onClick={() => {
                    setIsSignUp(!isSignUp);
                    setError(null);
                  }}
                  className="w-full py-3 rounded-xl border border-white/10 hover:bg-white/5 text-xs font-semibold transition-all flex items-center justify-center gap-2 text-white"
               >
                  {isSignUp ? (
                    <><ArrowLeft size={14} /> Back to Sign In</>
                  ) : (
                    <>Sign Up <ArrowRight size={14} /></>
                  )}
               </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

const LoadingScreen = () => (
  <div className="min-h-screen bg-[#1a0b5e] flex items-center justify-center">
    <div className="flex flex-col items-center gap-6">
      <div className="relative w-16 h-16">
        <div className="absolute inset-0 border-4 border-white/10 rounded-full"></div>
        <div className="absolute inset-0 border-4 border-t-cyan-400 rounded-full animate-spin"></div>
      </div>
      <p className="text-cyan-400/60 text-xs font-bold tracking-[0.3em] uppercase animate-pulse">Initializing Clustr…</p>
    </div>
  </div>
);

export default App;