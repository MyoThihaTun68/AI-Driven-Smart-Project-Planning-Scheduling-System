import React from 'react';
import { Memory } from '../types';
import { Check, Lightbulb } from 'lucide-react';

interface RecentMemoriesProps {
  memories: Memory[];
}

const RecentMemories: React.FC<RecentMemoriesProps> = ({ memories }) => {
  // Helper to format relative time (e.g., "2 hours ago")
  const getRelativeTime = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffInSeconds = Math.floor((now.getTime() - date.getTime()) / 1000);

    if (diffInSeconds < 60) return 'Just now';
    if (diffInSeconds < 3600) return `${Math.floor(diffInSeconds / 60)} mins ago`;
    if (diffInSeconds < 86400) return `${Math.floor(diffInSeconds / 3600)} hours ago`;
    if (diffInSeconds < 172800) return 'Yesterday';
    return date.toLocaleDateString();
  };

  // Helper to identify icon and style
  const getMemoryStyle = (summary: string) => {
    const isCompletion = summary.toLowerCase().startsWith('completed');
    return {
      icon: isCompletion ? <Check size={18} /> : <Lightbulb size={18} />,
      bg: isCompletion ? 'bg-emerald-100' : 'bg-blue-100',
      text: isCompletion ? 'text-emerald-600' : 'text-blue-600',
    };
  };

  // Helper to format the summary text (bolding the prefix)
  const formatSummary = (summary: string) => {
    const parts = summary.split(':');
    if (parts.length > 1) {
      return (
        <>
          <span className="text-gray-500">{parts[0]}:</span>
          <span className="font-semibold text-gray-900 ml-1">{parts.slice(1).join(':').trim()}</span>
        </>
      );
    }
    return <span className="font-semibold text-gray-900">{summary}</span>;
  };

  return (
    <div className="bg-white rounded-2xl p-8 shadow-sm border border-gray-100 h-full">
      <h3 className="text-xl font-bold text-gray-900 mb-8">Recent Memories</h3>
      
      <div className="relative">
        {/* Continuous vertical line background */}
        <div className="absolute left-[19px] top-4 bottom-4 w-[2px] bg-gray-100" />

        <div className="space-y-8">
          {memories.map((memory) => {
            const style = getMemoryStyle(memory.summary);
            return (
              <div key={memory.id} className="relative pl-14 group">
                {/* Icon Circle */}
                <div className={`absolute left-0 top-0 w-10 h-10 rounded-full ${style.bg} ${style.text} flex items-center justify-center ring-4 ring-white z-10 transition-transform group-hover:scale-110`}>
                  {style.icon}
                </div>
                
                {/* Content */}
                <div className="pt-1">
                  <p className="text-gray-900 text-base leading-snug">
                    {formatSummary(memory.summary)}
                  </p>
                  <p className="text-sm text-gray-400 mt-1 font-medium">
                    {getRelativeTime(memory.date)}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default RecentMemories;
