
import React, { useState, useEffect } from 'react';
import { n8nService, ProjectSubmission, GeneratedTask } from '../services/n8nService';
import { Clock, CheckCircle2, Calendar, Trash2, RefreshCw, AlertCircle } from 'lucide-react';

interface ProjectTasksViewProps {
    userId: string;
}

const ProjectTasksView: React.FC<ProjectTasksViewProps> = ({ userId }) => {
    const [projects, setProjects] = useState<ProjectSubmission[]>([]);
    const [selectedProject, setSelectedProject] = useState<string | null>(null);
    const [tasks, setTasks] = useState<GeneratedTask[]>([]);
    const [isLoading, setIsLoading] = useState(false);

    useEffect(() => {
        loadProjects();
    }, [userId]);

    useEffect(() => {
        if (selectedProject) {
            loadTasks(selectedProject);
        }
    }, [selectedProject]);

    const loadProjects = async () => {
        setIsLoading(true);
        try {
            const data = await n8nService.getUserProjects(userId);
            setProjects(data);
            if (data.length > 0 && !selectedProject) {
                setSelectedProject(data[0].id);
            }
        } catch (error) {
            console.error('Error loading projects:', error);
        } finally {
            setIsLoading(false);
        }
    };

    const loadTasks = async (projectId: string) => {
        try {
            const data = await n8nService.getProjectTasks(projectId);
            setTasks(data);
        } catch (error) {
            console.error('Error loading tasks:', error);
        }
    };

    const [isDeleting, setIsDeleting] = useState<string | null>(null);

    const handleDeleteProject = async (projectId: string) => {
        const project = projects.find(p => p.id === projectId);
        const taskCount = project ? await n8nService.getProjectTasks(projectId).then(t => t.length) : 0;

        if (!confirm(`Are you sure you want to delete "${project?.title}"?\n\nThis will:\n✓ Delete ${taskCount} tasks from the database\n✓ Remove ${taskCount} events from Google Calendar\n✓ This action cannot be undone\n\nEstimated time: ${Math.ceil(taskCount * 0.5)} seconds`)) {
            return;
        }

        setIsDeleting(projectId);
        try {
            await n8nService.deleteProject(projectId, userId);
            await loadProjects();
            if (selectedProject === projectId) {
                setSelectedProject(null);
                setTasks([]);
            }
        } catch (error) {
            console.error('Error deleting project:', error);
            alert('Failed to delete project. Please try again.');
        } finally {
            setIsDeleting(null);
        }
    };

    const handleTaskStatusChange = async (taskId: string, status: 'pending' | 'scheduled' | 'completed') => {
        try {
            await n8nService.updateTaskStatus(taskId, status);
            await loadTasks(selectedProject!);
        } catch (error) {
            console.error('Error updating task status:', error);
        }
    };

    const getStatusColor = (status: string) => {
        switch (status) {
            case 'completed':
                return 'bg-emerald-50 text-emerald-700 border-emerald-200';
            case 'processing':
                return 'bg-blue-50 text-blue-700 border-blue-200';
            case 'failed':
                return 'bg-red-50 text-red-700 border-red-200';
            default:
                return 'bg-gray-50 text-gray-700 border-gray-200';
        }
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

    if (projects.length === 0 && !isLoading) {
        return (
            <div className="bg-white rounded-2xl p-12 shadow-sm border border-gray-100 text-center">
                <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                    <Calendar size={28} className="text-gray-400" />
                </div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">No Projects Yet</h3>
                <p className="text-sm text-gray-500">
                    Submit a project above to generate AI-powered tasks and schedules
                </p>
            </div>
        );
    }

    return (
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
            <div className="flex items-center justify-between mb-6">
                <h3 className="font-bold text-gray-900">Your Projects</h3>
                <button
                    onClick={loadProjects}
                    className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                    title="Refresh"
                >
                    <RefreshCw size={16} className="text-gray-500" />
                </button>
            </div>

            {/* Projects List */}
            <div className="space-y-3 mb-6">
                {projects.map((project) => (
                    <div
                        key={project.id}
                        className={`p-4 rounded-xl border-2 cursor-pointer transition-all ${selectedProject === project.id
                            ? 'border-purple-500 bg-purple-50'
                            : 'border-gray-100 hover:border-gray-200'
                            }`}
                        onClick={() => setSelectedProject(project.id)}
                    >
                        <div className="flex items-start justify-between">
                            <div className="flex-1">
                                <h4 className="font-semibold text-gray-900">{project.title}</h4>
                                <p className="text-xs text-gray-500 mt-1 line-clamp-2">
                                    {project.description}
                                </p>
                                <div className="flex items-center gap-2 mt-2">
                                    <span
                                        className={`text-xs px-2 py-1 rounded-full border font-medium ${getStatusColor(
                                            project.status
                                        )}`}
                                    >
                                        {project.status}
                                    </span>
                                    <span className="text-xs text-gray-400">
                                        {new Date(project.created_at).toLocaleDateString()}
                                    </span>
                                </div>
                            </div>
                            <button
                                onClick={(e) => {
                                    e.stopPropagation();
                                    handleDeleteProject(project.id);
                                }}
                                disabled={isDeleting === project.id}
                                className="p-2 hover:bg-red-50 rounded-lg transition-colors text-gray-400 hover:text-red-500 disabled:opacity-50 disabled:cursor-not-allowed"
                                title={isDeleting === project.id ? "Deleting..." : "Delete Project"}
                            >
                                {isDeleting === project.id ? (
                                    <RefreshCw size={16} className="animate-spin text-red-500" />
                                ) : (
                                    <Trash2 size={16} />
                                )}
                            </button>
                        </div>
                    </div>
                ))}
            </div>

            {/* Tasks List */}
            {selectedProject && (
                <div className="border-t border-gray-100 pt-6">
                    <h4 className="font-semibold text-gray-900 mb-4">Generated Tasks</h4>

                    {tasks.length === 0 ? (
                        <div className="text-center py-8">
                            <AlertCircle size={32} className="text-gray-300 mx-auto mb-2" />
                            <p className="text-sm text-gray-500">
                                {projects.find(p => p.id === selectedProject)?.status === 'processing'
                                    ? 'AI is generating tasks... Please wait.'
                                    : 'No tasks generated yet'}
                            </p>
                        </div>
                    ) : (
                        <div className="space-y-3">
                            {tasks.map((task) => (
                                <div
                                    key={task.id}
                                    className="p-4 rounded-xl border border-gray-100 hover:shadow-md transition-all"
                                >
                                    <div className="flex items-start justify-between mb-2">
                                        <div className="flex-1">
                                            <div className="flex items-center gap-2 mb-1">
                                                <h5 className="font-semibold text-gray-900">{task.title}</h5>
                                                <span
                                                    className={`text-xs px-2 py-0.5 rounded-full font-medium ${getPriorityColor(
                                                        task.priority
                                                    )}`}
                                                >
                                                    {task.priority}
                                                </span>
                                            </div>
                                            <p className="text-sm text-gray-600">{task.description}</p>
                                        </div>
                                    </div>

                                    <div className="flex items-center justify-between mt-3 pt-3 border-t border-gray-50">
                                        <div className="flex items-center gap-4 text-xs text-gray-500">
                                            <span className="flex items-center gap-1">
                                                <Clock size={14} />
                                                {task.estimated_duration} min
                                            </span>
                                            {task.scheduled_date && (
                                                <span className="flex items-center gap-1">
                                                    <Calendar size={14} />
                                                    {new Date(task.scheduled_date).toLocaleDateString()}
                                                </span>
                                            )}
                                        </div>

                                        <select
                                            value={task.status}
                                            onChange={(e) =>
                                                handleTaskStatusChange(
                                                    task.id,
                                                    e.target.value as 'pending' | 'scheduled' | 'completed'
                                                )
                                            }
                                            className="text-xs px-2 py-1 border border-gray-200 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none"
                                        >
                                            <option value="pending">Pending</option>
                                            <option value="scheduled">Scheduled</option>
                                            <option value="completed">Completed</option>
                                        </select>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            )}
        </div>
    );
};

export default ProjectTasksView;
