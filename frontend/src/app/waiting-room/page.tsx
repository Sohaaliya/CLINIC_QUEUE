'use client';

import React, { useEffect, useState, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowLeft, Volume2, Tv, Users, Hourglass, HelpCircle } from 'lucide-react';
import { useSocket } from '../../hooks/useSocket';
import GlassCard from '../../components/shared/GlassCard';
import StatusBadge from '../../components/shared/StatusBadge';

export default function WaitingRoom() {
  const router = useRouter();
  const { queue, isConnected } = useSocket();
  
  // Track announced tokens to prevent repeat announcements on connection resets
  const [lastAnnouncedId, setLastAnnouncedId] = useState<string | null>(null);
  const [voiceEnabled, setVoiceEnabled] = useState(true);

  // Group active list
  const activePatient = queue.find(p => p.status === 'In Consultation') || null;
  const calledPatient = queue.find(p => p.status === 'Called') || null;
  const upcomingPatients = queue.filter(p => p.status === 'Waiting').slice(0, 4);

  // Reference to prevent double play in React StrictMode
  const speechLockRef = useRef<string | null>(null);

  // Broadcast Voice Announcement
  useEffect(() => {
    // We announce when a patient is in 'Called' status
    if (calledPatient && voiceEnabled) {
      const id = calledPatient._id;
      if (id !== lastAnnouncedId && speechLockRef.current !== id) {
        speechLockRef.current = id; // lock it
        setLastAnnouncedId(id);
        playSpeech(calledPatient.token, calledPatient.name);
      }
    }
  }, [calledPatient, voiceEnabled, lastAnnouncedId]);

  function playSpeech(token: number, name: string) {
    if (typeof window === 'undefined' || !window.speechSynthesis) return;

    try {
      // Cancel active voice calls
      window.speechSynthesis.cancel();

      // Announcement in English
      const utteranceEng = new SpeechSynthesisUtterance(
        `Token number ${token}, ${name}. Please proceed to the consultation room.`
      );
      utteranceEng.rate = 0.95;
      utteranceEng.pitch = 1.0;

      // Announcement in Hindi (using standard regional codes)
      const utteranceHin = new SpeechSynthesisUtterance(
        `टोकन नंबर ${token}, ${name}. कृपया डॉक्टर के कमरे में आएं।`
      );
      utteranceHin.lang = 'hi-IN';
      utteranceHin.rate = 0.95;

      // Speak Eng then Hindi
      window.speechSynthesis.speak(utteranceEng);
      
      // Delay Hindi speech slightly or chain it to get a natural pause
      window.speechSynthesis.speak(utteranceHin);
    } catch (err) {
      console.error('Text-To-Speech error:', err);
    }
  }

  function handleReannounce() {
    if (calledPatient) {
      playSpeech(calledPatient.token, calledPatient.name);
    } else if (activePatient) {
      playSpeech(activePatient.token, activePatient.name);
    }
  }

  return (
    <main className="min-h-screen bg-[#0F172A] p-6 flex flex-col gap-6 relative overflow-hidden">
      {/* Decorative Orbs */}
      <div className="absolute top-1/2 left-1/2 h-[40rem] w-[40rem] bg-teal-500/5 rounded-full blur-3xl -translate-x-1/2 -translate-y-1/2 pointer-events-none"></div>

      {/* Header Bar */}
      <div className="flex items-center justify-between border-b border-slate-800 pb-5 z-10">
        <div className="flex items-center gap-3">
          <button 
            onClick={() => router.push('/')}
            className="p-2.5 bg-slate-800 hover:bg-slate-700 border border-slate-700 rounded-xl text-slate-300 hover:text-white transition-all"
          >
            <ArrowLeft className="h-4 w-4" />
          </button>
          <div>
            <div className="flex items-center gap-2">
              <Tv className="h-5 w-5 text-teal-400" />
              <h1 className="text-xl md:text-2xl font-black text-white tracking-tight">Lobby Waiting Board</h1>
            </div>
            <p className="text-xs text-slate-400 mt-0.5">{"Queue Cure '26 Live Waiting Room Monitor"}</p>
          </div>
        </div>

        {/* Voice Announcement Controls */}
        <div className="flex items-center gap-2">
          {calledPatient && (
            <button
              onClick={handleReannounce}
              className="px-4 py-2 bg-slate-800 hover:bg-slate-700 border border-slate-700 rounded-xl text-xs font-semibold text-teal-400 flex items-center gap-1.5 transition-all"
            >
              <Volume2 className="h-4 w-4" />
              Re-announce Call
            </button>
          )}

          <button
            onClick={() => setVoiceEnabled(!voiceEnabled)}
            className={`px-4 py-2 border rounded-xl text-xs font-semibold transition-all ${
              voiceEnabled 
                ? 'bg-teal-500/10 border-teal-500/30 text-teal-400' 
                : 'bg-slate-800 border-slate-700 text-slate-400'
            }`}
          >
            Voice: {voiceEnabled ? 'On' : 'Off'}
          </button>
        </div>
      </div>

      {/* Main Television Grid Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 flex-grow z-10">
        
        {/* Left Column (Hero Now Serving & Called banner - takes 2 cols) */}
        <div className="lg:col-span-2 flex flex-col gap-6">
          
          {/* Main Hero Card: Called Patient (Proceed to Room) */}
          {calledPatient ? (
            <GlassCard className="flex-1 flex flex-col items-center justify-center text-center border-2 border-teal-500 p-12 bg-teal-500/5 relative overflow-hidden">
              <div className="absolute inset-0 bg-teal-500/5 pulse-teal pointer-events-none"></div>
              
              <div className="flex flex-col items-center gap-3">
                <span className="px-4 py-1.5 bg-teal-500 text-slate-900 font-extrabold text-xs rounded-full uppercase tracking-widest animate-bounce">
                  Called: Proceed to Room
                </span>
                
                <h2 className="text-8xl font-black text-white font-mono tracking-tight mt-6">
                  Token #{calledPatient.token}
                </h2>
                
                <h3 className="text-3xl font-extrabold text-teal-400 mt-6 tracking-tight">
                  {calledPatient.name}
                </h3>
                
                <p className="text-base text-slate-400 mt-2">
                  Category: <strong className="text-slate-300">{calledPatient.category}</strong>
                </p>
              </div>
            </GlassCard>
          ) : activePatient ? (
            // Active Patient inside consultation
            <GlassCard className="flex-1 flex flex-col items-center justify-center text-center border border-slate-700/50 p-12 bg-slate-900/40 relative overflow-hidden">
              <div className="flex flex-col items-center gap-3">
                <span className="px-4 py-1.5 bg-green-500/10 border border-green-500/20 text-green-400 font-bold text-xs rounded-full uppercase tracking-widest">
                  Currently Serving
                </span>
                
                <h2 className="text-8xl font-black text-white font-mono tracking-tight mt-6">
                  Token #{activePatient.token}
                </h2>
                
                <h3 className="text-3xl font-extrabold text-slate-200 mt-6 tracking-tight">
                  {activePatient.name}
                </h3>
                
                <p className="text-base text-slate-400 mt-2">
                  Category: <strong className="text-slate-300">{activePatient.category}</strong>
                </p>
              </div>
            </GlassCard>
          ) : (
            // Empty State
            <GlassCard className="flex-1 flex flex-col items-center justify-center text-center border border-slate-800 p-12 bg-slate-900/30">
              <Users className="h-16 w-16 text-slate-600 mb-4" />
              <h2 className="text-2xl font-bold text-white tracking-tight">No Active Consultations</h2>
              <p className="text-sm text-slate-400 mt-2">Waiting for receptionist to call the next token.</p>
            </GlassCard>
          )}
        </div>

        {/* Right Column (Upcoming Tokens Queue) */}
        <div className="flex flex-col gap-6">
          <GlassCard className="flex-1 border border-slate-700/50 p-6 flex flex-col">
            <h3 className="text-base font-bold text-white mb-4 flex items-center gap-2 border-b border-slate-800 pb-3">
              <Hourglass className="h-5 w-5 text-teal-400" />
              Next in Line (Upcoming)
            </h3>
            
            <div className="flex-1 flex flex-col gap-4 overflow-y-auto pr-1">
              {upcomingPatients.length === 0 ? (
                <div className="flex-1 flex items-center justify-center text-slate-500 text-xs py-10">
                  No upcoming patients in queue.
                </div>
              ) : (
                upcomingPatients.map((patient, index) => (
                  <div 
                    key={patient._id} 
                    className="p-4 rounded-xl border border-slate-800 bg-slate-900/40 flex items-center justify-between"
                  >
                    <div className="flex items-center gap-3">
                      <div className="bg-slate-800 border border-slate-700 text-teal-400 font-bold font-mono h-10 w-10 rounded-lg flex items-center justify-center">
                        #{patient.token}
                      </div>
                      <div>
                        <h4 className="text-sm font-bold text-slate-200">{patient.name}</h4>
                        <p className="text-[10px] text-slate-500 mt-0.5">{patient.category}</p>
                      </div>
                    </div>
                    <span className="text-[10px] text-slate-500 font-semibold bg-slate-800 border border-slate-850 px-2 py-0.5 rounded">
                      #{index + 1} Next
                    </span>
                  </div>
                ))
              )}
            </div>
            
            <div className="border-t border-slate-800 pt-4 mt-4 text-[10px] text-slate-500 text-center leading-relaxed">
              Scan your tracking slip QR code with your mobile phone to check personalized wait times and step out of the lobby.
            </div>
          </GlassCard>
        </div>

      </div>
    </main>
  );
}
