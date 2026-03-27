import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Mail, Lock, Activity, Loader2, AlertCircle } from 'lucide-react';
import { cn } from '../components/Layout';
import { motion, AnimatePresence } from 'framer-motion';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const response = await fetch(`${import.meta.env.VITE_API_URL}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });

      const data = await response.json();

      if (!response.ok) throw new Error(data.detail || 'Failed to login');

      login(data.user, data.access_token);
      navigate('/dashboard');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex bg-gradient-to-br from-slate-950 via-slate-900 to-emerald-950 overflow-hidden relative">
      {/* Abstract Background Elements */}
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none z-0">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] rounded-full bg-emerald-500/10 blur-[120px]" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] rounded-full bg-indigo-500/10 blur-[120px]" />
      </div>

      {/* Form Section */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-6 sm:p-12 z-10 relative">
        <motion.div 
          initial={{ opacity: 0, x: -30 }} 
          animate={{ opacity: 1, x: 0 }} 
          transition={{ duration: 0.6, ease: "easeOut" }}
          className="w-full max-w-md bg-white/5 backdrop-blur-2xl border border-white/10 rounded-3xl shadow-[0_8px_32px_rgba(0,0,0,0.3)] shadow-emerald-900/20 overflow-hidden"
        >
          <div className="p-8 sm:p-10">
            <div className="flex flex-col items-center mb-10">
              <motion.div 
                whileHover={{ scale: 1.05, rotate: 5 }}
                className="rounded-2xl bg-emerald-500/20 p-4 border border-emerald-500/30 mb-5 shadow-[0_0_30px_rgba(16,185,129,0.3)]"
              >
                <Activity className="h-8 w-8 text-emerald-400" />
              </motion.div>
              <h1 className="text-3xl font-bold text-white tracking-wide">Welcome Back</h1>
              <p className="text-slate-300 mt-2 text-sm text-center">Sign in to your Elder monitoring dashboard</p>
            </div>

            <AnimatePresence>
              {error && (
                <motion.div 
                  initial={{ opacity: 0, y: -10, height: 0 }}
                  animate={{ opacity: 1, y: 0, height: 'auto' }}
                  exit={{ opacity: 0, y: -10, height: 0 }}
                  className="mb-6 p-4 rounded-xl bg-rose-500/10 border border-rose-500/20 flex items-start gap-3 overflow-hidden"
                >
                  <AlertCircle className="h-5 w-5 text-rose-400 shrink-0 mt-0.5" />
                  <p className="text-sm text-rose-300">{error}</p>
                </motion.div>
              )}
            </AnimatePresence>

            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-300/80 ml-1">Email</label>
                <div className="relative group">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none transition-colors group-focus-within:text-emerald-400">
                    <Mail className="h-5 w-5 text-slate-500 group-focus-within:text-emerald-400" />
                  </div>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="block w-full pl-11 pr-4 py-3 bg-slate-900/50 border border-white/10 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/50 focus:border-emerald-500/50 transition-all sm:text-sm hover:border-white/20"
                    placeholder="you@example.com"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-300/80 ml-1">Password</label>
                <div className="relative group">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none transition-colors group-focus-within:text-emerald-400">
                    <Lock className="h-5 w-5 text-slate-500 group-focus-within:text-emerald-400" />
                  </div>
                  <input
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="block w-full pl-11 pr-4 py-3 bg-slate-900/50 border border-white/10 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/50 focus:border-emerald-500/50 transition-all sm:text-sm hover:border-white/20"
                    placeholder="••••••••"
                  />
                </div>
              </div>

              <motion.button
                whileHover={{ scale: 1.02, brightness: 1.1 }}
                whileTap={{ scale: 0.98 }}
                type="submit"
                disabled={loading}
                className={cn(
                  "w-full flex justify-center py-3.5 px-4 rounded-xl text-sm font-semibold text-white",
                  "bg-gradient-to-r from-emerald-600 to-emerald-500 hover:from-emerald-500 hover:to-emerald-400",
                  "focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-emerald-500 focus:ring-offset-slate-900",
                  "border border-emerald-500/50 shadow-[0_0_20px_rgba(16,185,129,0.2)]",
                  "transition-all duration-200 disabled:opacity-70 disabled:cursor-not-allowed mt-4"
                )}
              >
                {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : 'Log In Securely'}
              </motion.button>
            </form>

            <p className="mt-8 text-center text-sm text-slate-400">
              Don't have an account?{' '}
              <Link to="/register" className="font-semibold text-emerald-400 hover:text-emerald-300 transition-colors">
                Create one now
              </Link>
            </p>
          </div>
        </motion.div>
      </div>

      {/* Image / Hero Section */}
      <div className="hidden lg:flex w-1/2 relative p-12 items-center justify-center">
        <motion.div 
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.8, delay: 0.2 }}
          className="relative w-full h-full max-h-[800px] rounded-3xl overflow-hidden shadow-2xl shadow-emerald-900/40 border border-white/10"
        >
          {/* Overlay gradient */}
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-900/60 to-transparent z-10" />
          
          <motion.img 
            animate={{ y: [0, -15, 0] }}
            transition={{ repeat: Infinity, duration: 8, ease: "easeInOut" }}
            src="https://images.unsplash.com/photo-1576765608535-5f04d1e3f289?q=80&w=1200" 
            alt="Elder Care Illustration" 
            className="absolute inset-0 w-full h-full object-cover z-0"
          />
          
          <div className="absolute bottom-0 left-0 p-12 z-20 w-full">
            <motion.div 
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.6 }}
              className="bg-white/10 backdrop-blur-xl border border-white/20 p-6 rounded-2xl max-w-lg"
            >
              <h2 className="text-2xl font-bold text-white mb-2">Continuous Care & Monitoring</h2>
              <p className="text-emerald-100/80 leading-relaxed text-sm">
                Empowering care managers and providing families with peace of mind through real-time vital tracking and instant emergency alerts.
              </p>
            </motion.div>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
