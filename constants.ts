
import { Memory, Rule, ActionItem, AppStats, Integration, ScheduleBlock } from './types';

export const MOCK_MEMORIES: Memory[] = [
  {
    id: '1',
    summary: 'Completed: Finalize Q2 Marketing Budget',
    tags: ['Work', 'Finance'],
    date: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(), // 2 hours ago
    type: 'work',
  },
  {
    id: '2',
    summary: 'Note to self: Project Phoenix launch date is confirmed for Oct 15th.',
    tags: ['Work', 'Urgent'],
    date: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(), // Yesterday
    type: 'work',
  },
  {
    id: '3',
    summary: 'Completed: Review PR from Jane',
    tags: ['Work', 'Dev'],
    date: new Date(Date.now() - 26 * 60 * 60 * 1000).toISOString(), // Yesterday
    type: 'work',
  },
  {
    id: '4',
    summary: 'Doctor recommended increasing cardio to 30 mins/day.',
    tags: ['Health', 'Routine'],
    date: '2024-05-12',
    type: 'health',
  },
  {
    id: '5',
    summary: 'Winter vacation ideas: Swiss Alps or Northern Finland.',
    tags: ['Personal', 'Travel'],
    date: '2024-04-28',
    type: 'personal',
  },
];

export const MOCK_RULES: Rule[] = [
  {
    id: '1',
    description: 'No meetings after 8 PM',
    isEnabled: true,
    category: 'calendar',
  },
  {
    id: '2',
    description: 'If focus time is scheduled, mute all notifications',
    isEnabled: true,
    category: 'focus',
  },
  {
    id: '3',
    description: 'Limit social media use to 30 minutes per day',
    isEnabled: false,
    category: 'communication',
  },
];

// Added currentStreak and momentumScore to match AppStats interface
export const INITIAL_STATS: AppStats = {
  accepted: 12,
  skipped: 3,
  snoozed: 5,
  totalSessions: 20,
  currentStreak: 2,
  momentumScore: 75,
};

export const INITIAL_ACTION: ActionItem = {
  id: 'init-1',
  title: 'Reply to client email',
  reasoning: 'Fits your 20-minute availability and unblocks the design team for tomorrow.',
  status: 'pending',
  suggestedDuration: 15,
};

export const MOCK_INTEGRATIONS: Integration[] = [
  {
    id: '1',
    name: 'Google Calendar',
    icon: 'calendar',
    description: 'Sync your schedule to find deep work gaps automatically.',
    isConnected: true,
    lastSynced: '2 mins ago',
  },
  {
    id: '2',
    name: 'Slack',
    icon: 'slack',
    description: 'Analyze conversations to identify urgent tasks and context.',
    isConnected: false,
  },
  {
    id: '3',
    name: 'Notion',
    icon: 'notion',
    description: 'Import your project roadmaps and task lists.',
    isConnected: true,
    lastSynced: '1 hour ago',
  },
  {
    id: '4',
    name: 'Gmail',
    icon: 'mail',
    description: 'Draft replies and summarize long threads.',
    isConnected: false,
  },
];

export const MOCK_SCHEDULE: ScheduleBlock[] = [
  {
    id: '1',
    startTime: '09:00 AM',
    endTime: '09:30 AM',
    title: 'Daily Standup',
    type: 'meeting',
    status: 'completed',
  },
  {
    id: '2',
    startTime: '09:30 AM',
    endTime: '11:00 AM',
    title: 'Deep Work: Q2 Strategy',
    type: 'focus',
    isAIAdjusted: true,
    status: 'current',
  },
  {
    id: '3',
    startTime: '11:00 AM',
    endTime: '11:15 AM',
    title: 'Energy Recharge Break',
    type: 'break',
    isAIAdjusted: true,
    status: 'upcoming',
  },
  {
    id: '4',
    startTime: '11:30 AM',
    endTime: '12:30 PM',
    title: 'Design Review w/ Team',
    type: 'meeting',
    status: 'upcoming',
  },
  {
    id: '5',
    startTime: '01:30 PM',
    endTime: '02:30 PM',
    title: 'Client Email Block',
    type: 'routine',
    status: 'upcoming',
  },
];
