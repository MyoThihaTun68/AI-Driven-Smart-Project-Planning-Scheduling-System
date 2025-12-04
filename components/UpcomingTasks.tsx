import React from 'react';
import { Clock, Calendar, CheckCircle2, Circle, Sparkles } from 'lucide-react';

interface UpcomingTask {
    id: string;
    title: string;
    description: string;
    estimated_duration: number;
    priority: 'low' | 'medium' | 'high';
    scheduled_start: string;
    scheduled_end: string;
    status: string;
    project_submissions?: {
        title: string;
    };
}

interface UpcomingTasksProps {
    tasks: UpcomingTask[];
    isLoading?: boolean;
}

const UpcomingTasks: React.FC<UpcomingTasksProps> = ({ tasks, isLoading }) => {
    const getPriorityColor = (priority: string) => {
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

    const formatTime = (dateString: string) => {
        const date = new Date(dateString);
        return date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
    };

    const formatDate = (dateString: string) => {
        const date = new Date(dateString);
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

    if (isLoading) {
        return (
            <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 h-full">
                <div className="flex items-center justify-between mb-6">
                    <div className="flex items-center gap-2.5">
                        <div className="p-2 bg-purple-50 text-purple-600 rounded-lg">
                            <Sparkles size={20} />
                        </div>
                        <h3 className="font-bold text-gray-900">Upcoming Tasks</h3>
                    </div>
                </div>
                <div className="space-y-3">
                    {[1, 2, 3].map(i => (
                        <div key={i} className="animate-pulse">
                            <div className="h-20 bg-gray-100 rounded-xl"></div>
                        </div>
                    ))}
                </div>
            </div>
        );
    }

    if (tasks.length === 0) {
        return (
            <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 h-full">
                <div className="flex items-center justify-between mb-6">
                    <div className="flex items-center gap-2.5">
                        <div className="p-2 bg-purple-50 text-purple-600 rounded-lg">
                            <Sparkles size={20} />
                        </div>
                        <h3 className="font-bold text-gray-900">Upcoming Tasks</h3>
                    </div>
                </div>
                <div className="flex flex-col items-center justify-center py-12 text-center">
                    <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mb-4">
                        <Calendar size={28} className="text-gray-400" />
                    </div>
                    <h4 className="text-sm font-semibold text-gray-900 mb-2">No Upcoming Tasks</h4>
                    <p className="text-xs text-gray-500 max-w-xs">
                        Submit a project in the AI Project Planner to generate tasks automatically.
                    </p>
                </div>
            </div>
        );
    }

    // Sort all tasks by scheduled time (earliest first)
    const sortedTasks = [...tasks].sort((a, b) => {
        return new Date(a.scheduled_start).getTime() - new Date(b.scheduled_start).getTime();
    });

    return (
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 h-full flex flex-col">
            <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-2.5">
                    <div className="p-2 bg-purple-50 text-purple-600 rounded-lg">
                        <Sparkles size={20} />
                    </div>
                    <h3 className="font-bold text-gray-900">All Upcoming Tasks</h3>
                </div>
                <span className="text-xs font-medium px-2 py-1 bg-purple-50 text-purple-600 rounded-md">
                    {sortedTasks.length} tasks
                </span>
            </div>

            <div className="space-y-3 flex-1 overflow-y-auto max-h-96">
                {sortedTasks.map((task, index) => {
                    const taskDate = new Date(task.scheduled_start);
                    const now = new Date();
                    const isToday = taskDate.toDateString() === now.toDateString();

                    return (
                        <div
                            key={task.id}
                            className={`p-4 rounded-xl border transition-all hover:shadow-md ${index === 0
                                ? 'border-purple-200 bg-purple-50/50'
                                : 'border-gray-100 hover:border-gray-200'
                                }`}
                        >
                            <div className="flex items-start justify-between mb-2">
                                <div className="flex-1">
                                    <div className="flex items-center gap-2 mb-1">
                                        {index === 0 ? (
                                            <Circle size={16} className="text-purple-600 fill-purple-600" />
                                        ) : (
                                            <Circle size={16} className="text-gray-300" />
                                        )}
                                        <h4 className="font-semibold text-gray-900 text-sm line-clamp-1">
                                            {task.title}
                                        </h4>
                                    </div>
                                    <p className="text-xs text-gray-600 line-clamp-2 ml-6">
                                        {task.description}
                                    </p>
                                </div>
                                <span
                                    className={`text-xs px-2 py-0.5 rounded-full font-medium border ml-2 ${getPriorityColor(
                                        task.priority
                                    )}`}
                                >
                                    {task.priority}
                                </span>
                            </div>

                            <div className="flex items-center justify-between mt-3 pt-3 border-t border-gray-50 ml-6">
                                <div className="flex items-center gap-3 text-xs text-gray-500">
                                    <span className="flex items-center gap-1">
                                        <Clock size={12} />
                                        {task.estimated_duration} min
                                    </span>
                                    <span className="flex items-center gap-1">
                                        <Calendar size={12} />
                                        {formatDate(task.scheduled_start)} at {formatTime(task.scheduled_start)}
                                    </span>
                                </div>
                            </div>

                            {task.project_submissions && (
                                <div className="mt-2 ml-6">
                                    <span className="text-xs text-gray-400">
                                        Project: {task.project_submissions.title}
                                    </span>
                                </div>
                            )}
                        </div>
                    );
                })}
            </div>
        </div>
    );
};

export default UpcomingTasks;
