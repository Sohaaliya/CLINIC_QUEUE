import React from 'react';
import { Users, CheckCircle2, Clock } from 'lucide-react';
import GlassCard from '../shared/GlassCard';

interface StatsCardsProps {
  stats: {
    totalWaiting: number;
    totalCompleted: number;
    averageConsultationMins: number;
  };
}

export default function StatsCards({ stats }: StatsCardsProps) {
  const cards = [
    {
      title: 'Patients Waiting',
      value: stats.totalWaiting,
      subtitle: 'Currently in queue',
      icon: Users,
      color: 'text-teal-400',
      bgColor: 'bg-teal-500/10'
    },
    {
      title: 'Consultations Done',
      value: stats.totalCompleted,
      subtitle: 'Completed today',
      icon: CheckCircle2,
      color: 'text-green-400',
      bgColor: 'bg-green-500/10'
    },
    {
      title: 'Avg. Consultation',
      value: `${stats.averageConsultationMins} mins`,
      subtitle: 'Self-learned duration',
      icon: Clock,
      color: 'text-amber-400',
      bgColor: 'bg-amber-500/10'
    }
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
      {cards.map((card, idx) => {
        const Icon = card.icon;
        return (
          <GlassCard key={idx} className="flex items-center justify-between p-6">
            <div>
              <p className="text-sm font-medium text-slate-400">{card.title}</p>
              <h3 className="text-3xl font-bold text-white mt-2 tracking-tight">{card.value}</h3>
              <p className="text-xs text-slate-400 mt-1">{card.subtitle}</p>
            </div>
            <div className={`p-4 rounded-xl ${card.bgColor}`}>
              <Icon className={`h-6 w-6 ${card.color}`} />
            </div>
          </GlassCard>
        );
      })}
    </div>
  );
}
