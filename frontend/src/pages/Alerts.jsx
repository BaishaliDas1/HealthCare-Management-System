import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { format } from 'date-fns';
import { Bell, AlertTriangle, AlertOctagon, Info, Loader2, CheckCircle2 } from 'lucide-react';
import { cn } from '../components/Layout';
import { motion, AnimatePresence } from 'framer-motion';

export default function Alerts() {
  const { user } = useAuth();
  const [alerts, setAlerts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchAlerts();
  }, []);

  const fetchAlerts = async () => {
    try {
      const response = await fetch(`${import.meta.env.VITE_API_URL}/api/alerts/`, {
        headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
      });
      if (!response.ok) throw new Error('Failed to fetch alerts.');
      const data = await response.json();
      setAlerts(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const containerVariants = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: { staggerChildren: 0.1 }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, x: -20 },
    show: { opacity: 1, x: 0, transition: { type: "spring", stiffness: 300, damping: 24 } }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6 relative">
      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="flex items-center gap-3 pb-4 border-b border-white/5">
        <div className="p-3 bg-indigo-500/20 rounded-2xl border border-indigo-500/30">
          <Bell className="w-6 h-6 text-indigo-400" />
        </div>
        <div>
          <h1 className="text-3xl font-bold text-white tracking-tight">Active Alerts</h1>
          <p className="text-slate-400 text-sm mt-1">Review system-generated notifications and anomalies</p>
        </div>
      </motion.div>

      {error && (
        <div className="bg-rose-500/10 border border-rose-500/20 text-rose-300 p-4 rounded-xl flex items-center gap-3">
          <AlertOctagon className="w-5 h-5" />
          <p className="text-sm font-medium">{error}</p>
        </div>
      )}

      {loading ? (
        <div className="flex flex-col justify-center items-center py-20 space-y-4">
          <motion.div animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 1, ease: "linear" }}>
            <Loader2 className="w-10 h-10 text-emerald-500" />
          </motion.div>
          <p className="text-slate-400 text-sm font-medium animate-pulse">Syncing alert stream...</p>
        </div>
      ) : alerts.length === 0 ? (
        <motion.div 
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="bg-white/5 border border-white/10 rounded-3xl p-12 text-center backdrop-blur-xl flex flex-col items-center"
        >
          <div className="bg-emerald-500/10 p-6 rounded-full mb-6 relative">
            <span className="absolute inset-0 bg-emerald-500/20 rounded-full blur-xl"></span>
            <CheckCircle2 className="w-12 h-12 text-emerald-400 relative z-10" />
          </div>
          <h3 className="text-xl font-bold text-white mb-2">No Active Alerts</h3>
          <p className="text-slate-400 max-w-sm mx-auto text-sm">All health metrics are within normal parameters. The system is continuously monitoring for any anomalies.</p>
        </motion.div>
      ) : (
        <motion.div variants={containerVariants} initial="hidden" animate="show" className="space-y-4">
          <AnimatePresence>
            {alerts.map((alert, idx) => {
              const isCritical = alert.severity === 'Critical';
              return (
                <motion.div
                  key={alert._id || idx}
                  variants={itemVariants}
                  whileHover={{ y: -2, scale: 1.01 }}
                  className={cn(
                    "group relative overflow-hidden backdrop-blur-xl p-5 sm:p-6 rounded-2xl border flex flex-col sm:flex-row gap-5 items-start sm:items-center transition-all",
                    isCritical 
                      ? "bg-rose-500/5 border-rose-500/30 hover:bg-rose-500/10 hover:shadow-[0_0_30px_rgba(225,29,72,0.1)]" 
                      : "bg-amber-500/5 border-amber-500/30 hover:bg-amber-500/10 hover:shadow-[0_0_30px_rgba(245,158,11,0.1)]"
                  )}
                >
                  {/* Left accent line */}
                  <div className={cn(
                    "absolute left-0 top-0 bottom-0 w-1 transition-all group-hover:w-1.5",
                    isCritical ? "bg-rose-500 shadow-[0_0_10px_rgba(225,29,72,0.8)]" : "bg-amber-500 shadow-[0_0_10px_rgba(245,158,11,0.8)]"
                  )} />

                  <motion.div 
                    whileHover={{ rotate: isCritical ? [-5, 5, -5, 0] : 0 }}
                    transition={{ duration: 0.4 }}
                    className={cn(
                      "p-3 rounded-2xl border shrink-0 relative",
                      isCritical ? "bg-rose-500/20 border-rose-500/40" : "bg-amber-500/20 border-amber-500/40"
                    )}
                  >
                    {isCritical ? (
                      <AlertOctagon className="w-7 h-7 text-rose-400" />
                    ) : (
                      <AlertTriangle className="w-7 h-7 text-amber-400" />
                    )}
                  </motion.div>
                  
                  <div className="flex-1 space-y-1">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 mb-1">
                      <div className="flex items-center gap-2">
                        <h3 className="text-white font-bold text-lg tracking-wide">{alert.alertType ? alert.alertType.toUpperCase() : 'SYSTEM'} Alert</h3>
                        {alert.patientName && (
                          <span className="bg-slate-800 text-slate-300 text-[10px] px-2 py-0.5 rounded-md border border-white/10 uppercase tracking-widest font-bold">
                            {alert.patientName}
                          </span>
                        )}
                      </div>
                      <span className="text-xs font-semibold text-slate-400 bg-slate-900/50 px-3 py-1 rounded-full border border-white/5 inline-block w-fit">
                        {format(new Date(alert.createdAt || alert.timestamp || new Date()), "MMM d, yyyy • h:mm a")}
                      </span>
                    </div>
                    <p className="text-slate-300 text-sm leading-relaxed max-w-2xl">{alert.message}</p>
                    
                    <div className="mt-3 inline-flex items-center gap-2 bg-black/20 px-3 py-1.5 rounded-lg border border-white/5">
                      <span className="text-xs text-slate-400 font-medium">Severity:</span>
                      <span className={cn(
                        "text-xs font-bold uppercase tracking-wider",
                        isCritical ? "text-rose-400" : "text-amber-400"
                      )}>{alert.severity}</span>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </AnimatePresence>
        </motion.div>
      )}
    </div>
  );
}
