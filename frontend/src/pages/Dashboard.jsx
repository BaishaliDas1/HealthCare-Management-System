import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { Heart, Wind, Activity, AlertTriangle, Plus, Loader2, Info, Users, UserPlus } from 'lucide-react';
import { cn } from '../components/Layout';
import { motion, AnimatePresence } from 'framer-motion';

export default function Dashboard() {
  const { user, activePatientId, setPatient } = useAuth();
  
  const [metrics, setMetrics] = useState({
    heartRate: '--',
    oxygen: '--',
    systolic: '--',
    diastolic: '--',
  });

  const getStatus = (type, val1, val2) => {
    if (val1 === '--') return { label: 'PENDING', color: 'text-slate-400', bg: 'bg-slate-500/10' };
    if (type === 'hr') {
      if (val1 < 50 || val1 > 110) return { label: 'WARNING', color: 'text-amber-400', bg: 'bg-amber-400/10' };
    } else if (type === 'o2') {
      if (val1 < 92) return { label: 'CRITICAL', color: 'text-rose-400', bg: 'bg-rose-400/10' };
    } else if (type === 'bp') {
      if (val1 > 140 || val2 > 90) return { label: 'WARNING', color: 'text-amber-400', bg: 'bg-amber-400/10' };
    }
    return { label: 'NORMAL', color: 'text-emerald-400', bg: 'bg-emerald-400/10' };
  };

  const hrStatus = getStatus('hr', metrics.heartRate);
  const o2Status = getStatus('o2', metrics.oxygen);
  const bpStatus = getStatus('bp', metrics.systolic, metrics.diastolic);

  useEffect(() => {
    if (!activePatientId) return;

    const fetchLatestVitals = async () => {
      try {
        const response = await fetch(`${import.meta.env.VITE_API_URL}/api/health/realtime?patient_id=${activePatientId}`, {
          headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
        });
        if (response.ok) {
          const data = await response.json();
          if (data.history && data.history.length > 0) {
            const latest = data.history[0];
            setMetrics({
              heartRate: latest.heartRate,
              oxygen: latest.oxygen,
              systolic: latest.systolic,
              diastolic: latest.diastolic
            });
          }
        }
      } catch (err) {
        console.error("Failed to fetch latest vitals:", err);
      }
    };
    
    fetchLatestVitals();
    const intervalId = setInterval(fetchLatestVitals, 10000);
    return () => clearInterval(intervalId);
  }, [activePatientId]);

  const [form, setForm] = useState({ heartRate: '', oxygen: '', systolic: '', diastolic: '' });
  const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState(null);
  
  // Care Manager / Parent Selection States
  const [cmList, setCmList] = useState([]);
  const [selectedCmId, setSelectedCmId] = useState('');
  const [childrenList, setChildrenList] = useState([]);
  const [assignedCmDetails, setAssignedCmDetails] = useState(null);

  useEffect(() => {
    if (user?.care_manager_id) {
        fetch(`${import.meta.env.VITE_API_URL}/api/users/${user.care_manager_id}`, {
            headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
        }).then(res => res.json()).then(data => setAssignedCmDetails(data)).catch(() => {});
    }
  }, [user]);

  const [newChildEmail, setNewChildEmail] = useState('');
  const [linkingChild, setLinkingChild] = useState(false);

  useEffect(() => {
    if (user?.role === 'parent') {
        if (!user.care_manager_id) {
            fetch(`${import.meta.env.VITE_API_URL}/api/users/care-managers`, {
                headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
            }).then(res => res.json()).then(data => setCmList(data));
        }
    } else if (user?.role === 'child') {
        fetch(`${import.meta.env.VITE_API_URL}/api/users/my-parents`, {
            headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
        }).then(res => res.json()).then(data => setChildrenList(data));
    } else if (user?.role === 'care_manager') {
        fetch(`${import.meta.env.VITE_API_URL}/api/users/patients`, {
            headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
        }).then(res => res.json()).then(data => setChildrenList(data));
    }
  }, [user]);

  const handleAssignCM = async () => {
      setLoading(true);
      try {
          const res = await fetch(`${import.meta.env.VITE_API_URL}/api/users/assign-care-manager`, {
              method: 'POST',
              headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${localStorage.getItem('token')}` },
              body: JSON.stringify({ care_manager_id: selectedCmId })
          });
          if (!res.ok) {
              const data = await res.json();
              throw new Error(data.detail);
          }
          window.location.reload(); 
      } catch(e) {
          alert(e.message);
      } finally {
          setLoading(false);
      }
  };

  const handleLinkParent = async (e) => {
    e.preventDefault();
    setLinkingChild(true);
    try {
        const res = await fetch(`${import.meta.env.VITE_API_URL}/api/users/add-parent`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${localStorage.getItem('token')}` },
            body: JSON.stringify({ parent_email: newChildEmail })
        });
        if (!res.ok) {
            const data = await res.json();
            throw new Error(data.detail);
        }
        window.location.reload();
    } catch(e) {
        alert(e.message);
    } finally {
        setLinkingChild(false);
    }
  };

  const handleAddVitals = async (e) => {
    e.preventDefault();
    if (!activePatientId) return alert("Select a child to monitor first.");
    
    setLoading(true);
    try {
      const response = await fetch(`${import.meta.env.VITE_API_URL}/api/health/`, {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify({
          patientId: activePatientId,
          heartRate: parseInt(form.heartRate),
          oxygen: parseInt(form.oxygen),
          systolic: parseInt(form.systolic),
          diastolic: parseInt(form.diastolic)
        })
      });

      if (!response.ok) throw new Error('Failed to submit vitals');
      
      setToast("Vitals synced successfully");
      setMetrics({
        heartRate: form.heartRate,
        oxygen: form.oxygen,
        systolic: form.systolic,
        diastolic: form.diastolic
      });
      setForm({ heartRate: '', oxygen: '', systolic: '', diastolic: '' });
      setTimeout(() => setToast(null), 3000);
    } catch (err) {
      alert("Error saving vitals");
    } finally {
      setLoading(false);
    }
  };

  // UI Segments
  if (user?.role === 'parent' && !user.care_manager_id) {
    return (
        <div className="max-w-xl mx-auto mt-20 p-8 bg-slate-900/50 backdrop-blur-xl border border-white/10 rounded-3xl shadow-2xl text-center">
            <div className="mx-auto w-16 h-16 bg-blue-500/20 rounded-full flex items-center justify-center mb-6 border border-blue-500/30">
                <UserPlus className="w-8 h-8 text-blue-400" />
            </div>
            <h2 className="text-2xl font-bold text-white mb-2">Assign Care Manager</h2>
            <p className="text-slate-400 text-sm mb-6">You must select a professional Care Manager to monitor your health metrics before accessing the dashboard.</p>
            
            <select 
                value={selectedCmId} 
                onChange={(e) => setSelectedCmId(e.target.value)}
                className="w-full bg-slate-800/80 border border-white/10 rounded-xl px-4 py-3 text-white mb-6 focus:outline-none focus:ring-2 focus:ring-emerald-500"
            >
                <option value="" disabled>Select a Care Manager...</option>
                {cmList.map(cm => <option key={cm.id} value={cm.id}>{cm.name} ({cm.email})</option>)}
            </select>
            
            <button 
                onClick={handleAssignCM}
                disabled={!selectedCmId || loading}
                className="w-full bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold py-3 px-6 rounded-xl transition-all disabled:opacity-50"
            >
                {loading ? <Loader2 className="w-5 h-5 animate-spin mx-auto" /> : "Confirm Assignment"}
            </button>
        </div>
    );
  }

  if ((user?.role === 'care_manager' || user?.role === 'child') && !activePatientId) {
    return (
        <div className="max-w-xl mx-auto mt-20 p-8 bg-slate-900/50 backdrop-blur-xl border border-white/10 rounded-3xl shadow-2xl text-center">
            <div className="mx-auto w-16 h-16 bg-emerald-500/20 rounded-full flex items-center justify-center mb-6 border border-emerald-500/30">
                <Users className="w-8 h-8 text-emerald-400" />
            </div>
            <h2 className="text-2xl font-bold text-white mb-2">Select a Patient</h2>
            <p className="text-slate-400 text-sm mb-6">
               {user.role === 'child' 
                 ? "Select which parent's profile to monitor, or safely link another parent to your account." 
                 : "Choose an assigned patient to monitor their live vitals and input new records."}
            </p>
            
            <div className="grid gap-3 mb-8">
                {childrenList.length === 0 ? (
                    <p className="text-slate-500 py-4 text-sm">No profiles found.</p>
                ) : (
                    childrenList.map(child => (
                        <button 
                            key={child.id}
                            onClick={() => setPatient(child.id)}
                            className="bg-white/5 hover:bg-white/10 border border-white/5 rounded-xl p-4 flex flex-col items-start transition-colors text-left"
                        >
                            <span className="font-semibold text-white">{child.name}</span>
                            <span className="text-xs text-slate-400">{child.email}</span>
                            {child.gender && <span className="text-[10px] uppercase font-bold text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20 mt-1">{child.gender}</span>}
                        </button>
                    ))
                )}
            </div>

            {user.role === 'child' && (
                <div className="mt-8 pt-6 border-t border-white/10">
                    <h3 className="text-sm font-semibold text-slate-300 mb-3 text-left">Link Another Parent Account</h3>
                    <form onSubmit={handleLinkParent} className="flex gap-2">
                        <input 
                            type="email" 
                            required 
                            placeholder="parent@example.com" 
                            value={newChildEmail}
                            onChange={(e) => setNewChildEmail(e.target.value)}
                            className="flex-1 bg-slate-800/80 border border-white/10 rounded-xl px-4 py-2.5 text-white placeholder-slate-500 focus:outline-none focus:ring-1 focus:ring-emerald-500 text-sm"
                        />
                        <button 
                            type="submit" 
                            disabled={linkingChild}
                            className="bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold px-4 py-2.5 rounded-xl text-sm transition-all disabled:opacity-50 whitespace-nowrap"
                        >
                            {linkingChild ? <Loader2 className="w-4 h-4 animate-spin" /> : "Link"}
                        </button>
                    </form>
                </div>
            )}
        </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-4 border-b border-white/5">
        <div>
          <h1 className="text-3xl font-bold text-white tracking-tight">Live Vitals</h1>
          <p className="text-slate-400 text-sm mt-1">
              {user.role === 'care_manager' 
                ? `Monitoring actively selected patient ID: ${activePatientId}`
                : assignedCmDetails ? `Assigned Care Manager: ${assignedCmDetails.name} (${assignedCmDetails.email})` : `Real-time health telemetry from your assigned Care Manager.`
              }
          </p>
        </div>
        {(user.role === 'care_manager' || user.role === 'child') && (
            <button onClick={() => setPatient(null)} className="text-sm text-emerald-400 hover:text-emerald-300 transition-colors uppercase font-bold tracking-wider px-4 py-2 bg-emerald-500/10 rounded-lg shrink-0">
                Switch Patient
            </button>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Metrics (Left 2 columns) */}
        <div className="col-span-1 lg:col-span-2 space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            
            <motion.div initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} className="bg-gradient-to-br from-slate-900 via-slate-900 to-slate-800 rounded-3xl p-6 border border-white/5 relative overflow-hidden group">
              <div className="absolute top-0 right-0 w-32 h-32 bg-rose-500/5 rounded-full blur-3xl group-hover:bg-rose-500/10 transition-colors" />
              <div className="flex justify-between items-start mb-8 relative z-10">
                <div className="p-3 bg-rose-500/10 rounded-2xl border border-rose-500/20">
                  <Heart className="w-5 h-5 text-rose-400" />
                </div>
                <div className={cn("px-2.5 py-1 rounded-full text-[10px] font-bold tracking-wider flex items-center gap-1.5", hrStatus.bg, hrStatus.color)}>
                  <div className={cn("w-1.5 h-1.5 rounded-full animate-pulse", hrStatus.color.replace('text', 'bg'))} />
                  {hrStatus.label}
                </div>
              </div>
              <div className="relative z-10">
                <p className="text-slate-500 text-sm font-medium mb-1">Heart Rate</p>
                <div className="flex items-baseline gap-2">
                  <h3 className="text-4xl font-black text-white">{metrics.heartRate}</h3>
                  <span className="text-slate-500 font-medium">bpm</span>
                </div>
              </div>
            </motion.div>

            <motion.div initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.1 }} className="bg-gradient-to-br from-slate-900 via-slate-900 to-slate-800 rounded-3xl p-6 border border-white/5 relative overflow-hidden group">
              <div className="absolute top-0 right-0 w-32 h-32 bg-sky-500/5 rounded-full blur-3xl group-hover:bg-sky-500/10 transition-colors" />
              <div className="flex justify-between items-start mb-8 relative z-10">
                <div className="p-3 bg-sky-500/10 rounded-2xl border border-sky-500/20">
                  <Wind className="w-5 h-5 text-sky-400" />
                </div>
                <div className={cn("px-2.5 py-1 rounded-full text-[10px] font-bold tracking-wider flex items-center gap-1.5", o2Status.bg, o2Status.color)}>
                  <div className={cn("w-1.5 h-1.5 rounded-full animate-pulse", o2Status.color.replace('text', 'bg'))} />
                  {o2Status.label}
                </div>
              </div>
              <div className="relative z-10">
                <p className="text-slate-500 text-sm font-medium mb-1">Blood Oxygen</p>
                <div className="flex items-baseline gap-2">
                  <h3 className="text-4xl font-black text-white">{metrics.oxygen}</h3>
                  <span className="text-slate-500 font-medium">%</span>
                </div>
              </div>
            </motion.div>
          </div>

          <motion.div initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.2 }} className="bg-gradient-to-br from-slate-900 via-slate-900 to-slate-800 rounded-3xl p-6 sm:p-8 border border-white/5 relative overflow-hidden group">
              <div className="absolute top-0 right-0 w-40 h-40 bg-indigo-500/5 rounded-full blur-3xl group-hover:bg-indigo-500/10 transition-colors" />
              <div className="flex justify-between items-start mb-8 relative z-10">
                <div className="p-3 bg-indigo-500/10 rounded-2xl border border-indigo-500/20">
                  <Activity className="w-6 h-6 text-indigo-400" />
                </div>
                <div className={cn("px-2.5 py-1 rounded-full text-[10px] font-bold tracking-wider flex items-center gap-1.5", bpStatus.bg, bpStatus.color)}>
                  <div className={cn("w-1.5 h-1.5 rounded-full animate-pulse", bpStatus.color.replace('text', 'bg'))} />
                  {bpStatus.label}
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4 relative z-10">
                <div>
                  <p className="text-slate-500 text-sm font-medium mb-1">Blood Pressure</p>
                  <div className="flex items-baseline gap-1.5">
                    <h3 className="text-4xl font-black text-white">{metrics.systolic}</h3>
                    <span className="text-2xl font-bold text-slate-600">/</span>
                    <h3 className="text-2xl font-bold text-slate-400">{metrics.diastolic}</h3>
                    <span className="text-slate-500 font-medium ml-1">mmHg</span>
                  </div>
                </div>
                <div className="flex justify-end items-end">
                    <div className="text-right">
                        <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider block mb-1">Status</span>
                        <span className="text-emerald-400 font-medium">Resting Phase</span>
                    </div>
                </div>
              </div>
          </motion.div>
        </div>

        {/* Side Panel (Right Column) */}
        <div className="col-span-1 space-y-6">
            
          <motion.div initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.3 }} className="bg-slate-900 rounded-3xl border border-white/5 relative overflow-hidden h-48 block">
            <motion.img 
              whileHover={{ scale: 1.05 }}
              transition={{ duration: 0.8 }}
              src="https://placehold.co/600x400/064e3b/10b981?text=Active+Link" 
              alt="Medical context" 
              className="absolute inset-0 w-full h-full object-cover z-0 mix-blend-luminosity opacity-40"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-900/60 to-transparent z-10" />
            <div className="absolute bottom-0 left-0 p-5 z-20 w-full">
              <h4 className="text-white font-bold text-lg leading-tight mb-1">System Active</h4>
              <p className="text-emerald-400/80 text-xs font-medium">Scoping secure connection layer. Data is end-to-end encrypted.</p>
            </div>
          </motion.div>

          {user.role === 'care_manager' ? (
            <motion.div initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.4 }} className="bg-emerald-950/20 rounded-3xl p-6 border border-emerald-500/20 backdrop-blur-xl relative">
              <div className="flex items-center gap-2 mb-5">
                <Plus className="w-4 h-4 text-emerald-400" />
                <h3 className="text-emerald-400 font-bold text-sm tracking-wider uppercase">Input Vitals</h3>
              </div>
              
              <AnimatePresence>
                {toast && (
                  <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="mb-4 text-xs font-medium text-emerald-300 bg-emerald-500/10 border border-emerald-500/20 px-3 py-2 rounded-lg text-center">
                    {toast}
                  </motion.div>
                )}
              </AnimatePresence>

              <form onSubmit={handleAddVitals} className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <input type="number" required placeholder="HR (bpm)" value={form.heartRate} onChange={e => setForm({...form, heartRate: e.target.value})} className="w-full bg-slate-900/80 border border-white/5 rounded-xl px-4 py-2.5 text-white placeholder-slate-500 focus:outline-none focus:ring-1 focus:ring-emerald-500 text-sm transition-all hover:border-white/10" />
                  </div>
                  <div className="space-y-1.5">
                    <input type="number" required placeholder="O2 (%)" value={form.oxygen} onChange={e => setForm({...form, oxygen: e.target.value})} className="w-full bg-slate-900/80 border border-white/5 rounded-xl px-4 py-2.5 text-white placeholder-slate-500 focus:outline-none focus:ring-1 focus:ring-emerald-500 text-sm transition-all hover:border-white/10" />
                  </div>
                  <div className="space-y-1.5">
                    <input type="number" required placeholder="Sys BP" value={form.systolic} onChange={e => setForm({...form, systolic: e.target.value})} className="w-full bg-slate-900/80 border border-white/5 rounded-xl px-4 py-2.5 text-white placeholder-slate-500 focus:outline-none focus:ring-1 focus:ring-emerald-500 text-sm transition-all hover:border-white/10" />
                  </div>
                  <div className="space-y-1.5">
                    <input type="number" required placeholder="Dia BP" value={form.diastolic} onChange={e => setForm({...form, diastolic: e.target.value})} className="w-full bg-slate-900/80 border border-white/5 rounded-xl px-4 py-2.5 text-white placeholder-slate-500 focus:outline-none focus:ring-1 focus:ring-emerald-500 text-sm transition-all hover:border-white/10" />
                  </div>
                </div>
                <button type="submit" disabled={loading} className="w-full bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold py-2.5 px-4 rounded-xl text-sm transition-all duration-200 shadow-[0_0_15px_rgba(16,185,129,0.2)] disabled:opacity-50">
                  {loading ? <Loader2 className="w-4 h-4 animate-spin mx-auto" /> : 'Synchronize'}
                </button>
              </form>
            </motion.div>
          ) : (
             <motion.div initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.4 }} className="bg-slate-900/50 rounded-3xl p-6 border border-white/5 relative flex flex-col items-center justify-center text-center h-48">
                <Info className="w-6 h-6 text-slate-500 mb-3" />
                <h4 className="text-white font-bold text-sm mb-1">Read-only Access</h4>
                <p className="text-slate-500 text-xs">You are viewing the synced vitals stream. Only authorized Care Managers can modify history.</p>
             </motion.div>
          )}

        </div>
      </div>
    </div>
  );
}
