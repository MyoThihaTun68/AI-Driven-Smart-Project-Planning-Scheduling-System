
import React, { useState, useEffect } from 'react';
import { supabase } from './services/supabaseClient';
import {
  LayoutDashboard,
  Brain,
  ListChecks,
  PenTool,
  Menu,
  X,
  Plus,
  Link2,
  LogOut,
  Sparkles
} from 'lucide-react';

// Components
import ActionCard from './components/ActionCard';
import DecisionModal from './components/DecisionModal';
import MemoryCard from './components/MemoryCard';
import RuleItem from './components/RuleItem';
import StatsSummary from './components/StatsSummary';
import QuickNotes from './components/QuickNotes';
import ConfidenceGuard from './components/ConfidenceGuard';
import EnergyAgent from './components/EnergyAgent';
import MicroBreakerModal from './components/MicroBreakerModal';
import ManualTaskInput from './components/ManualTaskInput';
import RecentMemories from './components/RecentMemories';
import IntegrationsPage from './components/IntegrationsPage';
import SmartSchedule from './components/SmartSchedule';
import VoiceAssistant from './components/VoiceAssistant';

import AuthPage from './components/AuthPage';
import ProjectUploader from './components/ProjectUploader';
import ProjectTasksView from './components/ProjectTasksView';
import UpcomingTasks from './components/UpcomingTasks';
import ClockWidget from './components/ClockWidget';
import NextTaskCard from './components/NextTaskCard';

// Services & Data
import { generateNextAction, generateMicroStep } from './services/geminiService';
import { triggerCelebration, triggerSmallBurst } from './utils/confetti';
import { INITIAL_ACTION } from './constants';
import { Memory, Rule, ActionItem, AppStats, UserContext } from './types';
import { dbService } from './services/dbService';

// Page Views
type Page = 'dashboard' | 'memories' | 'rules' | 'rewrite' | 'integrations' | 'projects';

