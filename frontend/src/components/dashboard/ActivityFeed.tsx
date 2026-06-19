import React from 'react';
import { Activity, Clock } from 'lucide-react';
import GlassCard from '../shared/GlassCard';

interface ActivityItem {
  _id: string;
  text: string;
  token?: number | null;
  timestamp: string;
}

interface ActivityFeedProps {
  activities: ActivityItem[];
}

export default function ActivityFeed({ activities }: ActivityFeedProps) {
  // Helper to format ISO timestamps to HH:MM:SS AM/PM local format
  function formatTime(isoStr: string) {
    try {
      const date = new Date(isoStr);
      return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
    } catch (err) {
      return '';
    }
  }

  return (
    <GlassCard className="border border-slate-700/50 flex flex-col h-full">
      <div className="flex items-center gap-2 mb-4">
        <Activity className="h-5 w-5 text-teal-400" />
        <h3 className="text-md font-semibold text-white">Live Activity Feed</h3>
      </div>

      <div className="flex-1 overflow-y-auto max-h-[360px] pr-2 space-y-4">
        {activities.length === 0 ? (
          <div className="text-center py-10 text-slate-500 text-xs">
            No events registered yet today.
          </div>
        ) : (
          activities.map((activity, idx) => (
            <div key={activity._id || idx} className="relative flex gap-3 text-xs animate-slide-up">
              {/* Timeline dot & line connector */}
              <div className="flex flex-col items-center">
                <div className={`h-2.5 w-2.5 rounded-full border border-slate-700 ${activity.token ? 'bg-teal-400 border-teal-500/50' : 'bg-slate-700'} shrink-0 mt-1`}></div>
                {idx < activities.length - 1 && (
                  <div className="w-[1px] bg-slate-800 flex-grow my-1"></div>
                )}
              </div>
              
              <div className="flex-grow pb-3">
                <div className="flex items-center justify-between text-slate-400">
                  <span className="font-mono flex items-center gap-1">
                    <Clock className="h-3 w-3 text-slate-500" />
                    {formatTime(activity.timestamp)}
                  </span>
                  {activity.token && (
                    <span className="px-1.5 py-0.2 bg-teal-500/10 text-teal-400 rounded-md font-semibold text-[10px]">
                      Token {activity.token}
                    </span>
                  )}
                </div>
                <p className="text-slate-300 mt-1 leading-relaxed">{activity.text}</p>
              </div>
            </div>
          ))
        )}
      </div>
    </GlassCard>
  );
}
