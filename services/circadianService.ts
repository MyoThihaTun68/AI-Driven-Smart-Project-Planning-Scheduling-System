import { supabase } from './supabaseClient';

export interface ActivityLog {
    activity_type: 'task_completed' | 'task_skipped' | 'break_taken' | 'focus_session' | 'energy_check';
    energy_level?: number; // 1-5
    productivity_score?: number; // 0-100
    duration_minutes?: number;
    metadata?: Record<string, any>;
}

export const circadianService = {
    /**
     * Log an activity for circadian rhythm tracking
     */
    async logActivity(userId: string, activity: ActivityLog): Promise<void> {
        try {
            const { error } = await supabase.from('activity_logs').insert({
                user_id: userId,
                activity_type: activity.activity_type,
                energy_level: activity.energy_level,
                productivity_score: activity.productivity_score,
                duration_minutes: activity.duration_minutes,
                metadata: activity.metadata,
                timestamp: new Date().toISOString()
            });

            if (error) throw error;
            console.log('[Circadian] Activity logged:', activity.activity_type);
        } catch (error) {
            console.error('[Circadian] Error logging activity:', error);
        }
    },

    /**
     * Get circadian patterns for a user
     */
    async getPatterns(userId: string) {
        try {
            const { data, error } = await supabase
                .from('circadian_patterns')
                .select('*')
                .eq('user_id', userId)
                .order('confidence_score', { ascending: false });

            if (error) throw error;
            return data || [];
        } catch (error) {
            console.error('[Circadian] Error fetching patterns:', error);
            return [];
        }
    },

    /**
     * Get hourly activity summary for the last N days
     */
    async getHourlySummary(userId: string, days: number = 7) {
        try {
            const startDate = new Date();
            startDate.setDate(startDate.getDate() - days);

            const { data, error } = await supabase
                .from('activity_logs')
                .select('hour_of_day, energy_level, productivity_score')
                .eq('user_id', userId)
                .gte('timestamp', startDate.toISOString());

            if (error) throw error;
            return data || [];
        } catch (error) {
            console.error('[Circadian] Error fetching hourly summary:', error);
            return [];
        }
    },

    /**
     * Estimate current energy level based on time of day and patterns
     */
    async estimateCurrentEnergy(userId: string): Promise<number> {
        try {
            const currentHour = new Date().getHours();
            const patterns = await this.getPatterns(userId);

            // Check if current hour is in a peak energy window
            const peakPattern = patterns.find(
                p => p.pattern_type === 'peak_energy' &&
                    currentHour >= p.hour_start &&
                    currentHour <= p.hour_end
            );

            if (peakPattern) {
                return Math.round(70 + (peakPattern.confidence_score * 30)); // 70-100%
            }

            // Check if current hour is in a low energy window
            const lowPattern = patterns.find(
                p => p.pattern_type === 'low_energy' &&
                    currentHour >= p.hour_start &&
                    currentHour <= p.hour_end
            );

            if (lowPattern) {
                return Math.round(30 - (lowPattern.confidence_score * 20)); // 10-30%
            }

            // Default to moderate energy
            return 50;
        } catch (error) {
            console.error('[Circadian] Error estimating energy:', error);
            return 50;
        }
    }
};
