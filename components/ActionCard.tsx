import React from 'react';
import { Check, XCircle, Sparkles, Coffee, Calendar, Clock, Flag } from 'lucide-react';
import { ActionItem } from '../types';

interface ActionCardProps {
  action: ActionItem;
  onComplete: () => void;
  onSkip: () => void;
}

const ActionCard: React.FC<ActionCardProps> = ({ action, onComplete, onSkip }) => {
  // Detect if it's a "Rest" action
  const isRestMode = action.title.includes("Break") || action.title.includes("Relax");

  const formatTime = (isoString?: string) => {
    if (!isoString) return null;
    return new Date(isoString).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  const formatDate = (isoString?: string) => {
    if (!isoString) return null;
    const date = new Date(isoString);
    const today = new Date();
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    if (date.toDateString() === today.toDateString()) {
      return 'Today';
    } else if (date.toDateString() === tomorrow.toDateString()) {
      return 'Tomorrow';
    } else {
      return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    }
  };

  const getPriorityColor = (priority?: string) => {
    switch (priority) {
      case 'high':
        return 'bg-red-100 text-red-700 border-red-200';
      case 'medium':
        return 'bg-yellow-100 text-yellow-700 border-yellow-200';
      case 'low':
        return 'bg-green-100 text-green-700 border-green-200';
      default:
        return 'bg-gray-100 text-gray-700 border-gray-200';
    }
  };

  return (
    <div className={`relative bg-white rounded-2xl p-6 shadow-sm border overflow-hidden transition-all duration-300 ${isRestMode ? 'border-sky-200 shadow-sky-100' : 'border-gray-100'}`}>
      {/* Decorative gradient header */}
      <div className={`absolute top-0 left-0 w-full h-1.5 bg-gradient-to-r ${isRestMode
        ? 'from-sky-400 to-blue-500'
        : action.isMicroStep
          ? 'from-emerald-400 to-teal-500'
          : 'from-primary-500 via-purple-500 to-pink-500'
        }`} />

      {/* Header with badge and duration */}
      <div className="flex justify-between items-start mb-4">
        <div className={`flex items-center gap-2 text-xs font-semibold tracking-wide uppercase ${isRestMode
          ? 'text-sky-600'
          : action.isMicroStep
            ? 'text-emerald-600'
            : 'text-primary-600'
          }`}>
          {isRestMode ? <Coffee size={14} /> : <Sparkles size={14} />}
          {isRestMode ? 'Rest & Recharge' : action.isMicroStep ? 'Micro-Commitment' : 'Your Next Best Action'}
        </div>
        {action.suggestedDuration && (
          <div className="text-gray-400 text-xs font-medium border border-gray-100 bg-gray-50 px-2 py-1 rounded-md">
            ~{action.suggestedDuration} min
          </div>
        )}
      </div>

      {/* Title */}
      <h1 className="text-2xl font-bold text-gray-900 leading-tight mb-3">
        {action.title}
      </h1>

      {/* Description */}
      <p className="text-gray-600 text-sm leading-relaxed mb-4 line-clamp-2">
        {action.reasoning}
      </p>

      {/* Metadata Row */}
      <div className="flex flex-wrap items-center gap-3 mb-4 pb-4 border-b border-gray-100">
        {/* Date & Time */}
        {action.scheduled_start && (
          <>
            <div className="flex items-center gap-1.5 text-xs text-gray-600">
              <Calendar size={14} className="text-gray-400" />
              <span className="font-medium">{formatDate(action.scheduled_start)}</span>
            </div>
            <div className="flex items-center gap-1.5 text-xs text-gray-600">
              <Clock size={14} className="text-gray-400" />
              <span className="font-medium">
                {formatTime(action.scheduled_start)} - {formatTime(action.scheduled_end)}
              </span>
            </div>
          </>
        )}

        {/* Priority */}
        {action.priority && (
          <div className="flex items-center gap-1.5">
            <Flag size={14} className="text-gray-400" />
            <span className={`text-xs px-2 py-0.5 rounded-full font-medium border ${getPriorityColor(action.priority)}`}>
              {action.priority}
            </span>
          </div>
        )}

        {/* Project */}
        {action.project_submissions && (
          <div className="text-xs text-gray-500">
            <span className="text-gray-400">Project:</span> <span className="font-medium text-gray-700">{action.project_submissions.title}</span>
          </div>
        )}
      </div>

      {/* Action Buttons */}
      <div className="flex flex-col sm:flex-row flex-wrap gap-3 items-center">
        <button
          onClick={onComplete}
          className={`w-full sm:flex-1 ${isRestMode
            ? 'bg-sky-500 hover:bg-sky-600 shadow-sky-500/20'
            : action.isMicroStep
              ? 'bg-emerald-600 hover:bg-emerald-700 shadow-emerald-500/20'
              : 'bg-primary-600 hover:bg-primary-700 shadow-primary-500/20'
            } text-white px-6 py-3 rounded-xl font-medium shadow-lg transition-all flex items-center justify-center gap-2`}
        >
          <Check size={18} />
          {isRestMode ? 'I am Recharged' : action.isMicroStep ? 'Done (Easy!)' : 'Done'}
        </button>

        {!isRestMode && (
          <button
            onClick={onSkip}
            className="w-full sm:flex-none sm:w-auto p-3 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-xl transition-all"
            title="Skip"
          >
            <XCircle size={22} />
          </button>
        )}
      </div>
    </div>
  );
};

export default ActionCard;