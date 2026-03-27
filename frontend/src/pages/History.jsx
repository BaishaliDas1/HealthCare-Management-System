import React, { useState, useEffect } from "react";
import { format } from "date-fns";
import { Loader2, History as HistoryIcon, ArrowDownUp, Info, Activity } from "lucide-react";
import { cn } from "../components/Layout";
import { motion } from "framer-motion";
import { useAuth } from "../context/AuthContext";

const TrendIcon = ({ type }) => {
  if (type === 'up') return <ArrowDownUp className="w-4 h-4 text-rose-400 shrink-0" />;
  if (type === 'down') return <ArrowDownUp className="w-4 h-4 text-emerald-400 rotate-180 shrink-0" />;
  return <div className="w-4 h-4 rounded-full bg-slate-600/50 border border-slate-500 shrink-0" />;
};

export default function History() {
  const { user, activePatientId } = useAuth();
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [patientName, setPatientName] = useState('');

  useEffect(() => {
    if (activePatientId) {
      fetchHistory();
    } else {
      setLoading(false);
      setError(user?.role === 'care_manager' ? "Please select a child from the Dashboard first." : "No patient profile lined.");
    }
  }, [activePatientId]);

  const fetchHistory = async () => {
    try {
      setLoading(true);
      const response = await fetch(`${import.meta.env.VITE_API_URL}/api/patient/${activePatientId}`, {
        headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
      });
      if (!response.ok) throw new Error("Failed to fetch history.");
      const data = await response.json();
      setRecords(data.history || []);
      if (data.patientName) setPatientName(data.patientName);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case "Normal": return "text-emerald-400 bg-emerald-400/10 border-emerald-400/20";
      case "Warning": return "text-amber-400 bg-amber-400/10 border-amber-400/20";
      case "Critical": return "text-rose-400 bg-rose-400/10 border-rose-400/20";
      default: return "text-slate-400 bg-slate-400/10 border-slate-400/20";
    }
  };

  const getRecordStatus = (hr, o2, sys, dia) => {
    if (o2 < 92) return 'Critical';
    if (hr < 50 || hr > 110 || sys > 140 || dia > 90) return 'Warning';
    return 'Normal';
  };

  // Very basic trend calculation for visual flair (comparing to immediate previous record)
  const getTrend = (current, previous, metric) => {
    if (!previous) return 'stable';
    if (current[metric] > previous[metric] + 2) return 'up';
    if (current[metric] < previous[metric] - 2) return 'down';
    return 'stable';
  };

  const tableVariants = {
    hidden: { opacity: 0 },
    show: { opacity: 1, transition: { staggerChildren: 0.05 } }
  };

  const rowVariants = {
    hidden: { opacity: 0, y: 10 },
    show: { opacity: 1, y: 0 }
  };

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      
      {/* Header */}
      <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} className="flex items-center gap-3 pb-4 border-b border-white/5">
        <div className="p-3 bg-blue-500/20 rounded-2xl border border-blue-500/30">
          <HistoryIcon className="w-6 h-6 text-blue-400" />
        </div>
        <div>
          <h1 className="text-3xl font-bold text-white tracking-tight">Timeline</h1>
          <p className="text-slate-400 text-sm mt-1">Detailed historical log {patientName ? `for ${patientName}` : 'of all recorded vitals'}</p>
        </div>
      </motion.div>

      {error ? (
        <div className="bg-rose-500/10 border border-rose-500/20 text-rose-300 p-4 rounded-xl">
          {error}
        </div>
      ) : loading ? (
        <div className="flex flex-col justify-center items-center py-20">
          <motion.div animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 1, ease: "linear" }}>
            <Loader2 className="w-8 h-8 text-blue-500" />
          </motion.div>
          <p className="text-slate-400 mt-4 text-sm font-medium animate-pulse">Loading secure timeline...</p>
        </div>
      ) : records.length === 0 ? (
        <motion.div 
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="bg-white/5 border border-white/10 rounded-3xl overflow-hidden backdrop-blur-xl max-w-2xl mx-auto mt-10"
        >
          <img 
            src="https://images.unsplash.com/photo-1505576399279-565b52d4ac71?q=80&w=600" 
            alt="Empty History" 
            className="w-full h-48 object-cover opacity-60 mix-blend-luminosity"
          />
          <div className="p-8 text-center flex flex-col items-center">
            <h3 className="text-xl font-bold text-white mb-2">No Records Yet</h3>
            <p className="text-slate-400 text-sm mb-6 max-w-sm">
              The health timeline is currently empty. Once a Care Manager inputs data on the Dashboard, it will appear here.
            </p>
          </div>
        </motion.div>
      ) : (
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-3xl overflow-hidden shadow-2xl relative"
        >
          {/* Subtle grid background */}
          <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-5 pointer-events-none mix-blend-overlay"></div>
          
          <div className="overflow-x-auto relative z-10">
            <table className="w-full text-left text-sm text-slate-300">
              <thead className="bg-slate-900/80 text-xs uppercase text-slate-400 font-semibold border-b border-white/10">
                <tr>
                  <th className="px-6 py-5 rounded-tl-3xl">Timestamp</th>
                  <th className="px-6 py-5">Heart Rate</th>
                  <th className="px-6 py-5">Blood Oxygen</th>
                  <th className="px-6 py-5">Blood Pressure</th>
                  <th className="px-6 py-5 text-center rounded-tr-3xl">Overall Status</th>
                </tr>
              </thead>
              <motion.tbody variants={tableVariants} initial="hidden" animate="show" className="divide-y divide-white/5">
                {records.map((record, index) => {
                  const prevRecord = records[index + 1] || null; // older record
                  const hrTrend = getTrend(record, prevRecord, 'heartRate');
                  const o2Trend = getTrend(record, prevRecord, 'oxygen');
                  const currentStatus = getRecordStatus(record.heartRate, record.oxygen, record.systolic, record.diastolic);
                  const validDate = record.createdAt || record.timestamp || new Date();
                  
                  return (
                    <motion.tr 
                      variants={rowVariants}
                      key={record._id} 
                      className="hover:bg-white/5 transition-colors group"
                    >
                      <td className="px-6 py-4 font-medium text-slate-200">
                        {format(new Date(validDate), "MMM d, yyyy • h:mm a")}
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2">
                          <TrendIcon type={hrTrend} />
                          <span className="font-semibold text-white group-hover:text-emerald-300 transition-colors">{record.heartRate}</span>
                          <span className="text-xs text-slate-500">bpm</span>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2">
                          <TrendIcon type={o2Trend} />
                          <span className="font-semibold text-white group-hover:text-sky-300 transition-colors">{record.oxygen}</span>
                          <span className="text-xs text-slate-500">%</span>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-baseline gap-1">
                          <span className="font-semibold text-white group-hover:text-indigo-300 transition-colors">{record.systolic}</span>
                          <span className="text-slate-500">/</span>
                          <span className="font-medium text-slate-400">{record.diastolic}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-center">
                         <span className={cn(
                           "px-3 py-1.5 rounded-lg border text-xs font-bold uppercase tracking-wider", 
                           getStatusColor(currentStatus)
                         )}>
                           {currentStatus}
                         </span>
                      </td>
                    </motion.tr>
                  );
                })}
              </motion.tbody>
            </table>
          </div>
        </motion.div>
      )}
    </div>
  );
}
