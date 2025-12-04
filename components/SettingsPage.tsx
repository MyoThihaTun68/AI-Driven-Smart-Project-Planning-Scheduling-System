
import React, { useState } from 'react';
import {
  User,
  Bell,
  Brain,
  Shield,
  Moon,
  Globe,
  Volume2,
  Key,
  LogOut,
  Trash2,
  Download,
  ChevronRight,
  Sparkles,
  Cloud,
  RefreshCw
} from 'lucide-react';

import { Tone } from '../types';

type SettingsTab = 'general' | 'ai' | 'notifications' | 'account';

interface SettingsPageProps {
  onSaveToCloud?: () => void;
  onLoadFromCloud?: () => void;
  isSyncing?: boolean;
}

const SettingsPage: React.FC<SettingsPageProps> = ({ onSaveToCloud, onLoadFromCloud, isSyncing }) => {
  const [activeTab, setActiveTab] = useState<SettingsTab>('general');
  const [apiKey, setApiKey] = useState('sk-........................');
  const [defaultTone, setDefaultTone] = useState<Tone>('Professional');
  const [creativity, setCreativity] = useState(50);
  const [emailDigest, setEmailDigest] = useState(true);
  const [soundEffects, setSoundEffects] = useState(true);

  const tabs = [
    { id: 'general', label: 'General', icon: Globe },
    { id: 'ai', label: 'AI Preferences', icon: Brain },
    { id: 'notifications', label: 'Notifications', icon: Bell },
    { id: 'account', label: 'Account & Data', icon: User },
  ];

  const renderContent = () => {
    switch (activeTab) {
      case 'general':
        return (
          <div className="space-y-6 animate-in fade-in slide-in-from-bottom-2 duration-300">
            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-1">Appearance</h3>
              <p className="text-sm text-gray-500 mb-4">Customize how FocusAgent looks on your device.</p>
              <div className="bg-gray-50 p-4 rounded-xl border border-gray-100 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-white rounded-lg border border-gray-200 text-gray-600">
                    <Moon size={20} />
                  </div>
                  <div>
                    <p className="font-medium text-gray-900">Dark Mode</p>
                    <p className="text-xs text-gray-500">Switch between light and dark themes</p>
                  </div>
                </div>
                <div className="flex items-center gap-2 bg-gray-200 p-1 rounded-full w-32 relative">
                  <button className="flex-1 py-1 text-xs font-semibold text-gray-600 rounded-full z-10">Dark</button>
                  <button className="flex-1 py-1 text-xs font-semibold text-gray-800 bg-white shadow-sm rounded-full z-10">Light</button>
                </div>
              </div>
            </div>

            <div className="pt-4 border-t border-gray-100">
              <h3 className="text-lg font-semibold text-gray-900 mb-1">Sound</h3>
              <div className="flex items-center justify-between py-4">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-indigo-50 text-indigo-600 rounded-lg">
                    <Volume2 size={20} />
                  </div>
                  <div>
                    <p className="font-medium text-gray-900">Sound Effects</p>
                    <p className="text-xs text-gray-500">Play sounds on task completion and celebrations</p>
                  </div>
                </div>
                <button
                  onClick={() => setSoundEffects(!soundEffects)}
                  className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${soundEffects ? 'bg-primary-600' : 'bg-gray-200'}`}
                >
                  <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition ${soundEffects ? 'translate-x-6' : 'translate-x-1'}`} />
                </button>
              </div>
            </div>
          </div>
        );

      case 'ai':
        return (
          <div className="space-y-8 animate-in fade-in slide-in-from-bottom-2 duration-300">
            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-1">AI Persona</h3>
              <p className="text-sm text-gray-500 mb-6">Fine-tune how the AI interacts with you.</p>

              <div className="space-y-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Default Communication Tone</label>
                  <div className="grid grid-cols-3 gap-3">
                    {['Professional', 'Friendly', 'Concise'].map((tone) => (
                      <button
                        key={tone}
                        onClick={() => setDefaultTone(tone as Tone)}
                        className={`py-2 px-3 rounded-lg text-sm font-medium border transition-all ${defaultTone === tone
                          ? 'bg-primary-50 border-primary-500 text-primary-700'
                          : 'bg-white border-gray-200 text-gray-600 hover:border-gray-300'
                          }`}
                      >
                        {tone}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <div className="flex justify-between mb-2">
                    <label className="block text-sm font-medium text-gray-700">Creativity / Temperature</label>
                    <span className="text-xs font-bold text-primary-600">{creativity}%</span>
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="100"
                    value={creativity}
                    onChange={(e) => setCreativity(parseInt(e.target.value))}
                    className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-primary-600"
                  />
                  <div className="flex justify-between text-xs text-gray-400 mt-1">
                    <span>Precise</span>
                    <span>Balanced</span>
                    <span>Creative</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="pt-6 border-t border-gray-100">
              <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
                <Key size={18} /> API Configuration
              </h3>
              <div className="bg-slate-50 p-4 rounded-xl border border-slate-100">
                <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">Gemini API Key</label>
                <div className="flex gap-2">
                  <input
                    type="password"
                    value={apiKey}
                    onChange={(e) => setApiKey(e.target.value)}
                    className="flex-1 px-3 py-2 bg-white border border-gray-200 rounded-lg text-sm text-gray-600 focus:outline-none focus:border-primary-500"
                  />
                  <button className="px-4 py-2 bg-white border border-gray-200 rounded-lg text-sm font-medium hover:bg-gray-50">
                    Update
                  </button>
                </div>
                <p className="text-xs text-gray-400 mt-2">
                  Your key is stored locally in your browser context.
                </p>
              </div>
            </div>
          </div>
        );

      case 'notifications':
        return (
          <div className="space-y-6 animate-in fade-in slide-in-from-bottom-2 duration-300">
            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-1">Notification Preferences</h3>
              <p className="text-sm text-gray-500 mb-4">Manage how and when you get alerted.</p>

              <div className="space-y-3">
                <div className="flex items-center justify-between p-4 bg-white border border-gray-100 rounded-xl">
                  <div>
                    <p className="font-medium text-gray-900">Daily Morning Briefing</p>
                    <p className="text-xs text-gray-500">Get a summary of your day at 8:00 AM</p>
                  </div>
                  <button className="relative inline-flex h-6 w-11 items-center rounded-full bg-primary-600">
                    <span className="inline-block h-4 w-4 transform translate-x-6 rounded-full bg-white transition" />
                  </button>
                </div>

                <div className="flex items-center justify-between p-4 bg-white border border-gray-100 rounded-xl">
                  <div>
                    <p className="font-medium text-gray-900">Email Weekly Digest</p>
                    <p className="text-xs text-gray-500">Performance stats sent every Sunday</p>
                  </div>
                  <button
                    onClick={() => setEmailDigest(!emailDigest)}
                    className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${emailDigest ? 'bg-primary-600' : 'bg-gray-200'}`}
                  >
                    <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition ${emailDigest ? 'translate-x-6' : 'translate-x-1'}`} />
                  </button>
                </div>

                <div className="flex items-center justify-between p-4 bg-white border border-gray-100 rounded-xl">
                  <div>
                    <p className="font-medium text-gray-900">Smart Nudges</p>
                    <p className="text-xs text-gray-500">AI reminders when you go off-track</p>
                  </div>
                  <button className="relative inline-flex h-6 w-11 items-center rounded-full bg-primary-600">
                    <span className="inline-block h-4 w-4 transform translate-x-6 rounded-full bg-white transition" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        );

      case 'account':
        return (
          <div className="space-y-8 animate-in fade-in slide-in-from-bottom-2 duration-300">
            <div className="flex items-center gap-4 p-4 bg-gradient-to-r from-gray-50 to-white border border-gray-100 rounded-2xl">
              <div className="w-16 h-16 bg-primary-100 text-primary-600 rounded-full flex items-center justify-center text-xl font-bold">
                AC
              </div>
              <div>
                <h3 className="text-lg font-bold text-gray-900">Alex Chen</h3>
                <p className="text-sm text-gray-500">alex.chen@example.com</p>
                <span className="inline-block mt-1 px-2 py-0.5 bg-primary-50 text-primary-700 text-[10px] font-bold uppercase rounded border border-primary-100">
                  Pro Plan
                </span>
              </div>
            </div>

            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Data & Privacy</h3>
              <div className="space-y-3">
                <button className="w-full flex items-center justify-between p-4 bg-white border border-gray-200 rounded-xl hover:bg-gray-50 transition-colors group">
                  <div className="flex items-center gap-3">
                    <Download size={20} className="text-gray-500" />
                    <span className="font-medium text-gray-700">Export All Data</span>
                  </div>
                  <ChevronRight size={18} className="text-gray-400 group-hover:text-gray-600" />
                </button>

                <button className="w-full flex items-center justify-between p-4 bg-red-50 border border-red-100 rounded-xl hover:bg-red-100 transition-colors group">
                  <div className="flex items-center gap-3">
                    <Trash2 size={20} className="text-red-500" />
                    <span className="font-medium text-red-700">Delete Account & Data</span>
                  </div>
                </button>
              </div>
            </div>

            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Cloud Sync</h3>
              <div className="bg-blue-50 border border-blue-100 rounded-xl p-4">
                <div className="flex items-start gap-3 mb-4">
                  <div className="p-2 bg-blue-100 text-blue-600 rounded-lg">
                    <Cloud size={20} />
                  </div>
                  <div>
                    <h4 className="font-semibold text-blue-900">Supabase Cloud Storage</h4>
                    <p className="text-sm text-blue-700 mt-1">
                      Sync your memories, rules, and stats to the cloud to access them from anywhere.
                    </p>
                  </div>
                </div>
                <div className="flex gap-3">
                  <button
                    onClick={onSaveToCloud}
                    disabled={isSyncing}
                    className="flex-1 flex items-center justify-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-lg transition-colors disabled:opacity-50"
                  >
                    {isSyncing ? <RefreshCw size={18} className="animate-spin" /> : <Cloud size={18} />}
                    Save to Cloud
                  </button>
                  <button
                    onClick={onLoadFromCloud}
                    disabled={isSyncing}
                    className="flex-1 flex items-center justify-center gap-2 px-4 py-2 bg-white border border-blue-200 hover:bg-blue-50 text-blue-700 font-medium rounded-lg transition-colors disabled:opacity-50"
                  >
                    {isSyncing ? <RefreshCw size={18} className="animate-spin" /> : <Download size={18} />}
                    Load from Cloud
                  </button>
                </div>
              </div>
            </div>


            <div className="pt-6 border-t border-gray-100">
              <button className="flex items-center gap-2 text-gray-500 hover:text-gray-900 font-medium transition-colors">
                <LogOut size={18} />
                Sign Out
              </button>
            </div>
          </div >
        );
    }
  };

  return (
    <div className="max-w-5xl mx-auto">
      <div className="mb-8">
        <h2 className="text-3xl font-extrabold text-gray-900 tracking-tight">Settings</h2>
        <p className="text-gray-500 mt-2 text-lg">Manage your preferences and account configuration.</p>
      </div>

      <div className="flex flex-col lg:flex-row gap-8">
        {/* Sidebar Tabs */}
        <div className="lg:w-64 flex-shrink-0">
          <nav className="space-y-1">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as SettingsTab)}
                className={`w-full flex items-center gap-3 px-4 py-3 text-sm font-medium rounded-xl transition-all ${activeTab === tab.id
                  ? 'bg-white text-primary-600 shadow-sm ring-1 ring-gray-200'
                  : 'text-gray-500 hover:bg-white hover:text-gray-900'
                  }`}
              >
                <tab.icon size={18} />
                {tab.label}
              </button>
            ))}
          </nav>
        </div>

        {/* Content Area */}
        <div className="flex-1 bg-white rounded-3xl p-8 shadow-sm border border-gray-100 min-h-[500px]">
          {renderContent()}
        </div>
      </div>
    </div>
  );
};

export default SettingsPage;