const App: React.FC = () => {
  // Auth State
  const [session, setSession] = useState<any>(null);
  const [authLoading, setAuthLoading] = useState(true);

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      setAuthLoading(false);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
    });

    return () => subscription.unsubscribe();
  }, []);

  // Navigation State
  const [activePage, setActivePage] = useState<Page>('dashboard');
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  // Data State
  // Data State
  const [memories, setMemories] = useState<Memory[]>([]);
  const [rules, setRules] = useState<Rule[]>([]);
  const [stats, setStats] = useState<AppStats>({
    accepted: 0,
    skipped: 0,
    snoozed: 0,
    totalSessions: 0,
    currentStreak: 0,
    momentumScore: 50
  });
  const [currentAction, setCurrentAction] = useState<ActionItem>(INITIAL_ACTION);
  const [nextBestActions, setNextBestActions] = useState<any[]>([]);
  const [isLoadingActions, setIsLoadingActions] = useState(false);

  // Fetch Data on Load
  useEffect(() => {
    if (session) {
      const loadData = async () => {
        try {
          const userId = session.user.id;
          const [loadedMemories, loadedRules, loadedStats] = await Promise.all([
            dbService.getMemories(userId),
            dbService.getRules(userId),
            dbService.getStats(userId)
          ]);

          if (loadedMemories) setMemories(loadedMemories);
          if (loadedRules) setRules(loadedRules);
          if (loadedStats) setStats(loadedStats);
        } catch (error) {
          console.error("Failed to load initial data", error);
        }
      };
      loadData();
    }
  }, [session]);

  // Fetch Next Best Actions from generated tasks
  const loadNextBestActions = async () => {
    if (!session?.user?.id) return;

    setIsLoadingActions(true);
    try {
      const { data, error } = await supabase
        .from('generated_tasks')
        .select(`
          *,
          project_submissions!inner(user_id, title)
        `)
        .eq('project_submissions.user_id', session.user.id)
        .in('status', ['pending', 'scheduled'])
        .not('scheduled_start', 'is', null)
        .order('scheduled_start', { ascending: true })
        .limit(10);

      if (error) throw error;

      // Filter for today and upcoming tasks
      const now = new Date();
      const upcomingTasks = (data || []).filter(task => {
        if (!task.scheduled_start) return false;
        const taskDate = new Date(task.scheduled_start);
        return taskDate >= now;
      });

      setNextBestActions(upcomingTasks);

      // Always set the first task as current action if available
      if (upcomingTasks.length > 0) {
        const firstTask = upcomingTasks[0];
        setCurrentAction({
          id: firstTask.id,
          title: firstTask.title,
          reasoning: firstTask.description,
          status: 'pending',
          suggestedDuration: firstTask.estimated_duration,
          isMicroStep: false,
          scheduled_start: firstTask.scheduled_start,
          scheduled_end: firstTask.scheduled_end,
          priority: firstTask.priority,
          project_submissions: firstTask.project_submissions
        });
      } else {
        // No tasks available, show a helpful message
        setCurrentAction({
          id: 'no-tasks',
          title: 'No tasks scheduled',
          reasoning: 'You\'re all caught up! Create a new project in the AI Project Planner to generate tasks.',
          status: 'pending',
          suggestedDuration: 0,
          isMicroStep: false
        });
      }
    } catch (error) {
      console.error('Error loading next actions:', error);
    } finally {
      setIsLoadingActions(false);
    }
  };

  // Load actions on mount and refresh periodically
  useEffect(() => {
    if (session) {
      loadNextBestActions();
      // Refresh every 60 seconds
      const interval = setInterval(loadNextBestActions, 60000);
      return () => clearInterval(interval);
    }
  }, [session]);

  // Rules Creation State
  const [isAddingRule, setIsAddingRule] = useState(false);
  const [newRuleCondition, setNewRuleCondition] = useState('');
  const [newRuleResult, setNewRuleResult] = useState('');

  // UI State
  const [isDecisionModalOpen, setIsDecisionModalOpen] = useState(false);
  const [isGeneratingAction, setIsGeneratingAction] = useState(false);
  const [isBreakerOpen, setIsBreakerOpen] = useState(false);
  const [memorySearch, setMemorySearch] = useState('');
  const [isSyncing, setIsSyncing] = useState(false);

  // Constants
  const STREAK_MILESTONE = 3;

  // --- Handlers ---

  const handleActionComplete = async () => {
    // If this is a generated task from database, mark it as completed
    if (currentAction.id !== INITIAL_ACTION.id && nextBestActions.some(t => t.id === currentAction.id)) {
      try {
        await supabase
          .from('generated_tasks')
          .update({ status: 'completed' })
          .eq('id', currentAction.id);

        // Add to memories
        const newMemory = {
          id: Date.now().toString(),
          summary: `Completed: ${currentAction.title}`,
          tags: ['task', 'completed'],
          date: new Date().toISOString(),
          type: 'completion'
        };
        setMemories(prev => [newMemory, ...prev]);
        await dbService.saveMemories([newMemory, ...memories], session?.user?.id || '');
      } catch (error) {
        console.error('Error marking task as completed:', error);
      }
    }

    // Increase momentum on completion
    const momentumBoost = currentAction.isMicroStep ? 5 : 10;
    const newStreak = stats.currentStreak + 1;

    setStats(prev => {
      const newStats = {
        ...prev,
        accepted: prev.accepted + 1,
        totalSessions: prev.totalSessions + 1,
        momentumScore: Math.min(100, prev.momentumScore + momentumBoost),
        currentStreak: newStreak
      };
      dbService.saveStats(newStats, session?.user?.id || ''); // Auto-save
      return newStats;
    });

    // Reload actions to get the next task
    await loadNextBestActions();

    // Check for Streak Milestone (Rest Time)
    if (newStreak % STREAK_MILESTONE === 0) {
      triggerCelebration(); // Big fireworks
      setCurrentAction({
        id: Date.now().toString(),
        title: "Celebration Break!",
        reasoning: `You've crushed ${newStreak} tasks in a row! Take 5 minutes to relax and recharge your flame.`,
        status: 'pending',
        suggestedDuration: 5,
        isMicroStep: false
      });
    } else {
      triggerSmallBurst(); // Small confetti

      // Load next task from queue or show completion message
      const remainingTasks = nextBestActions.filter(t => t.id !== currentAction.id);
      if (remainingTasks.length > 0) {
        const nextTask = remainingTasks[0];
        setCurrentAction({
          id: nextTask.id,
          title: nextTask.title,
          reasoning: nextTask.description,
          status: 'pending',
          suggestedDuration: nextTask.estimated_duration,
          isMicroStep: false
        });
      } else {
        setCurrentAction({
          id: Date.now().toString(),
          status: 'completed',
          title: 'All tasks completed! 🎉',
          reasoning: 'You\'ve finished all your scheduled tasks. Great work! Create a new project to continue.',
          suggestedDuration: 0,
          isMicroStep: false
        });
      }
    }
  };



  const handleActionSkip = async () => {
    // If this is a generated task from database, mark it as skipped
    if (currentAction.id !== INITIAL_ACTION.id && nextBestActions.some(t => t.id === currentAction.id)) {
      try {
        await supabase
          .from('generated_tasks')
          .update({ status: 'skipped' })
          .eq('id', currentAction.id);

        // Add to memories
        const newMemory = {
          id: Date.now().toString(),
          summary: `Skipped: ${currentAction.title}`,
          tags: ['task', 'skipped'],
          date: new Date().toISOString(),
          type: 'completion' as const // Using completion type for now to show in feed
        };
        setMemories(prev => [newMemory, ...prev]);
        await dbService.saveMemories([newMemory, ...memories], session?.user?.id || '');
      } catch (error) {
        console.error('Error marking task as skipped:', error);
      }
    }

    // Update stats (increment skipped, reset streak)
    setStats(prev => {
      const newStats = {
        ...prev,
        skipped: prev.skipped + 1,
        totalSessions: prev.totalSessions + 1,
        momentumScore: Math.max(0, prev.momentumScore - 5), // Smaller penalty than before
        currentStreak: 0
      };
      dbService.saveStats(newStats, session?.user?.id || ''); // Auto-save
      return newStats;
    });

    // Reload actions to get the next task
    await loadNextBestActions();

    // Load next task from queue or show completion message
    const remainingTasks = nextBestActions.filter(t => t.id !== currentAction.id);
    if (remainingTasks.length > 0) {
      const nextTask = remainingTasks[0];
      setCurrentAction({
        id: nextTask.id,
        title: nextTask.title,
        reasoning: nextTask.description,
        status: 'pending',
        suggestedDuration: nextTask.estimated_duration,
        isMicroStep: false,
        scheduled_start: nextTask.scheduled_start,
        scheduled_end: nextTask.scheduled_end,
        priority: nextTask.priority,
        project_submissions: nextTask.project_submissions
      });
    } else {
      setCurrentAction({
        id: Date.now().toString(),
        status: 'completed',
        title: 'All tasks completed! 🎉',
        reasoning: 'You\'ve finished all your scheduled tasks. Great work! Create a new project to continue.',
        suggestedDuration: 0,
        isMicroStep: false
      });
    }
  };


  const handleDeleteMemory = async (id: string) => {
    if (!confirm('Are you sure you want to delete this memory?')) return;

    try {
      // Delete from database first
      await dbService.deleteMemory(id, session?.user?.id || '');

      // Then update local state
      const updatedMemories = memories.filter(m => m.id !== id);
      setMemories(updatedMemories);
    } catch (error) {
      console.error('Error deleting memory:', error);
      alert('Failed to delete memory. Please try again.');
    }
  };


  const handleRuleToggle = (id: string) => {
    const updatedRules = rules.map(r => r.id === id ? { ...r, isEnabled: !r.isEnabled } : r);
    setRules(updatedRules);
    dbService.saveRules(updatedRules, session?.user?.id || ''); // Auto-save
  };

  const handleSaveRule = () => {
    if (!newRuleCondition.trim() && !newRuleResult.trim()) return;

    const description = newRuleCondition.trim() && newRuleResult.trim()
      ? `${newRuleCondition}, ${newRuleResult}`
      : newRuleCondition || newRuleResult;

    const newRule: Rule = {
      id: Date.now().toString(),
      description: description,
      isEnabled: true,
      category: 'focus' // Defaulting to focus for new rules
    };

    const updatedRules = [newRule, ...rules];
    setRules(updatedRules);
    dbService.saveRules(updatedRules, session?.user?.id || ''); // Auto-save
    setNewRuleCondition('');
    setNewRuleResult('');
    setIsAddingRule(false);
  };

  const handleDeleteRule = async (id: string) => {
    if (!confirm('Are you sure you want to delete this rule?')) return;

    try {
      // Delete from database first
      await dbService.deleteRule(id, session?.user?.id || '');

      // Then update local state
      const updatedRules = rules.filter(r => r.id !== id);
      setRules(updatedRules);
    } catch (error) {
      console.error('Error deleting rule:', error);
      alert('Failed to delete rule. Please try again.');
    }
  };

  const handleDecisionSubmit = async (context: UserContext) => {
    setIsGeneratingAction(true);
    const newAction = await generateNextAction(context);
    setCurrentAction(newAction);
    setIsGeneratingAction(false);
    setIsDecisionModalOpen(false);
  };

  const handleAddTask = (task: { title: string; duration: number }) => {
    const newAction: ActionItem = {
      id: Date.now().toString(),
      title: task.title,
      reasoning: 'Manually added task',
      status: 'pending',
      suggestedDuration: task.duration,
      isMicroStep: false
    };
    setCurrentAction(newAction);
  };

  const handleSaveToCloud = async () => {
    setIsSyncing(true);
    try {
      const userId = session?.user?.id || '';
      await Promise.all([
        dbService.saveMemories(memories, userId),
        dbService.saveRules(rules, userId),
        dbService.saveStats(stats, userId)
      ]);
      alert('Data saved to cloud successfully!');
    } catch (error) {
      console.error('Error saving to cloud:', error);
      alert('Failed to save data. Check console for details.');
    } finally {
      setIsSyncing(false);
    }
  };

  const handleLoadFromCloud = async () => {
    setIsSyncing(true);
    try {
      const userId = session?.user?.id || '';
      const [loadedMemories, loadedRules, loadedStats] = await Promise.all([
        dbService.getMemories(userId),
        dbService.getRules(userId),
        dbService.getStats(userId)
      ]);

      if (loadedMemories) setMemories(loadedMemories);
      if (loadedRules) setRules(loadedRules);
      if (loadedStats) setStats(loadedStats);

      alert('Data loaded from cloud successfully!');
    } catch (error) {
      console.error('Error loading from cloud:', error);
      alert('Failed to load data. Check console for details.');
    } finally {
      setIsSyncing(false);
    }
  };

  const filteredMemories = memories.filter(m =>
    m.summary.toLowerCase().includes(memorySearch.toLowerCase()) ||
    m.tags.some(t => t.toLowerCase().includes(memorySearch.toLowerCase()))
  );

  // --- Render Helpers ---

  const renderSidebarItem = (page: Page, label: string, icon: React.ReactNode) => (
    <button
      onClick={() => { setActivePage(page); setIsMobileMenuOpen(false); }}
      className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all font-medium ${activePage === page
        ? 'bg-primary-50 text-primary-600'
        : 'text-gray-500 hover:bg-gray-50 hover:text-gray-900'
        }`}
    >
      {icon}
      {label}
    </button>
  );

  const renderContent = () => {
    switch (activePage) {
      case 'dashboard':
        return (
          <div className="space-y-4 animate-in fade-in duration-300">
            {/* Greeting */}
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Good morning, Alex</h1>
              <p className="text-gray-500">Here's what you should focus on today.</p>
            </div>

            {/* Top Row: Action & Clock + Stats */}
            <div className="flex flex-col xl:flex-row gap-4">
              <div className="flex-grow xl:w-2/3 space-y-4">
                <ActionCard
                  action={currentAction}
                  onComplete={handleActionComplete}
                  onSkip={handleActionSkip}
                />
                {/* Next Upcoming Task */}
                {nextBestActions.length > 1 && (
                  <NextTaskCard
                    task={{
                      ...nextBestActions[1],
                      reasoning: nextBestActions[1].description,
                      status: 'pending' as const,
                      suggestedDuration: nextBestActions[1].estimated_duration,
                      isMicroStep: false
                    }}
                  />
                )}
              </div>
              <div className="flex-grow xl:w-1/3 flex flex-col gap-4">
                <ClockWidget />
                <div className="h-full">
                  <StatsSummary stats={stats} />
                </div>
              </div>
            </div>

            {/* Middle Row: Smart Schedule + Quick Input */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
              <div className="lg:col-span-2">
                <SmartSchedule />
              </div>
              <div className="lg:col-span-1 h-full">
                <ManualTaskInput
                  onAddTask={handleAddTask}
                  isLoading={false}
                />
              </div>
            </div>

            {/* All Tasks Section */}
            <div className="grid grid-cols-1 gap-4">
              <UpcomingTasks tasks={nextBestActions} isLoading={isLoadingActions} />
            </div>

            {/* Bottom Row: Energy & Memories */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              <EnergyAgent stats={stats} />
              <RecentMemories memories={memories.slice(0, 5)} />
            </div>
          </div>
        );

      case 'integrations':
        return <IntegrationsPage />;

      case 'memories':
        return (
          <div className="space-y-6 animate-in fade-in duration-300">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
              <div>
                <h2 className="text-2xl font-bold text-gray-900">Memory Management</h2>
                <p className="text-gray-500">Search and filter your stored AI context.</p>
              </div>
              <input
                type="text"
                placeholder="Search memories..."
                value={memorySearch}
                onChange={(e) => setMemorySearch(e.target.value)}
                className="w-full sm:w-64 px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredMemories.map(memory => (
                <MemoryCard
                  key={memory.id}
                  memory={memory}
                  onDelete={handleDeleteMemory}
                />
              ))}
            </div>
          </div>
        );

      case 'rules':
        return (
          <div className="space-y-6 max-w-4xl mx-auto animate-in fade-in duration-300">
            <div className="flex items-start justify-between">
              <div>
                <h2 className="text-3xl font-extrabold text-gray-900 tracking-tight">Personal Rules Engine</h2>
                <p className="text-gray-500 mt-2">Define your personal operating principles to help your AI assistant make better decisions for you.</p>
              </div>
              {!isAddingRule && (
                <button
                  onClick={() => setIsAddingRule(true)}
                  className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-5 py-2.5 rounded-xl font-semibold shadow-sm transition-all"
                >
                  <Plus size={18} />
                  Add Rule
                </button>
              )}
            </div>

            {isAddingRule && (
              <div className="bg-white rounded-3xl p-8 shadow-sm border border-gray-100 animate-in slide-in-from-top-4 duration-300">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
                  <div className="space-y-2">
                    <label className="text-sm font-semibold text-gray-700">Condition</label>
                    <input
                      type="text"
                      value={newRuleCondition}
                      onChange={(e) => setNewRuleCondition(e.target.value)}
                      placeholder="e.g., If I have a meeting..."
                      className="w-full p-4 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none text-gray-800 placeholder:text-gray-400"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-semibold text-gray-700">Result / Constraint</label>
                    <input
                      type="text"
                      value={newRuleResult}
                      onChange={(e) => setNewRuleResult(e.target.value)}
                      placeholder="e.g., ...block my calendar for 15 mins before"
                      className="w-full p-4 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none text-gray-800 placeholder:text-gray-400"
                    />
                  </div>
                </div>
                <div className="flex justify-end gap-3">
                  <button
                    onClick={() => setIsAddingRule(false)}
                    className="px-6 py-2.5 bg-gray-100 hover:bg-gray-200 text-gray-700 font-medium rounded-xl transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleSaveRule}
                    disabled={!newRuleCondition && !newRuleResult}
                    className="px-6 py-2.5 bg-primary-600 hover:bg-primary-700 text-white font-medium rounded-xl shadow-md transition-colors disabled:opacity-50"
                  >
                    Save Rule
                  </button>
                </div>
              </div>
            )}

            <div className="space-y-4">
              {rules.map(rule => (
                <RuleItem key={rule.id} rule={rule} onToggle={handleRuleToggle} onDelete={handleDeleteRule} />
              ))}
            </div>

            {rules.length === 0 && !isAddingRule && (
              <div className="text-center py-20 bg-white rounded-3xl border border-dashed border-gray-200">
                <div className="w-16 h-16 bg-gray-50 rounded-full flex items-center justify-center mx-auto mb-4 text-gray-400">
                  <ListChecks size={32} />
                </div>
                <h3 className="text-lg font-semibold text-gray-900">You have no rules yet</h3>
                <p className="text-gray-500 mb-6">Get started by creating your first personal rule.</p>
                <button
                  onClick={() => setIsAddingRule(true)}
                  className="inline-flex items-center gap-2 bg-primary-600 hover:bg-primary-700 text-white px-5 py-2.5 rounded-xl font-semibold shadow-sm transition-all"
                >
                  <Plus size={18} />
                  Create Your First Rule
                </button>
              </div>
            )}
          </div>
        );

      case 'rewrite':
        return (
          <div className="animate-in fade-in duration-300">
            <QuickNotes />
          </div>
        );



      case 'projects':
        return (
          <div className="space-y-6 animate-in fade-in duration-300">
            <div>
              <h2 className="text-2xl font-bold text-gray-900">AI Project Planner</h2>
              <p className="text-gray-500">Submit your projects and let AI generate tasks and schedules</p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <ProjectUploader
                userId={session?.user?.id || ''}
                onSuccess={() => {
                  // Refresh projects view
                  setActivePage('projects');
                }}
              />
              <ProjectTasksView userId={session?.user?.id || ''} />
            </div>
          </div>
        );

      default:
        return <div className="p-12 text-center text-gray-400">Page under construction</div>;
    }
  };

  if (authLoading) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  if (!session) {
    return <AuthPage onLoginSuccess={() => { }} />;
  }

  return (
    <div className="min-h-screen bg-slate-50 flex font-sans text-gray-900">
      {/* Sidebar - Desktop */}
      <aside className="hidden lg:flex flex-col w-64 bg-white border-r border-gray-100 h-screen sticky top-0 p-6 shadow-[2px_0_20px_-10px_rgba(0,0,0,0.05)] z-20">
        <div className="flex items-center gap-3 mb-10 px-2">
          <div className="w-8 h-8 bg-primary-600 rounded-lg flex items-center justify-center text-white font-bold text-lg">
            F
          </div>
          <span className="text-xl font-bold text-gray-900 tracking-tight">FocusAgent</span>
        </div>

        <nav className="flex-1 space-y-1">
          {renderSidebarItem('dashboard', 'Dashboard', <LayoutDashboard size={20} />)}
          {renderSidebarItem('projects', 'AI Projects', <Sparkles size={20} />)}
          {renderSidebarItem('memories', 'Memories', <Brain size={20} />)}
          {renderSidebarItem('integrations', 'Integrations', <Link2 size={20} />)}
          {renderSidebarItem('rules', 'Rules', <ListChecks size={20} />)}
          {renderSidebarItem('rewrite', 'Quick Notes', <PenTool size={20} />)}
        </nav>

        <div className="pt-6 border-t border-gray-100 space-y-4">


          {/* User Profile Card */}
          <div className="bg-gray-50 p-3 rounded-xl border border-gray-100 flex items-center gap-3">
            <div className="w-10 h-10 bg-primary-100 text-primary-600 rounded-full flex items-center justify-center font-bold text-sm">
              {session?.user?.email?.substring(0, 2).toUpperCase() || 'US'}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-bold text-gray-900 truncate">
                {session?.user?.email?.split('@')[0] || 'User'}
              </p>
              <p className="text-xs text-gray-500 truncate">
                {session?.user?.email || 'user@example.com'}
              </p>
            </div>
            <button
              onClick={() => supabase.auth.signOut()}
              className="p-1.5 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors"
              title="Sign Out"
            >
              <LogOut size={16} />
            </button>
          </div>
        </div>
      </aside>

      {/* Mobile Header */}
      <div className="lg:hidden fixed top-0 w-full bg-white border-b border-gray-100 z-30 px-6 py-4 flex items-center justify-between shadow-sm">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-primary-600 rounded-lg flex items-center justify-center text-white font-bold">F</div>
          <span className="font-bold text-gray-900">FocusAgent</span>
        </div>
        <button onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)} className="text-gray-600">
          {isMobileMenuOpen ? <X /> : <Menu />}
        </button>
      </div>

      {/* Mobile Menu */}
      {isMobileMenuOpen && (
        <div className="lg:hidden fixed inset-0 z-20 bg-white pt-20 px-6 space-y-2">
          {renderSidebarItem('dashboard', 'Dashboard', <LayoutDashboard size={20} />)}
          {renderSidebarItem('memories', 'Memories', <Brain size={20} />)}
          {renderSidebarItem('integrations', 'Integrations', <Link2 size={20} />)}
          {renderSidebarItem('rules', 'Rules', <ListChecks size={20} />)}
          {renderSidebarItem('rewrite', 'Tone Rewriter', <PenTool size={20} />)}
        </div>
      )}

      {/* Main Content */}
      <main className="flex-1 p-4 lg:p-10 pt-24 lg:pt-10 overflow-y-auto max-w-[1600px] mx-auto w-full">
        {renderContent()}
      </main>

      {/* Floating Widgets */}
      <VoiceAssistant />

      {/* Modals */}
      <DecisionModal
        isOpen={isDecisionModalOpen}
        onClose={() => setIsDecisionModalOpen(false)}
        onSubmit={handleDecisionSubmit}
        isLoading={isGeneratingAction}
      />

      <MicroBreakerModal
        isOpen={isBreakerOpen}
        onClose={() => setIsBreakerOpen(false)}
        isThinking={true}
        originalTaskTitle={currentAction.title}
      />
    </div>
  );
};

export default App;
