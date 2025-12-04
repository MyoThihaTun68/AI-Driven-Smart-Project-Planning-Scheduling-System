
import { supabase } from './supabaseClient';

export interface ProjectSubmission {
    id: string;
    user_id: string;
    title: string;
    description: string;
    file_url?: string;
    status: 'pending' | 'processing' | 'completed' | 'failed';
    created_at: string;
    processed_at?: string;
}

export interface GeneratedTask {
    id: string;
    project_id: string;
    title: string;
    description: string;
    estimated_duration: number; // in minutes
    priority: 'low' | 'medium' | 'high';
    dependencies?: string[];
    scheduled_date?: string;
    calendar_event_id?: string;
    status: 'pending' | 'scheduled' | 'completed';
    created_at: string;
}

const N8N_WEBHOOK_URL = (import.meta as any).env.VITE_N8N_WEBHOOK_URL;

export const n8nService = {
    // Submit project to n8n for processing
    async submitProject(
        userId: string,
        title: string,
        startDate: string,
        endDate: string,
        fileData?: { name: string; content: string; type: string },
        description: string = "No description provided"
    ): Promise<ProjectSubmission> {
        try {
            // Create project submission in Supabase
            const { data: project, error: projectError } = await supabase
                .from('project_submissions')
                .insert({
                    user_id: userId,
                    title,
                    description,
                    status: 'pending',
                })
                .select()
                .single();

            if (projectError) throw projectError;

            // Get user email
            const { data: { user } } = await supabase.auth.getUser();

            // Send to n8n webhook
            const response = await fetch(N8N_WEBHOOK_URL, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    project_id: project.id,
                    user_id: userId,
                    user_email: user?.email || '',
                    title,
                    description,
                    start_date: startDate,
                    end_date: endDate,
                    file: fileData,
                    timestamp: new Date().toISOString(),
                }),
            });

            if (!response.ok) {
                throw new Error('Failed to send to n8n webhook');
            }

            // Update status to processing
            await supabase
                .from('project_submissions')
                .update({ status: 'processing' })
                .eq('id', project.id);

            return project;
        } catch (error) {
            console.error('Error submitting project:', error);
            throw error;
        }
    },

    // Get project submission status
    async getProjectStatus(projectId: string): Promise<ProjectSubmission | null> {
        const { data, error } = await supabase
            .from('project_submissions')
            .select('*')
            .eq('id', projectId)
            .single();

        if (error) {
            console.error('Error fetching project status:', error);
            return null;
        }

        return data;
    },

    // Get generated tasks for a project
    async getProjectTasks(projectId: string): Promise<GeneratedTask[]> {
        const { data, error } = await supabase
            .from('generated_tasks')
            .select('*')
            .eq('project_id', projectId)
            .order('priority', { ascending: false })
            .order('created_at', { ascending: true });

        if (error) {
            console.error('Error fetching project tasks:', error);
            return [];
        }

        return data || [];
    },

    // Get all user projects
    async getUserProjects(userId: string): Promise<ProjectSubmission[]> {
        const { data, error } = await supabase
            .from('project_submissions')
            .select('*')
            .eq('user_id', userId)
            .order('created_at', { ascending: false });

        if (error) {
            console.error('Error fetching user projects:', error);
            return [];
        }

        return data || [];
    },

    // Update task status
    async updateTaskStatus(
        taskId: string,
        status: 'pending' | 'scheduled' | 'completed'
    ): Promise<void> {
        const { error } = await supabase
            .from('generated_tasks')
            .update({ status })
            .eq('id', taskId);

        if (error) {
            console.error('Error updating task status:', error);
            throw error;
        }
    },

    // Delete project and its tasks (including Google Calendar events)
    async deleteProject(projectId: string, userId: string): Promise<void> {
        try {
            // 1. Get all tasks to find calendar event IDs
            const { data: tasks } = await supabase
                .from('generated_tasks')
                .select('calendar_event_id, title')
                .eq('project_id', projectId)
                .not('calendar_event_id', 'is', null);

            console.log(`[Delete Project] Found ${tasks?.length || 0} tasks with calendar IDs to delete.`);

            // 2. Get Google Token
            const { data: tokenData } = await supabase
                .from('user_google_tokens')
                .select('access_token')
                .eq('user_id', userId)
                .single();

            if (!tokenData?.access_token) {
                console.warn('[Delete Project] No Google Calendar token found for user. Skipping calendar deletion.');
            }

            // 3. Delete from Google Calendar if we have token and tasks
            if (tokenData?.access_token && tasks && tasks.length > 0) {
                // Helper to wait
                const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

                for (const task of tasks) {
                    if (task.calendar_event_id) {
                        try {
                            console.log(`[Delete Project] Deleting calendar event for task: "${task.title}" (ID: ${task.calendar_event_id})`);
                            const response = await fetch(`https://www.googleapis.com/calendar/v3/calendars/primary/events/${task.calendar_event_id}`, {
                                method: 'DELETE',
                                headers: {
                                    Authorization: `Bearer ${tokenData.access_token}`,
                                },
                            });

                            if (!response.ok) {
                                console.error(`[Delete Project] Failed to delete event ${task.calendar_event_id}: ${response.statusText}`);
                            }

                            // Wait 500ms to avoid rate limits
                            await delay(500);
                        } catch (e) {
                            console.error(`[Delete Project] Exception deleting event ${task.calendar_event_id}`, e);
                        }
                    }
                }
            } else {
                console.log('[Delete Project] Skipping calendar deletion (either no token or no tasks with IDs).');
            }

            // 4. Delete tasks from Supabase
            await supabase.from('generated_tasks').delete().eq('project_id', projectId);

            // 5. Delete project
            const { error } = await supabase
                .from('project_submissions')
                .delete()
                .eq('id', projectId);

            if (error) throw error;
        } catch (error) {
            console.error('Error deleting project:', error);
            throw error;
        }
    },

    // Create a quick task directly
    async createQuickTask(userId: string, task: { title: string; description: string; duration: number; priority: string }): Promise<void> {
        try {
            // 1. Find or create "Quick Tasks" project
            let { data: project } = await supabase
                .from('project_submissions')
                .select('id')
                .eq('user_id', userId)
                .eq('title', 'Quick Tasks')
                .single();

            if (!project) {
                const { data: newProject, error } = await supabase
                    .from('project_submissions')
                    .insert({
                        user_id: userId,
                        title: 'Quick Tasks',
                        description: 'Container for quick tasks created via Voice Assistant',
                        status: 'completed'
                    })
                    .select()
                    .single();

                if (error) throw error;
                project = newProject;
            }

            // 2. Insert task
            const { error: taskError } = await supabase
                .from('generated_tasks')
                .insert({
                    project_id: project.id,
                    title: task.title,
                    description: task.description,
                    estimated_duration: task.duration,
                    priority: task.priority,
                    status: 'pending',
                    created_at: new Date().toISOString()
                });

            if (taskError) throw taskError;
        } catch (error) {
            console.error('Error creating quick task:', error);
            throw error;
        }
    },
};
