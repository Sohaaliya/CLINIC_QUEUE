'use client';

import React from 'react';
import { useRouter } from 'next/navigation';
import { 
  ArrowLeft, 
  RotateCcw, 
  Activity, 
  HeartHandshake,
  Network
} from 'lucide-react';
import { useSocket } from '../../hooks/useSocket';
import StatsCards from '../../components/dashboard/StatsCards';
import NowServingCard from '../../components/dashboard/NowServingCard';
import AddPatientForm from '../../components/dashboard/AddPatientForm';
import QueueList from '../../components/dashboard/QueueList';
import ActivityFeed from '../../components/dashboard/ActivityFeed';
import QueueHealthMeter from '../../components/dashboard/QueueHealthMeter';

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


// Fail-safe fetch helper with automatic 3.5s timeout
async function fetchWithTimeout(url: string, options: any = {}) {
  const controller = new AbortController();
  const id = setTimeout(() => controller.abort(), 3500);
  try {
    const res = await fetch(url, {
      ...options,
      signal: controller.signal
    });
    clearTimeout(id);
    return res;
  } catch (err) {
    clearTimeout(id);
    throw err;
  }
}

export default function Dashboard() {
  const router = useRouter();
  const { 
    queue, 
    stats, 
    activities, 
    isConnected, 
    error 
  } = useSocket();

  const [registerError, setRegisterError] = React.useState('');

  // Active patient (status === 'In Consultation')
  const activePatient = queue.find(p => p.status === 'In Consultation') || null;

  // Next patient to call (status === 'Called')
  const calledPatient = queue.find(p => p.status === 'Called') || null;

  // REST API trigger functions
  async function handleAddPatient(data: { name: string; phone?: string; category: string; priority: number }) {
    try {
      setRegisterError('');
      const res = await fetchWithTimeout(`${API_URL}/patients`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
      });
      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        throw new Error(errData.error || 'Failed to register patient');
      }
    } catch (err: any) {
      console.error(err);
      const msg = err.name === 'AbortError' ? 'Connection timeout. Check if backend is running.' : (err.message || 'Error connecting to server.');
      setRegisterError(msg);
      throw new Error(msg); // Re-throw to form to unlock loading states and prevent field clearing
    }
  }

  async function handleQueueAction(actionType: string, patientId = '') {
    try {
      let endpoint = `${API_URL}/queue/call-next`;
      if (actionType === 'call' && patientId) {
        endpoint = `${API_URL}/queue/call/${patientId}`;
      } else if (actionType === 'start' && patientId) {
        endpoint = `${API_URL}/queue/start/${patientId}`;
      } else if (actionType === 'complete' && patientId) {
        endpoint = `${API_URL}/queue/complete/${patientId}`;
      } else if (actionType === 'skip' && patientId) {
        endpoint = `${API_URL}/queue/skip/${patientId}`;
      } else if (actionType === 'recall' && patientId) {
        endpoint = `${API_URL}/queue/recall/${patientId}`;
      } else if (actionType === 'reset') {
        if (!confirm('Are you sure you want to clear all queue data for today?')) return;
        endpoint = `${API_URL}/queue/reset`;
      }

      const res = await fetchWithTimeout(endpoint, { method: 'POST' });
      if (!res.ok) throw new Error(`Action ${actionType} failed`);
    } catch (err) {
      console.error(err);
      alert(`Operation failed: ${(err as any).message}`);
    }
  }

  return (
    <main className="min-h-screen bg-[#0F172A] p-4 md:p-8 flex flex-col gap-6 relative overflow-hidden">
      {/* Decorative background gradients */}
      <div className="absolute top-0 right-0 h-[30rem] w-[30rem] bg-teal-500/5 rounded-full blur-3xl pointer-events-none"></div>

      {/* Connection Offline Bar */}
      {(error || !isConnected) && (
        <div className="fixed top-0 left-0 right-0 z-50 bg-red-500 text-slate-900 px-4 py-2 text-center text-xs font-bold flex items-center justify-center gap-2 select-none shadow-md">
          <Network className="h-4 w-4 animate-pulse" />
          {error || 'Offline: Attempting to connect to clinic server...'}
        </div>
      )}

      {/* Header Bar */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-slate-800 pb-5">
        <div className="flex items-center gap-3">
          <button 
            onClick={() => router.push('/')}
            className="p-2.5 bg-slate-800 hover:bg-slate-700 border border-slate-700 rounded-xl text-slate-300 hover:text-white transition-all"
          >
            <ArrowLeft className="h-4 w-4" />
          </button>
          <div>
            <div className="flex items-center gap-2">
              <span className="h-2 w-2 rounded-full bg-teal-400 animate-pulse"></span>
              <h1 className="text-xl md:text-2xl font-black text-white tracking-tight">Clinic Triage Control</h1>
            </div>
            <p className="text-xs text-slate-400 mt-0.5">{"Queue Cure '26 Receptionist Dashboard"}</p>
          </div>
        </div>

        {/* Global actions */}
        <div className="flex items-center gap-2 w-full sm:w-auto">
          <button
            onClick={() => handleQueueAction('call-next')}
            className="flex-grow sm:flex-grow-0 px-5 py-3 bg-teal-500 hover:bg-teal-400 text-slate-900 font-bold rounded-xl text-xs flex items-center justify-center gap-2 transition-all shadow-md shadow-teal-500/10"
          >
            <Activity className="h-4 w-4" />
            Call Next Token
          </button>
          
          <button
            onClick={() => handleQueueAction('reset')}
            title="Reset queue for the day"
            className="p-3 bg-slate-800 hover:bg-slate-700 border border-slate-700 hover:border-red-500/20 text-slate-400 hover:text-red-400 rounded-xl transition-all"
          >
            <RotateCcw className="h-4.5 w-4.5" />
          </button>
        </div>
      </div>

      {/* Stats Cards */}
      <StatsCards stats={stats} />

      {/* Main Grid: Left Column for Forms & List, Right Column for Health Meter & Activity logs */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left 2 Columns */}
        <div className="lg:col-span-2 space-y-6">
          {/* Active Serving Hero Card */}
          <NowServingCard 
            activePatient={activePatient} 
            onComplete={(id) => handleQueueAction('complete', id)} 
          />

          {/* Registration Form */}
          <div>
            <AddPatientForm onAddPatient={handleAddPatient} />
            {registerError && (
              <div className="mt-2 text-xs font-semibold text-red-400 bg-red-500/10 border border-red-500/20 px-3 py-2.5 rounded-xl">
                ⚠️ Registration Failed: {registerError}
              </div>
            )}
          </div>

          {/* Patient Interactive Queue List */}
          <QueueList 
            queue={queue}
            onCall={(id) => handleQueueAction('call', id)}
            onStart={(id) => handleQueueAction('start', id)}
            onComplete={(id) => handleQueueAction('complete', id)}
            onSkip={(id) => handleQueueAction('skip', id)}
            onRecall={(id) => handleQueueAction('recall', id)}
          />
        </div>

        {/* Right Column */}
        <div className="space-y-6">
          {/* Queue Congestion Meter */}
          <QueueHealthMeter stats={stats} />

          {/* Live System Activity Feed */}
          <ActivityFeed activities={activities} />
        </div>

      </div>
    </main>
  );
}
