import React, { useState, useEffect } from 'react';
import { Battery, TrendingUp, TrendingDown, Clock, Zap, Moon, Sun, Coffee, Brain, Activity } from 'lucide-react';
import { supabase } from '../services/supabaseClient';
import { AppStats } from '../types';

interface EnergyAgentProps {
  stats: AppStats;
}

interface CircadianPattern {
  id: string;
  pattern_type: string;
  hour_start: number;
  hour_end: number;
  confidence_score: number;
  insights: string | null;
}

interface HourlyData {
  hour: number;
  energy: number;
  productivity: number;
  activities: number;
}

const EnergyAgent: React.FC<EnergyAgentProps> = ({ stats }) => {
  const [circadianPatterns, setCircadianPatterns] = useState<CircadianPattern[]>([]);
  const [hourlyData, setHourlyData] = useState<HourlyData[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [currentEnergy, setCurrentEnergy] = useState(50);

  useEffect(() => {
    loadCircadianData();
  }, []);

  useEffect(() => {
    // Calculate current energy based on momentum and time of day
    const baseEnergy = stats.momentumScore;
    const currentHour = new Date().getHours();

    // Apply circadian rhythm adjustment
    let circadianBonus = 0;
    const peakPattern = circadianPatterns.find(p => p.pattern_type === 'peak_energy');
    if (peakPattern && currentHour >= peakPattern.hour_start && currentHour <= peakPattern.hour_end) {
      circadianBonus = 20;
    }

    setCurrentEnergy(Math.min(100, baseEnergy + circadianBonus));
  }, [stats.momentumScore, circadianPatterns]);

  const loadCircadianData = async () => {
    setIsLoading(true);
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      // Load circadian patterns
      const { data: patterns } = await supabase
        .from('circadian_patterns')
        .select('*')
        .eq('user_id', user.id)
        .order('confidence_score', { ascending: false });

      if (patterns) setCircadianPatterns(patterns);

      // Load hourly activity data for the last 7 days
      const sevenDaysAgo = new Date();
      sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

      const { data: activities } = await supabase
        .from('activity_logs')
        .select('hour_of_day, energy_level, productivity_score')
        .eq('user_id', user.id)
        .gte('timestamp', sevenDaysAgo.toISOString());

      if (activities) {
        // Aggregate by hour
        const hourlyMap = new Map<number, { totalEnergy: number; totalProductivity: number; count: number }>();

        activities.forEach(activity => {
          const existing = hourlyMap.get(activity.hour_of_day) || { totalEnergy: 0, totalProductivity: 0, count: 0 };
          hourlyMap.set(activity.hour_of_day, {
            totalEnergy: existing.totalEnergy + (activity.energy_level || 0) * 20,
            totalProductivity: existing.totalProductivity + (activity.productivity_score || 0),
            count: existing.count + 1
          });
        });

        const hourlyArray: HourlyData[] = [];
        for (let hour = 0; hour < 24; hour++) {
          const data = hourlyMap.get(hour);
          if (data && data.count > 0) {
            hourlyArray.push({
              hour,
              energy: Math.round(data.totalEnergy / data.count),
              productivity: Math.round(data.totalProductivity / data.count),
              activities: data.count
            });
          } else {
            hourlyArray.push({ hour, energy: 0, productivity: 0, activities: 0 });
          }
        }

        setHourlyData(hourlyArray);
      }
    } catch (error) {
      console.error('Error loading circadian data:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const logActivity = async (activityType: string, energyLevel: number, productivityScore: number, durationMinutes?: number) => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      await supabase.from('activity_logs').insert({
        user_id: user.id,
        activity_type: activityType,
        energy_level: energyLevel,
        productivity_score: productivityScore,
        duration_minutes: durationMinutes,
        timestamp: new Date().toISOString()
      });

      // Reload data after logging
      await loadCircadianData();
    } catch (error) {
      console.error('Error logging activity:', error);
    }
  };

  const getEnergyColor = (energy: number) => {
    if (energy >= 80) return 'text-emerald-600 bg-emerald-50';
    if (energy >= 60) return 'text-blue-600 bg-blue-50';
    if (energy >= 40) return 'text-yellow-600 bg-yellow-50';
    if (energy >= 20) return 'text-orange-600 bg-orange-50';
    return 'text-red-600 bg-red-50';
  };

  const getEnergyIcon = (energy: number) => {
    if (energy >= 80) return <Zap className="text-emerald-600" fill="currentColor" />;
    if (energy >= 60) return <TrendingUp className="text-blue-600" />;
    if (energy >= 40) return <Activity className="text-yellow-600" />;
    if (energy >= 20) return <TrendingDown className="text-orange-600" />;
    return <Battery className="text-red-600" />;
  };

  const getPeakHours = () => {
    const sorted = [...hourlyData].sort((a, b) => b.energy - a.energy);
    return sorted.slice(0, 3).filter(h => h.activities > 0);
  };

  const getLowHours = () => {
    const sorted = [...hourlyData].sort((a, b) => a.energy - b.energy);
    return sorted.slice(0, 3).filter(h => h.activities > 0);
  };

  const formatHour = (hour: number) => {
    const period = hour >= 12 ? 'PM' : 'AM';
    const displayHour = hour === 0 ? 12 : hour > 12 ? hour - 12 : hour;
    return `${displayHour}${period}`;
  };

  const currentHour = new Date().getHours();
  const peakHours = getPeakHours();
  const lowHours = getLowHours();

  return (
    <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 h-full flex flex-col">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-2">
          <div className="p-2 bg-purple-50 text-purple-600 rounded-lg">
            <Brain size={20} />
          </div>
          <h3 className="font-bold text-gray-900">Circadian Analysis</h3>
        </div>
        <div className={`px-3 py-1 rounded-full text-xs font-bold ${getEnergyColor(currentEnergy)}`}>
          {currentEnergy}% Energy
        </div>
      </div>

      {isLoading ? (
        <div className="flex-1 flex items-center justify-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-purple-600"></div>
        </div>
      ) : (
        <div className="flex-1 space-y-6">
          {/* Current Energy Level */}
          <div className="bg-gradient-to-br from-purple-50 to-blue-50 rounded-xl p-4 border border-purple-100">
            <div className="flex items-center justify-between mb-3">
              <span className="text-sm font-semibold text-gray-700">Current Energy</span>
              {getEnergyIcon(currentEnergy)}
            </div>
            <div className="relative h-3 bg-gray-200 rounded-full overflow-hidden">
              <div
                className="absolute inset-y-0 left-0 bg-gradient-to-r from-purple-500 to-blue-500 rounded-full transition-all duration-500"
                style={{ width: `${currentEnergy}%` }}
              />
            </div>
            <div className="mt-2 text-xs text-gray-600">
              Based on your momentum and circadian rhythm
            </div>
          </div>

          {/* 24-Hour Energy Chart */}
          <div>
            <h4 className="text-sm font-semibold text-gray-700 mb-3 flex items-center gap-2">
              <Clock size={14} />
              24-Hour Energy Pattern
            </h4>
            <div className="grid grid-cols-12 gap-1">
              {hourlyData.map((data) => (
                <div
                  key={data.hour}
                  className="relative group"
                  title={`${formatHour(data.hour)}: ${data.energy}% energy`}
                >
                  <div
                    className={`h-12 rounded transition-all ${data.hour === currentHour
                      ? 'bg-purple-500 ring-2 ring-purple-300'
                      : data.energy >= 70
                        ? 'bg-emerald-400 hover:bg-emerald-500'
                        : data.energy >= 40
                          ? 'bg-blue-400 hover:bg-blue-500'
                          : data.energy > 0
                            ? 'bg-orange-400 hover:bg-orange-500'
                            : 'bg-gray-200'
                      }`}
                    style={{ height: `${Math.max(data.energy / 2, 8)}px` }}
                  />
                  <div className="absolute -bottom-5 left-1/2 transform -translate-x-1/2 text-[9px] text-gray-400 opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap">
                    {data.hour}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Peak & Low Energy Times */}
          <div className="grid grid-cols-2 gap-4">
            <div className="bg-emerald-50 rounded-xl p-3 border border-emerald-100">
              <div className="flex items-center gap-2 mb-2">
                <Sun size={14} className="text-emerald-600" />
                <span className="text-xs font-semibold text-emerald-900">Peak Energy</span>
              </div>
              <div className="space-y-1">
                {peakHours.length > 0 ? (
                  peakHours.map((h) => (
                    <div key={h.hour} className="text-xs text-emerald-700 font-medium">
                      {formatHour(h.hour)} ({h.energy}%)
                    </div>
                  ))
                ) : (
                  <div className="text-xs text-emerald-600">Not enough data</div>
                )}
              </div>
            </div>

            <div className="bg-orange-50 rounded-xl p-3 border border-orange-100">
              <div className="flex items-center gap-2 mb-2">
                <Moon size={14} className="text-orange-600" />
                <span className="text-xs font-semibold text-orange-900">Low Energy</span>
              </div>
              <div className="space-y-1">
                {lowHours.length > 0 ? (
                  lowHours.map((h) => (
                    <div key={h.hour} className="text-xs text-orange-700 font-medium">
                      {formatHour(h.hour)} ({h.energy}%)
                    </div>
                  ))
                ) : (
                  <div className="text-xs text-orange-600">Not enough data</div>
                )}
              </div>
            </div>
          </div>

          {/* AI Insights */}
          {circadianPatterns.length > 0 && (
            <div className="bg-blue-50 rounded-xl p-4 border border-blue-100">
              <div className="flex items-center gap-2 mb-2">
                <Brain size={14} className="text-blue-600" />
                <span className="text-xs font-semibold text-blue-900">AI Insights</span>
              </div>
              <div className="space-y-2">
                {circadianPatterns.slice(0, 2).map((pattern) => (
                  <div key={pattern.id} className="text-xs text-blue-700">
                    {pattern.insights || `${pattern.pattern_type} detected: ${formatHour(pattern.hour_start)}-${formatHour(pattern.hour_end)}`}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Quick Energy Log */}
          <div className="pt-4 border-t border-gray-100">
            <div className="text-xs font-semibold text-gray-700 mb-2">How's your energy right now?</div>
            <div className="flex gap-2">
              {[1, 2, 3, 4, 5].map((level) => (
                <button
                  key={level}
                  onClick={() => logActivity('energy_check', level, stats.momentumScore)}
                  className={`flex-1 py-2 rounded-lg text-xs font-medium transition-all ${level === 5
                    ? 'bg-emerald-100 hover:bg-emerald-200 text-emerald-700'
                    : level === 4
                      ? 'bg-blue-100 hover:bg-blue-200 text-blue-700'
                      : level === 3
                        ? 'bg-yellow-100 hover:bg-yellow-200 text-yellow-700'
                        : level === 2
                          ? 'bg-orange-100 hover:bg-orange-200 text-orange-700'
                          : 'bg-red-100 hover:bg-red-200 text-red-700'
                    }`}
                >
                  {level === 5 ? '🔥' : level === 4 ? '⚡' : level === 3 ? '😐' : level === 2 ? '😴' : '💤'}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default EnergyAgent;
