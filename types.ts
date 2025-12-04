
export interface ActionItem {
  id: string;
  title: string;
  reasoning: string;
  status: 'pending' | 'completed' | 'skipped' | 'snoozed';
  suggestedDuration?: number; // in minutes
  isMicroStep?: boolean;
  scheduled_start?: string; // ISO date string
  scheduled_end?: string; // ISO date string
  priority?: 'low' | 'medium' | 'high';
  project_submissions?: {
    title: string;
  };
}

export interface Memory {
  id: string;
  summary: string;
  tags: string[];
  date: string; // ISO date string
  type: 'work' | 'personal' | 'health' | 'urgent';
}

export interface Rule {
  id: string;
  description: string;
  isEnabled: boolean;
  category: 'calendar' | 'communication' | 'focus';
}

export type Tone = 'Professional' | 'Friendly' | 'Firm' | 'Polite' | 'Apologetic';

export interface UserContext {
  timeAvailable: string; // Changed to string to support "1 month", "10 min" etc.
  energyLevel: 'Low' | 'Medium' | 'High';
  additionalContext: string;
  file?: {
    name: string;
    mimeType: string;
    data: string; // Base64 string
  };
}

export interface AppStats {
  accepted: number;
  skipped: number;
  snoozed: number;
  totalSessions: number;
  currentStreak: number;
  momentumScore: number; // 0-100
}

export interface EnergyPoint {
  time: string; // e.g., "09:00"
  level: number; // 1-10
  productivity: number; // 1-10
}

export interface Integration {
  id: string;
  name: string;
  icon: 'calendar' | 'slack' | 'notion' | 'mail' | 'github';
  description: string;
  isConnected: boolean;
  lastSynced?: string;
}

export interface ScheduleBlock {
  id: string;
  startTime: string;
  endTime: string;
  title: string;
  type: 'focus' | 'meeting' | 'break' | 'routine';
  isAIAdjusted?: boolean;
  status: 'upcoming' | 'current' | 'completed';
}

export interface ChatMessage {
  id: string;
  text: string;
  sender: 'user' | 'ai';
  timestamp: Date;
}
