import React from 'react';
import { AppStats } from '../types';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';
import { Flame } from 'lucide-react';

interface StatsSummaryProps {
  stats: AppStats;
}

const StatsSummary: React.FC<StatsSummaryProps> = ({ stats }) => {
  const data = [
    { name: 'Done', value: stats.accepted, color: '#4f46e5' }, // primary-600
    { name: 'Skipped', value: stats.skipped, color: '#ef4444' }, // red-500
  ];

  const completionRate = Math.round((stats.accepted / (stats.totalSessions || 1)) * 100);
  const isStreakHot = stats.currentStreak >= 3;

  return (
    <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 flex flex-col h-full relative overflow-hidden">
      {/* Background glow for high streak */}
      {isStreakHot && (
        <div className="absolute -top-10 -right-10 w-32 h-32 bg-orange-100 rounded-full blur-3xl opacity-50 pointer-events-none"></div>
      )}

      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-bold text-gray-800">Activity & Streak</h3>
        {/* Flame Widget */}
        <div className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full border transition-all ${isStreakHot ? 'bg-orange-50 border-orange-200 text-orange-600' : 'bg-gray-50 border-gray-100 text-gray-400'}`}>
          <Flame
            size={18}
            className={`transition-all ${isStreakHot ? 'fill-orange-500 animate-flame-pulse' : ''}`}
          />
          <span className="font-bold text-sm">{stats.currentStreak}</span>
        </div>
      </div>

      <div className="flex items-center gap-6">
        <div className="w-24 h-24 relative">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={data}
                cx="50%"
                cy="50%"
                innerRadius={25}
                outerRadius={40}
                paddingAngle={5}
                dataKey="value"
              >
                {data.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} stroke="none" />
                ))}
              </Pie>
              <Tooltip
                contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                itemStyle={{ fontSize: '12px' }}
              />
            </PieChart>
          </ResponsiveContainer>
        </div>

        <div className="flex-1 space-y-3">
          <div className="flex justify-between items-center text-sm">
            <span className="flex items-center gap-2 text-gray-600">
              <span className="w-2 h-2 rounded-full bg-primary-600"></span> Completed
            </span>
            <span className="font-semibold">{stats.accepted}</span>
          </div>
          <div className="flex justify-between items-center text-sm">
            <span className="flex items-center gap-2 text-gray-600">
              <span className="w-2 h-2 rounded-full bg-red-500"></span> Skipped
            </span>
            <span className="font-semibold">{stats.skipped}</span>
          </div>
        </div>
      </div>

      <div className="mt-6 pt-4 border-t border-gray-50 text-center">
        {isStreakHot ? (
          <p className="text-sm font-medium text-orange-600 flex items-center justify-center gap-1">
            <Flame size={14} className="fill-orange-600" />
            Streak on fire! Keep it up!
          </p>
        ) : (
          <p className="text-sm text-gray-500">
            You've been productive in <strong className="text-primary-600">{completionRate || 0}%</strong> of your sessions.
          </p>
        )}
      </div>
    </div>
  );
};

export default StatsSummary;