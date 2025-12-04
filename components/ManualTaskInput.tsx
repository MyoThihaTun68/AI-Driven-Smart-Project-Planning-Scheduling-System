import React, { useState } from 'react';
import { Plus, Clock } from 'lucide-react';

interface ManualTaskInputProps {
    onAddTask: (task: { title: string; duration: number }) => void;
    isLoading: boolean;
}

const ManualTaskInput: React.FC<ManualTaskInputProps> = ({ onAddTask, isLoading }) => {
    const [taskTitle, setTaskTitle] = useState('');
    const [duration, setDuration] = useState<number>(30);

    const handleSubmit = (e?: React.FormEvent) => {
        e?.preventDefault();
        if (!taskTitle.trim()) return;

        onAddTask({
            title: taskTitle,
            duration: duration
        });
        setTaskTitle('');
        setDuration(30);
    };

    return (
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 flex flex-col h-full">
            <div className="flex items-center gap-2 mb-4">
                <div className="p-2 bg-indigo-50 text-indigo-600 rounded-lg">
                    <Plus size={20} />
                </div>
                <h3 className="font-bold text-gray-900">Add Custom Task</h3>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4 flex-1">
                {/* Task Title Input */}
                <div className="space-y-2">
                    <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider">
                        Task Title
                    </label>
                    <input
                        type="text"
                        value={taskTitle}
                        onChange={(e) => setTaskTitle(e.target.value)}
                        placeholder="e.g., Review quarterly report..."
                        className="w-full px-4 py-3 bg-gray-50 border border-gray-100 rounded-xl text-sm focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none transition-all"
                        autoFocus
                    />
                </div>

                {/* Duration Selection */}
                <div className="space-y-2">
                    <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider flex items-center gap-1">
                        <Clock size={12} /> Duration (minutes)
                    </label>
                    <div className="flex gap-2 overflow-x-auto pb-2 no-scrollbar">
                        {[15, 30, 45, 60, 90].map((mins) => (
                            <button
                                key={mins}
                                type="button"
                                onClick={() => setDuration(mins)}
                                className={`px-3 py-2 rounded-lg text-xs font-medium transition-all whitespace-nowrap ${duration === mins
                                        ? 'bg-indigo-600 text-white shadow-md shadow-indigo-200'
                                        : 'bg-gray-50 text-gray-600 hover:bg-gray-100'
                                    }`}
                            >
                                {mins}m
                            </button>
                        ))}
                    </div>
                </div>

                <button
                    type="submit"
                    disabled={isLoading || !taskTitle.trim()}
                    className="mt-auto w-full py-3 bg-gray-900 hover:bg-black text-white rounded-xl font-semibold shadow-lg transition-all disabled:opacity-70 flex items-center justify-center gap-2"
                >
                    {isLoading ? 'Adding...' : 'Add Task'}
                    {!isLoading && <Plus size={16} />}
                </button>
            </form>
        </div>
    );
};

export default ManualTaskInput;
