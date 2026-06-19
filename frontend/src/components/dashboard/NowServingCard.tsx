import React, { useState, useEffect } from 'react';
import { Play, CheckSquare, AlertCircle } from 'lucide-react';
import GlassCard from '../shared/GlassCard';

interface Patient {
  _id: string;
  token: number;
  name: string;
  category: string;
  status: string;
  startTime?: string | Date;
}

interface NowServingCardProps {
  activePatient: Patient | null;
  onComplete: (id: string) => void;
}

export default function NowServingCard({ activePatient, onComplete }: NowServingCardProps) {
  const [elapsed, setElapsed] = useState('00:00');

  useEffect(() => {
    if (!activePatient || !activePatient.startTime) {
      setElapsed('00:00');
      return;
    }

    const start = new Date(activePatient.startTime).getTime();

    function updateTimer() {
      const diff = Date.now() - start;
      if (diff < 0) {
        setElapsed('00:00');
        return;
      }
      const totalSecs = Math.floor(diff / 1000);
      const mins = Math.floor(totalSecs / 60).toString().padStart(2, '0');
      const secs = (totalSecs % 60).toString().padStart(2, '0');
      setElapsed(`${mins}:${secs}`);
    }

    updateTimer();
    const interval = setInterval(updateTimer, 1000);

    return () => clearInterval(interval);
  }, [activePatient]);

  if (!activePatient) {
    return (
      <GlassCard className="border border-slate-700/50 p-6 flex flex-col md:flex-row items-center justify-between gap-6 overflow-hidden relative">
        <div className="absolute right-0 top-0 h-40 w-40 bg-teal-500/5 rounded-full blur-3xl pointer-events-none"></div>
        <div className="flex items-center gap-4">
          <div className="p-4 rounded-full bg-slate-800 border border-slate-700">
            <AlertCircle className="h-6 w-6 text-slate-400" />
          </div>
          <div>
            <span className="text-xs uppercase tracking-widest text-slate-400 font-semibold">Doctor Status</span>
            <h2 className="text-xl font-bold text-white mt-1">Consultation Room Idle</h2>
            <p className="text-sm text-slate-400 mt-1">Add patients to the queue and click &quot;Call Next&quot; to start.</p>
          </div>
        </div>
      </GlassCard>
    );
  }

  return (
    <GlassCard className="border-l-4 border-l-teal-500 border border-slate-700/50 p-6 flex flex-col md:flex-row items-center justify-between gap-6 overflow-hidden relative">
      <div className="absolute right-0 top-0 h-40 w-40 bg-teal-500/10 rounded-full blur-3xl pointer-events-none"></div>
      
      <div className="flex items-center gap-5">
        <div className="p-5 rounded-2xl bg-teal-500/10 border border-teal-500/20 pulse-teal flex flex-col items-center justify-center min-w-[90px]">
          <span className="text-[10px] uppercase font-bold text-teal-400 tracking-wider">Serving</span>
          <span className="text-3xl font-extrabold text-white mt-1">#{activePatient.token}</span>
        </div>
        
        <div>
          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 text-[10px] rounded-full border border-teal-500/30 bg-teal-500/10 text-teal-400 font-semibold uppercase tracking-wider">
            In Consultation
          </span>
          <h2 className="text-2xl font-bold text-white mt-2 tracking-tight">{activePatient.name}</h2>
          <p className="text-sm text-slate-300 mt-1">
            Category: <span className="text-teal-400 font-semibold">{activePatient.category}</span>
          </p>
        </div>
      </div>

      <div className="flex flex-col sm:flex-row items-center gap-6 w-full md:w-auto">
        <div className="text-center sm:text-right">
          <p className="text-xs text-slate-400 uppercase tracking-widest font-semibold">Session Duration</p>
          <div className="text-3xl font-mono font-bold text-teal-400 mt-1 flex items-center justify-center sm:justify-end gap-2">
            <span className="text-xl">⏱</span> {elapsed}
          </div>
        </div>

        <button
          onClick={() => onComplete(activePatient._id)}
          className="w-full sm:w-auto px-6 py-3.5 bg-teal-500 hover:bg-teal-400 text-slate-900 font-bold rounded-xl flex items-center justify-center gap-2 transition-all shadow-lg shadow-teal-500/10"
        >
          <CheckSquare className="h-5 w-5" />
          Complete Consultation
        </button>
      </div>
    </GlassCard>
  );
}
