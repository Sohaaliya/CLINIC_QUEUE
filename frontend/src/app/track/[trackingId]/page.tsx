'use client';

import React, { useEffect, useState } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { ArrowLeft, Loader2, ShieldAlert, Network, CheckCircle2 } from 'lucide-react';
import { useSocket } from '../../../hooks/useSocket';
import ETAWidget from '../../../components/patient/ETAWidget';
import QueueTimeline from '../../../components/patient/QueueTimeline';
import GlassCard from '../../../components/shared/GlassCard';

const getApiUrl = () => {
  if (typeof window !== 'undefined') {
    const hostname = window.location.hostname;
    if (hostname === 'localhost' || hostname === '127.0.0.1') {
      return 'http://127.0.0.1:5000/api';
    }
    return `http://${hostname}:5000/api`;
  }
  if (process.env.NEXT_PUBLIC_API_URL) {
    return process.env.NEXT_PUBLIC_API_URL;
  }
  return 'http://127.0.0.1:5000/api';
};

const API_URL = getApiUrl();


interface Patient {
  _id: string;
  token: number;
  trackingId: string;
  name: string;
  category: string;
  status: string;
  eta: number;
  etaMargin: number;
  etaConfidence: number;
}

export default function TrackPatient() {
  const router = useRouter();
  const { trackingId } = useParams();
  const { queue, isConnected } = useSocket();

  const [myPatient, setMyPatient] = useState<Patient | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // 1. Initial Load via REST
  useEffect(() => {
    async function fetchPatientDetails() {
      try {
        setLoading(true);
        const res = await fetch(`${API_URL}/patients/track/${trackingId}`);
        if (!res.ok) {
          throw new Error('Patient tracking ID not found.');
        }
        const data = await res.json();
        setMyPatient(data.patient);
        setError('');
      } catch (err: any) {
        console.error(err);
        setError(err.message || 'Error loading tracking details.');
      } finally {
        setLoading(false);
      }
    }

    if (trackingId) {
      fetchPatientDetails();
    }
  }, [trackingId]);

  // 2. Real-time updates via Socket.IO
  // When the central queue updates, find our patient and update their local state
  useEffect(() => {
    if (queue.length > 0 && myPatient) {
      const updatedMatch = queue.find((p: any) => p.trackingId === myPatient.trackingId);
      if (updatedMatch) {
        setMyPatient(updatedMatch);
      } else {
        // If the patient is not in the active queue list (e.g. they were reset/deleted)
        // we can check if their status has been updated in database. But let's assume they are still there
      }
    }
  }, [queue, myPatient]);

  // Calculate stats based on overall sorted queue
  const currentServingToken = queue.find((p: any) => p.status === 'In Consultation')?.token || null;

  // Count patients ahead in the sorted active queue
  let patientsAheadCount = 0;
  if (myPatient && queue.length > 0) {
    const myIdx = queue.findIndex((p: any) => p.trackingId === myPatient.trackingId);
    if (myIdx !== -1) {
      // Patients ahead are those before us who are waiting, called, or in consultation
      const aheadList = queue.slice(0, myIdx).filter((p: any) => 
        ['Waiting', 'Called', 'In Consultation'].includes(p.status)
      );
      patientsAheadCount = aheadList.length;
    }
  }

  if (loading) {
    return (
      <main className="min-h-screen bg-[#0F172A] flex flex-col items-center justify-center p-6 text-slate-300">
        <Loader2 className="h-8 w-8 text-teal-400 animate-spin mb-3" />
        <p className="text-sm font-semibold">Loading live queue status...</p>
      </main>
    );
  }

  if (error) {
    return (
      <main className="min-h-screen bg-[#0F172A] flex flex-col items-center justify-center p-6 text-slate-300">
        <GlassCard className="max-w-md w-full border border-red-500/20 bg-red-500/5 p-8 text-center flex flex-col items-center">
          <ShieldAlert className="h-12 w-12 text-red-400 mb-4" />
          <h2 className="text-xl font-bold text-white tracking-tight">Tracking Error</h2>
          <p className="text-sm text-slate-400 mt-2">{error}</p>
          <button
            onClick={() => router.push('/')}
            className="mt-6 px-6 py-3 bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 font-bold rounded-xl text-xs transition-all"
          >
            Return to Homepage
          </button>
        </GlassCard>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#0F172A] p-4 md:p-8 flex flex-col gap-6 relative overflow-hidden">
      {/* Background Glow */}
      <div className="absolute top-0 right-0 h-90 w-90 bg-teal-500/5 rounded-full blur-3xl pointer-events-none"></div>

      {/* Offline Alert Bar */}
      {!isConnected && (
        <div className="fixed top-0 left-0 right-0 z-50 bg-red-500 text-slate-900 px-4 py-2 text-center text-xs font-bold flex items-center justify-center gap-2 select-none shadow-md">
          <Network className="h-4 w-4 animate-pulse" />
          Offline: Reconnecting to clinic queue sync server...
        </div>
      )}

      {/* Header Bar */}
      <div className="flex items-center gap-3 border-b border-slate-800 pb-5">
        <button 
          onClick={() => router.push('/')}
          className="p-2.5 bg-slate-800 hover:bg-slate-700 border border-slate-700 rounded-xl text-slate-300 hover:text-white transition-all"
        >
          <ArrowLeft className="h-4 w-4" />
        </button>
        <div>
          <div className="flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-teal-400 animate-pulse"></span>
            <h1 className="text-lg md:text-xl font-black text-white tracking-tight">Personal Live Tracker</h1>
          </div>
          <p className="text-xs text-slate-400 mt-0.5">Tracking ID: {trackingId}</p>
        </div>
      </div>

      {/* Patient Specific Layout */}
      {myPatient && (
        <div className="max-w-xl mx-auto w-full space-y-6">
          {myPatient.status === 'Completed' ? (
            <GlassCard className="text-center p-8 border border-green-500/20 bg-green-500/5 flex flex-col items-center">
              <CheckCircle2 className="h-14 w-14 text-green-400 mb-4" />
              <h2 className="text-xl font-bold text-white tracking-tight">Consultation Finished</h2>
              <p className="text-sm text-slate-400 mt-2">
                Token #{myPatient.token} has completed their consultation with the doctor. Thank you for using Queue Cure!
              </p>
              <button
                onClick={() => router.push('/')}
                className="mt-6 px-6 py-3 bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 font-bold rounded-xl text-xs transition-all"
              >
                Back to Portal
              </button>
            </GlassCard>
          ) : (
            <>
              {/* ETA Display Panel */}
              <ETAWidget 
                myPatient={myPatient} 
                currentServingToken={currentServingToken}
                patientsAheadCount={patientsAheadCount}
              />

              {/* Progress Stepper Timeline */}
              <QueueTimeline 
                queue={queue} 
                myPatient={myPatient} 
              />
            </>
          )}
        </div>
      )}
    </main>
  );
}
