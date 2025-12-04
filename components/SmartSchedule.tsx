import React, { useEffect, useState } from 'react';
import { Calendar, Clock, MoreHorizontal, RefreshCw, ExternalLink } from 'lucide-react';
import { supabase } from '../services/supabaseClient';

interface ScheduledTask {
    id: string;
    title: string;
    description: string;
    estimated_duration: number;
    scheduled_start: string;
    scheduled_end: string;
    priority: 'low' | 'medium' | 'high';
    project_submissions?: {
        title: string;
    };
}

const SmartSchedule: React.FC = () => {
    const [tasks, setTasks] = useState<ScheduledTask[]>([]);
    const [isLoading, setIsLoading] = useState(false);

    const fetchTodaysTasks = async () => {
        setIsLoading(true);
        try {
            const { data: { session } } = await supabase.auth.getSession();
            if (!session) return;

            // Get today's date boundaries
            const now = new Date();
            const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate());
            const todayEnd = new Date(todayStart);
            todayEnd.setDate(todayEnd.getDate() + 1);

            // Fetch today's tasks from database
            const { data, error } = await supabase
                .from('generated_tasks')
                .select(`
                    *,
                    project_submissions!inner(user_id, title)
                `)
                .eq('project_submissions.user_id', session.user.id)
                .in('status', ['pending', 'scheduled'])
                .not('scheduled_start', 'is', null)
                .gte('scheduled_start', todayStart.toISOString())
                .lt('scheduled_start', todayEnd.toISOString())
                .order('scheduled_start', { ascending: true });

            if (error) {
                console.error('Error fetching tasks:', error);
                return;
            }

            setTasks(data || []);
        } catch (error) {
            console.error('Error fetching schedule:', error);
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        fetchTodaysTasks();
        // Refresh every 60 seconds
        const interval = setInterval(fetchTodaysTasks, 60000);
        return () => clearInterval(interval);
    }, []);

    const formatTime = (isoString: string) => {
        return new Date(isoString).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    };

    const getTaskStatus = (task: ScheduledTask) => {
        const now = new Date();
        const start = new Date(task.scheduled_start);
        const end = new Date(task.scheduled_end);

        if (now > end) return 'completed';
        if (now >= start && now <= end) return 'current';
        return 'upcoming';
    };

    const getPriorityColor = (priority: string) => {
        switch (priority) {
            case 'high':
                return 'bg-red-100 text-red-700';
            case 'medium':
                return 'bg-yellow-100 text-yellow-700';
            case 'low':
                return 'bg-green-100 text-green-700';
            default:
                return 'bg-gray-100 text-gray-700';
        }
    };

    return (
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 h-full flex flex-col">
            <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-2">
                    <div className="p-2 bg-purple-50 text-purple-600 rounded-lg">
                        <Calendar size={20} />
                    </div>
                    <h3 className="font-bold text-gray-900">Today's Smart Schedule </h3>
                </div>
                <div className="flex gap-2">
                    <button
                        onClick={fetchTodaysTasks}
                        disabled={isLoading}
                        className={`p-2 text-gray-400 hover:text-purple-600 hover:bg-purple-50 rounded-lg transition-all ${isLoading ? 'animate-spin' : ''}`}
                    >
                        <RefreshCw size={16} />
                    </button>
                    <button className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-50 rounded-lg transition-all">
                        <MoreHorizontal size={16} />
                    </button>
                </div>
            </div>

            <div className="flex-1 overflow-y-auto space-y-4 pr-2 custom-scrollbar">
                {tasks.length === 0 ? (
                    <div className="text-center py-8 text-gray-500">
                        <p>No tasks scheduled for today.</p>
                        <p className="text-xs mt-2">Create a project in AI Projects to generate tasks!</p>
                    </div>
                ) : (
                    tasks.map((task) => {
                        const status = getTaskStatus(task);
                        return (
                            <div
                                key={task.id}
                                className={`relative pl-4 border-l-2 transition-all ${status === 'current' ? 'border-purple-500' :
                                    status === 'completed' ? 'border-gray-200 opacity-60' : 'border-gray-200'
                                    }`}
                            >
                                <div className={`absolute -left-[5px] top-0 w-2.5 h-2.5 rounded-full border-2 border-white ${status === 'current' ? 'bg-purple-500' : 'bg-gray-300'
                                    }`} />

                                <div className="flex justify-between items-start mb-1">
                                    <span className={`text-xs font-semibold ${status === 'current' ? 'text-purple-600' : 'text-gray-500'
                                        }`}>
                                        {formatTime(task.scheduled_start)} - {formatTime(task.scheduled_end)}
                                    </span>
                                    {status === 'current' && (
                                        <span className="text-[10px] font-bold bg-purple-100 text-purple-700 px-2 py-0.5 rounded-full uppercase tracking-wide">
                                            Now
                                        </span>
                                    )}
                                </div>

                                <div className="flex items-center gap-2 mb-1">
                                    <h4 className={`font-medium text-sm ${status === 'completed' ? 'text-gray-500 line-through' : 'text-gray-900'
                                        }`}>
                                        {task.title}
                                    </h4>
                                    <span className={`text-[10px] px-1.5 py-0.5 rounded-full font-medium ${getPriorityColor(task.priority)}`}>
                                        {task.priority}
                                    </span>
                                </div>

                                {task.description && (
                                    <p className="text-xs text-gray-500 line-clamp-1">{task.description}</p>
                                )}

                                {task.project_submissions && (
                                    <p className="text-[10px] text-gray-400 mt-1">
                                        Project: {task.project_submissions.title}
                                    </p>
                                )}
                            </div>
                        );
                    })
                )}
            </div>
        </div>
    );
};

export default SmartSchedule;
