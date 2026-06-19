import React from 'react';
import { Users, Clock, ShieldAlert, CheckCircle } from 'lucide-react';
import GlassCard from '../shared/GlassCard';

interface Patient {
  token: number;
  name: string;
  category: string;
  status: string;
  eta: number;
  etaMargin: number;
  etaConfidence: number;
}

interface ETAWidgetProps {
  myPatient: Patient;
  currentServingToken: number | null;
  patientsAheadCount: number;
}

export default function ETAWidget({ myPatient, currentServingToken, patientsAheadCount }: ETAWidgetProps) {
  // Helpers for status descriptions
  const getStatusText = () => {
    switch (myPatient.status) {
      case 'In Consultation':
        return 'You are inside! Please proceed with the consultation.';
      case 'Called':
        return 'Your turn is next! Please walk into the Consultation Room.';
      case 'Skipped':
        return 'You were called but absent. Ask the receptionist to recall you.';
      case 'Completed':
        return 'Your consultation is finished. Thank you!';
      default:
        if (patientsAheadCount === 0) {
          return 'Preparing to call you. Please stay near the room.';
        }
        return `You are in line. There are ${patientsAheadCount} patients ahead of you.`;
    }
  };

  const getStatusColor = () => {
    switch (myPatient.status) {
      case 'In Consultation':
        return 'text-green-400 bg-green-500/10 border-green-500/30';
      case 'Called':
        return 'text-teal-400 bg-teal-500/10 border-teal-500/30 pulse-teal';
      case 'Skipped':
        return 'text-amber-400 bg-amber-500/10 border-amber-500/30';
      case 'Completed':
        return 'text-slate-400 bg-slate-800 border-slate-700';
      default:
        return 'text-slate-300 bg-slate-800/40 border-slate-700/50';
    }
  };

  return (
    <div className="space-y-6">
      {/* Target Token Card */}
      <GlassCard className="text-center relative border border-slate-700/50 overflow-hidden" glow={myPatient.status === 'Called' || myPatient.status === 'In Consultation'}>
        <div className="absolute top-0 right-0 h-40 w-40 bg-teal-500/5 rounded-full blur-3xl pointer-events-none"></div>
        
        <span className="text-[10px] uppercase font-bold text-slate-500 tracking-widest">Your Private Token</span>
        <h1 className="text-6xl font-black text-white mt-2 mb-1">#{myPatient.token}</h1>
        <p className="text-base font-semibold text-slate-300">{myPatient.name}</p>
        <p className="text-xs text-slate-500 mt-1">Category: <span className="text-slate-400 font-semibold">{myPatient.category}</span></p>

        {/* Dynamic Status Banner */}
        <div className={`mt-5 px-4 py-3 rounded-xl border text-xs font-semibold ${getStatusColor()}`}>
          {getStatusText()}
        </div>
      </GlassCard>

      {/* Numerical Stats Grid */}
      {['Waiting', 'Called'].includes(myPatient.status) && (
        <div className="grid grid-cols-2 gap-4">
          {/* Patients Ahead */}
          <GlassCard className="p-4 flex items-center gap-3 border border-slate-800">
            <div className="p-2.5 rounded-lg bg-teal-500/10">
              <Users className="h-5 w-5 text-teal-400" />
            </div>
            <div>
              <p className="text-[10px] uppercase text-slate-500 font-bold tracking-wider">Patients Ahead</p>
              <h4 className="text-xl font-bold text-white mt-0.5">{patientsAheadCount}</h4>
            </div>
          </GlassCard>

          {/* Active Serving Token */}
          <GlassCard className="p-4 flex items-center gap-3 border border-slate-800">
            <div className="p-2.5 rounded-lg bg-green-500/10">
              <CheckCircle className="h-5 w-5 text-green-400" />
            </div>
            <div>
              <p className="text-[10px] uppercase text-slate-500 font-bold tracking-wider">Now Serving</p>
              <h4 className="text-xl font-bold text-white mt-0.5">
                {currentServingToken ? `#${currentServingToken}` : 'None'}
              </h4>
            </div>
          </GlassCard>
        </div>
      )}

      {/* Dynamic wait ETA & statistical uncertainty card */}
      {myPatient.status === 'Waiting' && (
        <GlassCard className="border border-teal-500/20 bg-teal-500/5 p-6 relative overflow-hidden">
          <div className="absolute right-3 top-3 p-1 rounded-md bg-teal-500/10 text-teal-400 font-mono text-[9px] font-bold uppercase tracking-wider">
            Live Prediction
          </div>

          <div className="flex items-start gap-4">
            <Clock className="h-6 w-6 text-teal-400 shrink-0 mt-1" />
            <div>
              <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400">Estimated Wait Time</h3>
              <div className="text-3xl font-extrabold text-white mt-1.5 tracking-tight font-mono">
                {myPatient.eta} <span className="text-slate-400 font-normal text-xl">±</span> {myPatient.etaMargin} <span className="text-base text-slate-400 font-normal">mins</span>
              </div>

              {/* Confidence Meter */}
              <div className="mt-4 space-y-1">
                <div className="flex items-center justify-between text-[10px] font-semibold">
                  <span className="text-slate-400">Prediction Confidence</span>
                  <span className="text-teal-400 font-bold">{myPatient.etaConfidence}%</span>
                </div>
                {/* Visual indicator bar */}
                <div className="w-full h-1.5 bg-slate-800 rounded-full overflow-hidden">
                  <div 
                    className="h-full bg-teal-500 rounded-full transition-all duration-1000 ease-out" 
                    style={{ width: `${myPatient.etaConfidence}%` }}
                  ></div>
                </div>
              </div>

              <p className="text-[10px] text-slate-500 mt-3 leading-relaxed">
                * Our platform recalibrates wait times dynamically by learning consultation durations of completed cases. 
                ETA varies depending on emergencies or skips.
              </p>
            </div>
          </div>
        </GlassCard>
      )}
    </div>
  );
}
