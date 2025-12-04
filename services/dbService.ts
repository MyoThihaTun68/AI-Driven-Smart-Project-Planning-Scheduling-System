
import { supabase } from './supabaseClient';
import { Memory, Rule, AppStats } from '../types';

export const dbService = {
    async saveMemories(memories: Memory[], userId: string) {
        // Add user_id to each memory
        const memoriesWithUser = memories.map(m => ({ ...m, user_id: userId }));

        const { data, error } = await supabase
            .from('memories')
            .upsert(memoriesWithUser, { onConflict: 'id' });

        if (error) throw error;
        return data;
    },

    async getMemories(userId: string) {
        const { data, error } = await supabase
            .from('memories')
            .select('*')
            .eq('user_id', userId)
            .order('date', { ascending: false });

        if (error) throw error;
        return data as Memory[];
    },

    async deleteMemory(memoryId: string, userId: string) {
        const { error } = await supabase
            .from('memories')
            .delete()
            .eq('id', memoryId)
            .eq('user_id', userId);

        if (error) throw error;
    },

    async saveRules(rules: Rule[], userId: string) {
        // Add user_id and convert isEnabled to is_enabled for database
        const rulesWithUser = rules.map(r => ({
            id: r.id,
            description: r.description,
            is_enabled: r.isEnabled, // Convert camelCase to snake_case
            category: r.category,
            user_id: userId
        }));

        const { data, error } = await supabase
            .from('rules')
            .upsert(rulesWithUser, { onConflict: 'id' });

        if (error) throw error;
        return data;
    },

    async getRules(userId: string) {
        const { data, error } = await supabase
            .from('rules')
            .select('*')
            .eq('user_id', userId);

        if (error) throw error;

        // Convert is_enabled back to isEnabled for TypeScript
        const rulesWithCamelCase = (data || []).map((r: any) => ({
            id: r.id,
            description: r.description,
            isEnabled: r.is_enabled, // Convert snake_case to camelCase
            category: r.category
        }));

        return rulesWithCamelCase as Rule[];
    },

    async deleteRule(ruleId: string, userId: string) {
        const { error } = await supabase
            .from('rules')
            .delete()
            .eq('id', ruleId)
            .eq('user_id', userId);

        if (error) throw error;
    },

    async saveStats(stats: AppStats, userId: string) {
        // Use user_id as the primary key
        const statsRow = { user_id: userId, ...stats };
        const { data, error } = await supabase
            .from('user_stats')
            .upsert(statsRow, { onConflict: 'user_id' });

        if (error) throw error;
        return data;
    },

    async getStats(userId: string) {
        const { data, error } = await supabase
            .from('user_stats')
            .select('*')
            .eq('user_id', userId)
            .single();

        if (error && error.code !== 'PGRST116') throw error; // Ignore not found
        return data as AppStats | null;
    }
};
