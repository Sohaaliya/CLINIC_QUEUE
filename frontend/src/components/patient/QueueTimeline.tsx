import React from 'react';
import { Check, User, Clock, ArrowDown } from 'lucide-react';
import GlassCard from '../shared/GlassCard';

interface Patient {
  _id: string;
  token: number;
  name: string;
  status: string;
  category: string;
  trackingId: string;
}

interface QueueTimelineProps {
  queue: Patient[];
  myPatient: Patient;
}

export default function QueueTimeline({ queue, myPatient }: QueueTimelineProps) {
  // We want to show a slice of the queue centering around the patient.
  // 1. Get the list of all patients (completed, skipped, active).
  // 2. We sort them by their token/status sequence to show progression.
  // Let's filter out completed patients to just show the last 2 completed, then the active,
  // then all waiting patients up to the current patient, plus 1 patient behind.
  
  const myIndex = queue.findIndex(p => p.trackingId === myPatient.trackingId);
  if (myIndex === -1) return null;

  // Let's create a visual list of timeline nodes
  // We want to include:
  // - Currently Serving (In Consultation / Called)
  // - Waiting ahead
  // - The patient (YOU)
  // - Waiting behind
  
  // Filter active and recently completed
  const activeAndCompleted = queue.filter(p => p.status !== 'Skipped');
  const patientIndexInActive = activeAndCompleted.findIndex(p => p.trackingId === myPatient.trackingId);

  // Let's take a slice of the active queue:
  // start: max(0, patientIndexInActive - 3)
  // end: patientIndexInActive + 2 (shows 1 patient behind)
  const startIndex = Math.max(0, patientIndexInActive - 3);
  const visibleNodes = activeAndCompleted.slice(startIndex, patientIndexInActive + 2);

  return (
    <GlassCard className="border border-slate-700/50">
      <h3 className="text-sm font-semibold text-white mb-4">Queue Progress Timeline</h3>

      <div className="relative pl-6 border-l border-slate-800 space-y-6 ml-2">
        {visibleNodes.map((node) => {
          const isMe = node.trackingId === myPatient.trackingId;
          const isCompleted = node.status === 'Completed';
          const isActive = ['In Consultation', 'Called'].includes(node.status);
          
          let circleBg = 'bg-slate-900 border-slate-700';
          let textColor = 'text-slate-400';
          let dotIcon = null;

          if (isMe) {
            circleBg = 'bg-teal-500 border-teal-400 pulse-teal';
            textColor = 'text-white font-bold';
            dotIcon = <User className="h-3.5 w-3.5 text-slate-900" />;
          } else if (isCompleted) {
            circleBg = 'bg-slate-800 border-slate-700';
            textColor = 'text-slate-500 line-through';
            dotIcon = <Check className="h-3.5 w-3.5 text-green-400" />;
          } else if (isActive) {
            circleBg = 'bg-green-500/20 border-green-400';
            textColor = 'text-green-400 font-semibold';
            dotIcon = <Clock className="h-3.5 w-3.5 text-green-400" />;
          }

          return (
            <div key={node._id} className="relative flex items-center gap-4">
              {/* Timeline marker */}
              <span className={`absolute -left-[33px] flex h-5 w-5 items-center justify-center rounded-full border text-[10px] ${circleBg}`}>
                {dotIcon || <span className="h-1.5 w-1.5 rounded-full bg-slate-500"></span>}
              </span>

              {/* Node Details */}
              <div className={`flex items-center justify-between w-full p-3.5 rounded-xl border transition-all ${
                isMe 
                  ? 'border-teal-500/40 bg-teal-500/5 shadow-md shadow-teal-500/5' 
                  : isActive
                    ? 'border-green-500/30 bg-green-500/5'
                    : 'border-slate-800/80 bg-slate-900/30'
              }`}>
                <div className="flex items-center gap-3">
                  <span className={`font-mono text-sm font-bold ${isMe ? 'text-teal-400' : isActive ? 'text-green-400' : 'text-slate-500'}`}>
                    Token #{node.token}
                  </span>
                  <span className={`text-xs ${textColor}`}>
                    {isMe ? `${node.name} (You)` : node.name}
                  </span>
                </div>
                
                <span className="text-[10px] text-slate-500">
                  {node.status === 'In Consultation' ? 'with Doctor' : node.status === 'Called' ? 'Called' : node.status}
                </span>
              </div>
            </div>
          );
        })}
      </div>

      <div className="flex items-center justify-center gap-2 mt-4 text-[10px] text-slate-500">
        <ArrowDown className="h-3 w-3" />
        <span>Queue progresses from top to bottom</span>
      </div>
    </GlassCard>
  );
}
