import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Mail, Lock, User, Activity, Loader2, AlertCircle, HeartPulse, Users, Baby, CheckCircle2 } from 'lucide-react';
import { cn } from '../components/Layout';
import { motion, AnimatePresence } from 'framer-motion';

export default function Register() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('care_manager');
  const [parentEmail, setParentEmail] = useState('');
  const [gender, setGender] = useState('Father');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const payload = { name, email, password, role };
      if (role === 'child') {
        payload.parent_email = parentEmail;
      } else if (role === 'parent') {
        payload.gender = gender;
      }
      
      const response = await fetch(`${import.meta.env.VITE_API_URL}/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const data = await response.json();
      if (!response.ok) throw new Error(data.detail || 'Failed to register');

      setSuccess(true);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const roles = [
    { id: 'care_manager', label: 'Care Manager', Icon: HeartPulse },
    { id: 'parent', label: 'Parent', Icon: Users },
    { id: 'child', label: 'Child', Icon: Baby },
  ];

  return (
    <div className="min-h-screen flex bg-gradient-to-br from-slate-950 via-slate-900 to-emerald-950 overflow-hidden relative">
      {/* Background Elements */}
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none z-0">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] rounded-full bg-emerald-500/10 blur-[120px]" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] rounded-full bg-indigo-500/10 blur-[120px]" />
      </div>

      {/* Hero Section */}
      <div className="hidden lg:flex w-1/2 relative p-12 items-center justify-center">
        <motion.div 
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.8, delay: 0.1 }}
          className="relative w-full h-full max-h-[800px] rounded-3xl overflow-hidden shadow-2xl shadow-emerald-900/40 border border-white/10"
        >
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-900/40 to-transparent z-10" />
          <motion.img 
            animate={{ y: [0, -10, 0] }}
            transition={{ repeat: Infinity, duration: 6, ease: "easeInOut" }}
            src="https://images.unsplash.com/photo-1579684385127-1ef15d508118?q=80&w=1200" 
            alt="Medical Facility Team" 
            className="absolute inset-0 w-full h-full object-cover z-0"
          />
          <div className="absolute bottom-0 left-0 p-12 z-20 w-full">
            <motion.div 
              initial={{ x: -20, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              transition={{ delay: 0.5 }}
              className="bg-white/10 backdrop-blur-xl border border-white/20 p-6 rounded-2xl max-w-lg"
            >
              <h2 className="text-2xl font-bold text-white mb-2">Join Our Network</h2>
              <p className="text-emerald-100/80 leading-relaxed text-sm">
                Register as a care manager, concerned parent, or family member to keep your loved ones safe with intelligent data tracking.
              </p>
            </motion.div>
          </div>
        </motion.div>
      </div>

      {/* Form Section */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-6 sm:p-12 z-10 relative">
        <motion.div 
          initial={{ opacity: 0, x: 30 }} 
          animate={{ opacity: 1, x: 0 }} 
          transition={{ duration: 0.6, ease: "easeOut" }}
          className="w-full max-w-md bg-white/5 backdrop-blur-2xl border border-white/10 rounded-3xl shadow-[0_8px_32px_rgba(0,0,0,0.3)] shadow-emerald-900/20 overflow-hidden my-4"
        >
          <div className="p-8 sm:p-10">
            <div className="flex flex-col items-center mb-8">
              <motion.div 
                whileHover={{ scale: 1.05, rotate: -5 }}
                className="rounded-2xl bg-emerald-500/20 p-3 border border-emerald-500/30 mb-4 shadow-[0_0_30px_rgba(16,185,129,0.3)]"
              >
                <Activity className="h-8 w-8 text-emerald-400" />
              </motion.div>
              <h1 className="text-3xl font-bold text-white tracking-wide">Create Account</h1>
              <p className="text-slate-300/80 mt-2 text-sm text-center">Set up your secure profile</p>
            </div>

            {success ? (
              <motion.div 
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="flex flex-col items-center justify-center text-center py-6 relative z-20"
              >
                <div className="bg-emerald-500/10 p-5 rounded-full mb-6 border border-emerald-500/20 shadow-[0_0_30px_rgba(16,185,129,0.2)]">
                  <CheckCircle2 className="w-16 h-16 text-emerald-400" />
                </div>
                <h2 className="text-2xl font-bold text-white mb-3">Account Created!</h2>
                <p className="text-slate-400 text-sm mb-10 leading-relaxed max-w-[260px]">
                  Your secure Elder Care profile has been generated successfully.
                </p>
                <Link
                  to="/login"
                  className="w-full flex justify-center items-center py-3.5 px-4 rounded-xl text-sm font-bold text-slate-900 bg-emerald-400 hover:bg-emerald-300 transition-all shadow-[0_0_20px_rgba(52,211,153,0.3)] hover:shadow-[0_0_30px_rgba(52,211,153,0.4)] hover:-translate-y-0.5"
                >
                  Proceed to Login Dashboard
                </Link>
              </motion.div>
            ) : (
              <>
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

            <form onSubmit={handleSubmit} className="space-y-5">
              {/* Animated Role Selector */}
              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-300/80 ml-1">Account Type</label>
                <div className="grid grid-cols-3 gap-2 bg-slate-900/50 p-1 rounded-xl border border-white/5 relative">
                  {roles.map((r) => {
                    const isActive = role === r.id;
                    const Icon = r.Icon;
                    return (
                      <button
                        key={r.id}
                        type="button"
                        onClick={() => setRole(r.id)}
                        className={cn(
                          "relative py-2.5 px-1 flex flex-col items-center justify-center gap-1 rounded-lg transition-colors z-10",
                          isActive ? "text-emerald-300" : "text-slate-500 hover:text-slate-300"
                        )}
                      >
                        {isActive && (
                          <motion.div
                            layoutId="activeRole"
                            className="absolute inset-0 bg-emerald-500/20 border border-emerald-500/40 rounded-lg shadow-[0_0_15px_rgba(16,185,129,0.2)]"
                            initial={false}
                            transition={{ type: "spring", stiffness: 300, damping: 30 }}
                          />
                        )}
                        <Icon className={cn("w-4 h-4 z-20", isActive ? "text-emerald-400" : "text-slate-500")} />
                        <span className="text-[10px] font-semibold tracking-wider uppercase z-20">{r.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-sm font-medium text-slate-300/80 ml-1">Full Name</label>
                <div className="relative group">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none transition-colors group-focus-within:text-emerald-400">
                    <User className="h-5 w-5 text-slate-500 group-focus-within:text-emerald-400" />
                  </div>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="block w-full pl-11 pr-4 py-2.5 bg-slate-900/50 border border-white/10 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/50 focus:border-emerald-500/50 transition-all sm:text-sm hover:border-white/20"
                    placeholder="John Doe"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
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
                    className="block w-full pl-11 pr-4 py-2.5 bg-slate-900/50 border border-white/10 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/50 focus:border-emerald-500/50 transition-all sm:text-sm hover:border-white/20"
                    placeholder="you@example.com"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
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
                    className="block w-full pl-11 pr-4 py-2.5 bg-slate-900/50 border border-white/10 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/50 focus:border-emerald-500/50 transition-all sm:text-sm hover:border-white/20"
                    placeholder="••••••••"
                  />
                </div>
              </div>

              <AnimatePresence>
                {role === 'child' && (
                  <motion.div 
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    className="space-y-1.5 overflow-hidden"
                  >
                    <label className="text-sm font-medium text-slate-300/80 ml-1">Parent's Registered Email</label>
                    <div className="relative group">
                      <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none transition-colors group-focus-within:text-emerald-400">
                        <User className="h-5 w-5 text-slate-500 group-focus-within:text-emerald-400" />
                      </div>
                      <input
                        type="email"
                        required={role === 'child'}
                        value={parentEmail}
                        onChange={(e) => setParentEmail(e.target.value)}
                        className="block w-full pl-11 pr-4 py-2.5 bg-slate-900/50 border border-emerald-500/30 rounded-xl text-white placeholder-emerald-500/40 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 transition-all sm:text-sm hover:border-emerald-500/50"
                        placeholder="parent@example.com"
                      />
                    </div>
                    <p className="text-[11px] text-emerald-400/80 ml-1 mt-1">Links your account to your parent immediately.</p>
                  </motion.div>
                )}

                {role === 'parent' && (
                  <motion.div 
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    className="space-y-1.5 overflow-hidden"
                  >
                    <label className="text-sm font-medium text-slate-300/80 ml-1">Gender</label>
                    <div className="relative group">
                      <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none transition-colors group-focus-within:text-emerald-400">
                        <Users className="h-5 w-5 text-slate-500 group-focus-within:text-emerald-400" />
                      </div>
                      <select
                        required={role === 'parent'}
                        value={gender}
                        onChange={(e) => setGender(e.target.value)}
                        className="block w-full pl-11 pr-4 py-2.5 bg-slate-900/50 border border-white/10 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-emerald-500/50 focus:border-emerald-500/50 transition-all sm:text-sm hover:border-white/20 appearance-none"
                      >
                        <option value="Father">Father</option>
                        <option value="Mother">Mother</option>
                      </select>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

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
                {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : 'Create Account'}
              </motion.button>
            </form>

            <p className="mt-8 text-center text-sm text-slate-400">
              Already have an account?{' '}
              <Link to="/login" className="font-semibold text-emerald-400 hover:text-emerald-300 transition-colors">
                Sign in here
              </Link>
            </p>
            </>
            )}
          </div>
        </motion.div>
      </div>
    </div>
  );
}
