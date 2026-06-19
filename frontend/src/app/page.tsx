'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { LayoutDashboard, Tv, Search, ShieldAlert, ArrowRight } from 'lucide-react';
import GlassCard from '../components/shared/GlassCard';

export default function Home() {
  const router = useRouter();
  const [trackId, setTrackId] = useState('');
  const [error, setError] = useState('');

  function handleTrackSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!trackId.trim()) return;
    
    const code = trackId.trim().toUpperCase();
    if (code.length !== 6) {
      setError('Tracking ID must be exactly 6 characters.');
      return;
    }
    
    router.push(`/track/${code}`);
  }

  return (
    <main className="min-h-screen bg-[#0F172A] flex flex-col items-center justify-center p-6 relative overflow-hidden">
      {/* Decorative Blur Orbs */}
      <div className="absolute top-1/4 left-1/4 h-96 w-96 bg-teal-500/10 rounded-full blur-3xl pointer-events-none"></div>
      <div className="absolute bottom-1/4 right-1/4 h-96 w-96 bg-purple-500/5 rounded-full blur-3xl pointer-events-none"></div>

      <div className="max-w-4xl w-full space-y-10 z-10">
        {/* Header */}
        <div className="text-center space-y-3">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-teal-500/30 bg-teal-500/5 text-teal-400 text-xs font-semibold uppercase tracking-widest">
            {"Queue Cure '26"}
          </div>
          <h1 className="text-4xl md:text-5xl font-black text-white tracking-tight">
            Clinic Queue <span className="text-teal-400">Intelligence</span> Platform
          </h1>
          <p className="text-slate-400 max-w-xl mx-auto text-sm md:text-base leading-relaxed">
            Eliminating shouting and waiting uncertainty. Digitizing outpatient workflows with real-time syncing and self-learning ETAs.
          </p>
        </div>

        {/* Portals Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Dashboard Portal */}
          <Link href="/dashboard" className="block group">
            <GlassCard 
              hoverable 
              className="border border-slate-700/50 p-8 flex flex-col justify-between h-64 hover:border-teal-500/30 relative overflow-hidden cursor-pointer"
            >
              <div className="absolute top-0 right-0 h-20 w-20 bg-teal-500/5 rounded-full blur-2xl group-hover:bg-teal-500/10 transition-all"></div>
              <div>
                <div className="p-4 rounded-xl bg-teal-500/10 text-teal-400 w-fit">
                  <LayoutDashboard className="h-6 w-6" />
                </div>
                <h2 className="text-xl font-bold text-white mt-5 group-hover:text-teal-400 transition-colors">Receptionist Dashboard</h2>
                <p className="text-xs text-slate-400 mt-2 leading-relaxed">
                  Add patients, manage triage, trigger skip/recall transitions, and monitor overall queue health.
                </p>
              </div>
              <div className="flex items-center gap-1.5 text-xs text-teal-400 font-semibold group-hover:translate-x-1 transition-transform self-end">
                Launch Portal <ArrowRight className="h-3 w-3" />
              </div>
            </GlassCard>
          </Link>

          {/* Lobby TV Portal */}
          <Link href="/waiting-room" className="block group">
            <GlassCard 
              hoverable 
              className="border border-slate-700/50 p-8 flex flex-col justify-between h-64 hover:border-purple-500/30 relative overflow-hidden cursor-pointer"
            >
              <div className="absolute top-0 right-0 h-20 w-20 bg-purple-500/5 rounded-full blur-2xl group-hover:bg-purple-500/10 transition-all"></div>
              <div>
                <div className="p-4 rounded-xl bg-purple-500/10 text-purple-400 w-fit">
                  <Tv className="h-6 w-6" />
                </div>
                <h2 className="text-xl font-bold text-white mt-5 group-hover:text-purple-400 transition-colors">Waiting Room Lobby TV</h2>
                <p className="text-xs text-slate-400 mt-2 leading-relaxed">
                  Large public display showing active tokens and next-in-line lists. Supports bilingual voice token announcements.
                </p>
              </div>
              <div className="flex items-center gap-1.5 text-xs text-purple-400 font-semibold group-hover:translate-x-1 transition-transform self-end">
                Open Display <ArrowRight className="h-3 w-3" />
              </div>
            </GlassCard>
          </Link>
        </div>

        {/* Patient Tracking Search Bar */}
        <GlassCard className="max-w-xl mx-auto border border-slate-800 p-6">
          <h3 className="text-sm font-semibold text-white mb-2 flex items-center gap-2">
            <Search className="h-4.5 w-4.5 text-teal-400" />
            Track Patient Token Status
          </h3>
          <p className="text-xs text-slate-400 mb-4">
            If you are a patient, enter your 6-character unique tracking code from your receipt to check wait times.
          </p>

          <form onSubmit={handleTrackSubmit} className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-grow">
              <input
                type="text"
                maxLength={6}
                placeholder="e.g. TX-4F9A"
                value={trackId}
                onChange={e => {
                  setTrackId(e.target.value);
                  setError('');
                }}
                className="w-full bg-slate-900 border border-slate-700 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-teal-500 focus:ring-1 focus:ring-teal-500 transition-all font-mono placeholder:font-sans uppercase"
              />
            </div>
            <button
              type="submit"
              className="py-3 px-6 bg-teal-500 hover:bg-teal-400 text-slate-900 text-sm font-bold rounded-xl transition-all shadow-md shadow-teal-500/5 select-none"
            >
              Track Token
            </button>
          </form>
          {error && (
            <p className="text-red-400 text-xs mt-2 flex items-center gap-1">
              <ShieldAlert className="h-3.5 w-3.5" />
              {error}
            </p>
          )}
        </GlassCard>

        {/* Footer */}
        <div className="text-center text-[10px] text-slate-500">
          {"Queue Cure '26 Hackathon Prototype • Created for Wooble India Hiring Platform"}
        </div>
      </div>
    </main>
  );
}
