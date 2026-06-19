import React, { useState } from 'react';
import QRCode from 'react-qr-code';
import { 
  Phone, 
  User, 
  Volume2, 
  Check, 
  Trash2, 
  RefreshCcw, 
  QrCode, 
  X, 
  HelpCircle,
  TrendingUp
} from 'lucide-react';
import GlassCard from '../shared/GlassCard';
import StatusBadge from '../shared/StatusBadge';

interface Patient {
  _id: string;
  token: number;
  trackingId: string;
  name: string;
  phone?: string;
  category: string;
  priority: number;
  status: 'Waiting' | 'Called' | 'In Consultation' | 'Completed' | 'Skipped';
  createdAt: string;
  eta: number;
  etaMargin: number;
  etaConfidence: number;
}

interface QueueListProps {
  queue: Patient[];
  onCall: (id: string) => void;
  onStart: (id: string) => void;
  onComplete: (id: string) => void;
  onSkip: (id: string) => void;
  onRecall: (id: string) => void;
}

export default function QueueList({ 
  queue, 
  onCall, 
  onStart, 
  onComplete, 
  onSkip, 
  onRecall 
}: QueueListProps) {
  const [activeTab, setActiveTab] = useState<'active' | 'skipped' | 'completed'>('active');
  const [selectedQR, setSelectedQR] = useState<Patient | null>(null);

  // Group patients by status
  const activePatients = queue.filter(p => ['Waiting', 'Called', 'In Consultation'].includes(p.status));
  const skippedPatients = queue.filter(p => p.status === 'Skipped');
  const completedPatients = queue.filter(p => p.status === 'Completed');

  const priorityNames: Record<number, string> = {
    1: 'Emergency',
    2: 'Pregnant Woman',
    3: 'Senior Citizen',
    4: 'Normal'
  };

  const priorityColors: Record<number, string> = {
    1: 'border-red-500/30 bg-red-500/10 text-red-400',
    2: 'border-purple-500/30 bg-purple-500/10 text-purple-400',
    3: 'border-amber-500/30 bg-amber-500/10 text-amber-400',
    4: 'border-slate-700/60 bg-slate-800/40 text-slate-300'
  };

  function getTrackingURL(trackingId: string) {
    if (typeof window !== 'undefined') {
      return `${window.location.origin}/track/${trackingId}`;
    }
    return `/track/${trackingId}`;
  }

  return (
    <div className="space-y-4">
      {/* Tabs */}
      <div className="flex border-b border-slate-800 pb-2">
        <button
          onClick={() => setActiveTab('active')}
          className={`px-4 py-2 text-sm font-semibold transition-all border-b-2 ${
            activeTab === 'active' 
              ? 'border-teal-500 text-teal-400' 
              : 'border-transparent text-slate-400 hover:text-slate-200'
          }`}
        >
          Active Queue ({activePatients.length})
        </button>
        <button
          onClick={() => setActiveTab('skipped')}
          className={`px-4 py-2 text-sm font-semibold transition-all border-b-2 ${
            activeTab === 'skipped' 
              ? 'border-teal-500 text-teal-400' 
              : 'border-transparent text-slate-400 hover:text-slate-200'
          }`}
        >
          Skipped ({skippedPatients.length})
        </button>
        <button
          onClick={() => setActiveTab('completed')}
          className={`px-4 py-2 text-sm font-semibold transition-all border-b-2 ${
            activeTab === 'completed' 
              ? 'border-teal-500 text-teal-400' 
              : 'border-transparent text-slate-400 hover:text-slate-200'
          }`}
        >
          Completed ({completedPatients.length})
        </button>
      </div>

      {/* Queue items wrapper */}
      <div className="space-y-3">
        {/* Active Queue Tab */}
        {activeTab === 'active' && (
          activePatients.length === 0 ? (
            <div className="text-center py-10 text-slate-500 text-sm">
              The active queue is empty. Ready to register patients.
            </div>
          ) : (
            activePatients.map((patient) => (
              <GlassCard 
                key={patient._id} 
                className={`p-5 flex flex-col md:flex-row items-start md:items-center justify-between gap-4 border border-slate-700/40 relative overflow-hidden`}
              >
                {/* Visual priority accent border */}
                {patient.priority === 1 && (
                  <div className="absolute left-0 top-0 bottom-0 w-1 bg-red-500"></div>
                )}
                {patient.priority === 2 && (
                  <div className="absolute left-0 top-0 bottom-0 w-1 bg-purple-500"></div>
                )}

                <div className="flex flex-col sm:flex-row sm:items-center gap-4 w-full md:w-auto">
                  {/* Token */}
                  <div className="bg-slate-800 border border-slate-700 h-14 w-14 rounded-xl flex flex-col items-center justify-center shrink-0">
                    <span className="text-[9px] uppercase font-bold text-slate-500 tracking-wider">Token</span>
                    <span className="text-xl font-bold text-white leading-none mt-0.5">#{patient.token}</span>
                  </div>

                  {/* Details */}
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h4 className="text-base font-bold text-white tracking-tight">{patient.name}</h4>
                      <StatusBadge status={patient.status} />
                      <span className={`inline-flex px-2 py-0.5 text-[10px] rounded-md border font-medium ${priorityColors[patient.priority]}`}>
                        {priorityNames[patient.priority]}
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-400">
                      <span>Category: <strong className="text-slate-300">{patient.category}</strong></span>
                      {patient.phone && (
                        <span className="flex items-center gap-1">
                          <Phone className="h-3 w-3 text-slate-500" />
                          {patient.phone}
                        </span>
                      )}
                      <span className="font-mono text-[10px] bg-slate-900 border border-slate-800 px-1.5 py-0.5 rounded text-teal-400">ID: {patient.trackingId}</span>
                    </div>
                  </div>
                </div>

                {/* Info and action panel */}
                <div className="flex flex-wrap items-center justify-between md:justify-end gap-6 w-full md:w-auto border-t border-slate-800 md:border-t-0 pt-3 md:pt-0">
                  {/* ETA Metrics */}
                  {patient.status !== 'In Consultation' && (
                    <div className="text-left md:text-right shrink-0">
                      <p className="text-[10px] text-slate-500 uppercase tracking-wider font-semibold">Wait Time</p>
                      <h4 className="text-sm font-bold text-teal-400 font-mono mt-0.5">
                        {patient.status === 'Called' ? 'Called' : `${patient.eta} ± ${patient.etaMargin}m`}
                      </h4>
                      <p className="text-[10px] text-slate-400 mt-0.5 flex items-center gap-1 md:justify-end">
                        <TrendingUp className="h-3 w-3 text-teal-500 shrink-0" />
                        {patient.etaConfidence}% Conf.
                      </p>
                    </div>
                  )}

                  {/* Actions */}
                  <div className="flex items-center gap-2">
                    {/* QR link printer */}
                    <button
                      onClick={() => setSelectedQR(patient)}
                      title="Show Patient Tracking QR"
                      className="p-3 bg-slate-800 hover:bg-slate-700 border border-slate-700 hover:border-slate-600 rounded-xl text-slate-300 hover:text-white transition-all"
                    >
                      <QrCode className="h-4 w-4" />
                    </button>

                    {/* Conditional Queue Actions */}
                    {patient.status === 'Waiting' && (
                      <>
                        <button
                          onClick={() => onCall(patient._id)}
                          className="px-4 py-2.5 bg-teal-500 hover:bg-teal-400 text-slate-900 font-bold rounded-xl text-xs flex items-center gap-1.5 transition-all shadow-md shadow-teal-500/5"
                        >
                          <Volume2 className="h-3.5 w-3.5" />
                          Call Patient
                        </button>
                        <button
                          onClick={() => onSkip(patient._id)}
                          className="px-3 py-2.5 bg-slate-800 hover:bg-red-500/10 border border-slate-700 hover:border-red-500/30 text-slate-400 hover:text-red-400 rounded-xl text-xs font-bold transition-all"
                        >
                          Skip
                        </button>
                      </>
                    )}

                    {patient.status === 'Called' && (
                      <>
                        <button
                          onClick={() => onStart(patient._id)}
                          className="px-4 py-2.5 bg-green-500 hover:bg-green-400 text-slate-900 font-bold rounded-xl text-xs flex items-center gap-1.5 transition-all shadow-md shadow-green-500/5"
                        >
                          <Check className="h-3.5 w-3.5" />
                          Start Consult
                        </button>
                        <button
                          onClick={() => onSkip(patient._id)}
                          className="px-3 py-2.5 bg-slate-800 hover:bg-red-500/10 border border-slate-700 hover:border-red-500/30 text-slate-400 hover:text-red-400 rounded-xl text-xs font-bold transition-all"
                        >
                          Skip
                        </button>
                      </>
                    )}
                  </div>
                </div>
              </GlassCard>
            ))
          )
        )}

        {/* Skipped Queue Tab */}
        {activeTab === 'skipped' && (
          skippedPatients.length === 0 ? (
            <div className="text-center py-10 text-slate-500 text-sm">
              No skipped patients on hold.
            </div>
          ) : (
            skippedPatients.map((patient) => (
              <GlassCard 
                key={patient._id} 
                className="p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border border-slate-700/30 relative"
              >
                <div className="flex items-center gap-4">
                  <div className="bg-slate-800 border border-slate-700 h-12 w-12 rounded-xl flex flex-col items-center justify-center shrink-0">
                    <span className="text-[8px] uppercase font-bold text-slate-500 tracking-wider">Token</span>
                    <span className="text-lg font-bold text-white mt-0.5">#{patient.token}</span>
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h4 className="text-base font-bold text-slate-300">{patient.name}</h4>
                      <StatusBadge status="Skipped" />
                    </div>
                    <p className="text-xs text-slate-500 mt-1">Category: {patient.category}</p>
                  </div>
                </div>

                <div className="flex items-center gap-2 w-full sm:w-auto">
                  <button
                    onClick={() => setSelectedQR(patient)}
                    className="p-2.5 bg-slate-800 border border-slate-700 rounded-xl text-slate-400 hover:text-white"
                  >
                    <QrCode className="h-4 w-4" />
                  </button>
                  <button
                    onClick={() => onRecall(patient._id)}
                    className="px-4 py-2 bg-teal-500/10 hover:bg-teal-500 hover:text-slate-900 border border-teal-500/30 text-teal-400 text-xs font-bold rounded-xl flex items-center gap-1.5 transition-all w-full sm:w-auto justify-center"
                  >
                    <RefreshCcw className="h-3.5 w-3.5" />
                    Recall Queue
                  </button>
                </div>
              </GlassCard>
            ))
          )
        )}

        {/* Completed Queue Tab */}
        {activeTab === 'completed' && (
          completedPatients.length === 0 ? (
            <div className="text-center py-10 text-slate-500 text-sm">
              No patients seen yet today.
            </div>
          ) : (
            completedPatients.map((patient) => (
              <GlassCard 
                key={patient._id} 
                className="p-4 flex items-center justify-between border border-slate-800/80 bg-slate-900/30"
              >
                <div className="flex items-center gap-3">
                  <div className="text-slate-600 font-bold font-mono">#{patient.token}</div>
                  <div>
                    <h5 className="text-sm font-bold text-slate-400">{patient.name}</h5>
                    <p className="text-[10px] text-slate-600 mt-0.5">Category: {patient.category}</p>
                  </div>
                </div>
                
                <div className="text-right text-xs text-slate-500">
                  <span className="font-semibold text-green-500/70">Completed</span>
                </div>
              </GlassCard>
            ))
          )
        )}
      </div>

      {/* QR Code Overlay Modal */}
      {selectedQR && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm">
          <GlassCard className="max-w-sm w-full border border-slate-700/60 p-6 flex flex-col items-center text-center relative animate-slide-up">
            <button
              onClick={() => setSelectedQR(null)}
              className="absolute right-4 top-4 p-1.5 bg-slate-800 hover:bg-slate-700 border border-slate-700 rounded-lg text-slate-400 hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>

            <h3 className="text-lg font-bold text-white mb-1">Patient Track QR</h3>
            <p className="text-xs text-slate-400 mb-6">Let patient scan this to monitor live queue ETA and timeline progress.</p>

            {/* QR Wrapper */}
            <div className="p-4 bg-white rounded-2xl mb-4 border border-slate-200">
              <QRCode 
                value={getTrackingURL(selectedQR.trackingId)} 
                size={180}
                viewBox={`0 0 256 256`}
              />
            </div>

            <div className="font-mono text-sm text-teal-400 font-bold bg-slate-900 border border-slate-800 px-3 py-1.5 rounded-lg mb-4">
              {selectedQR.trackingId}
            </div>

            <p className="text-[10px] text-slate-500 max-w-[240px]">
              No registration or download required. Live updates broadcast automatically.
            </p>
          </GlassCard>
        </div>
      )}
    </div>
  );
}
