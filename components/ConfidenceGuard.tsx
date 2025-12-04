
import React from 'react';
import { Shield, TrendingUp, TrendingDown } from 'lucide-react';
import { AppStats } from '../types';

interface ConfidenceGuardProps {
  stats: AppStats;
}

const ConfidenceGuard: React.FC<ConfidenceGuardProps> = ({ stats }) => {
  const isHighMomentum = stats.momentumScore > 70;
  const isLowMomentum = stats.momentumScore < 40;

  return (
    <div className={`relative overflow-hidden rounded-2xl p-6 border transition-all duration-500 ${
        isLowMomentum 
        ? 'bg-amber-50 border-amber-100' 
        : isHighMomentum 
            ? 'bg-gradient-to-br from-blue-50 to-indigo-50 border-blue-100' 
            : 'bg-white border-gray-100'
    }`}>
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
            <div className={`p-2 rounded-lg ${isLowMomentum ? 'bg-amber-100 text-amber-600' : 'bg-blue-100 text-blue-600'}`}>
                <Shield size={20} />
            </div>
            <h3 className={`font-bold ${isLowMomentum ? 'text-amber-900' : 'text-gray-900'}`}>Confidence Guard</h3>
        </div>
        <span className={`text-2xl font-bold ${isLowMomentum ? 'text-amber-600' : 'text-blue-600'}`}>
            {stats.momentumScore}
        </span>
      </div>

      <div className="relative h-2 bg-gray-200 rounded-full overflow-hidden mb-4">
        <div 
            className={`absolute top-0 left-0 h-full transition-all duration-700 rounded-full ${
                isLowMomentum ? 'bg-amber-500' : 'bg-blue-500'
            }`}
            style={{ width: `${stats.momentumScore}%` }}
        />
      </div>

      <div className="flex items-start gap-3">
        {isLowMomentum ? (
            <>
                <TrendingDown className="text-amber-500 mt-1 shrink-0" size={16} />
                <p className="text-sm text-amber-800">
                    Momentum is slipping. <strong>Guard Mode Active:</strong> We'll suggest smaller, easier tasks to rebuild your streak.
                </p>
            </>
        ) : (
            <>
                <TrendingUp className="text-blue-500 mt-1 shrink-0" size={16} />
                <p className="text-sm text-gray-600">
                    You're in the flow! Your momentum protects you from distractions. Keep crushing it.
                </p>
            </>
        )}
      </div>
    </div>
  );
};

export default ConfidenceGuard;
