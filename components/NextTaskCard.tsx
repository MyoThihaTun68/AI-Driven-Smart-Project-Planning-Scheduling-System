import React from 'react';
import { Lock, Calendar, Clock, Flag } from 'lucide-react';
import { ActionItem } from '../types';

interface NextTaskCardProps {
    task: ActionItem | null;
}

const NextTaskCard: React.FC<NextTaskCardProps> = ({ task }) => {
    if (!task) {
        return null;
    }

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
                return 'bg-gray-200 text-gray-600 border-gray-300';
            case 'medium':
                return 'bg-gray-200 text-gray-600 border-gray-300';
            case 'low':
                return 'bg-gray-200 text-gray-600 border-gray-300';
            default:
                return 'bg-gray-200 text-gray-600 border-gray-300';
        }
    };

    return (
        <div className="relative bg-gray-50 rounded-2xl p-6 shadow-sm border border-gray-200 overflow-hidden opacity-75">
            {/* Locked indicator */}
            <div className="absolute top-0 left-0 w-full h-1.5 bg-gradient-to-r from-gray-300 to-gray-400" />

            {/* Header with lock icon */}
            <div className="flex justify-between items-start mb-4">
                <div className="flex items-center gap-2 text-xs font-semibold tracking-wide uppercase text-gray-500">
                    <Lock size={14} />
                    Next Up
                </div>
                {task.suggestedDuration && (
                    <div className="text-gray-400 text-xs font-medium border border-gray-200 bg-gray-100 px-2 py-1 rounded-md">
                        ~{task.suggestedDuration} min
                    </div>
                )}
            </div>

            {/* Title */}
            <h2 className="text-xl font-bold text-gray-700 leading-tight mb-3">
                {task.title}
            </h2>

            {/* Description */}
            <p className="text-gray-500 text-sm leading-relaxed mb-4 line-clamp-2">
                {task.reasoning}
            </p>

            {/* Metadata Row */}
            <div className="flex flex-wrap items-center gap-3 pb-4 border-b border-gray-200">
                {/* Date & Time */}
                {task.scheduled_start && (
                    <>
                        <div className="flex items-center gap-1.5 text-xs text-gray-500">
                            <Calendar size={14} className="text-gray-400" />
                            <span className="font-medium">{formatDate(task.scheduled_start)}</span>
                        </div>
                        <div className="flex items-center gap-1.5 text-xs text-gray-500">
                            <Clock size={14} className="text-gray-400" />
                            <span className="font-medium">
                                {formatTime(task.scheduled_start)} - {formatTime(task.scheduled_end)}
                            </span>
                        </div>
                    </>
                )}

                {/* Priority */}
                {task.priority && (
                    <div className="flex items-center gap-1.5">
                        <Flag size={14} className="text-gray-400" />
                        <span className={`text-xs px-2 py-0.5 rounded-full font-medium border ${getPriorityColor(task.priority)}`}>
                            {task.priority}
                        </span>
                    </div>
                )}

                {/* Project */}
                {task.project_submissions && (
                    <div className="text-xs text-gray-500">
                        <span className="text-gray-400">Project:</span> <span className="font-medium text-gray-600">{task.project_submissions.title}</span>
                    </div>
                )}
            </div>

            {/* Locked message */}
            <div className="mt-4 flex items-center justify-center gap-2 text-xs text-gray-400">
                <Lock size={12} />
                <span>Complete current task to unlock</span>
            </div>
        </div>
    );
};

export default NextTaskCard;
