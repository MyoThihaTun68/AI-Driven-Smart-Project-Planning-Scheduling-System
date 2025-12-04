import React from 'react';
import { Memory } from '../types';
import { Calendar, Tag, Trash2 } from 'lucide-react';

interface MemoryCardProps {
  memory: Memory;
  onDelete: (id: string) => void;
}

const MemoryCard: React.FC<MemoryCardProps> = ({ memory, onDelete }) => {
  const typeColors = {
    work: 'bg-blue-50 text-blue-700',
    personal: 'bg-purple-50 text-purple-700',
    health: 'bg-green-50 text-green-700',
    urgent: 'bg-red-50 text-red-700',
    completion: 'bg-green-50 text-green-700', // Added completion type
  };

  return (
    <div className="bg-white rounded-xl p-5 shadow-sm border border-gray-100 hover:shadow-md transition-shadow group relative">
      <div className="flex justify-between items-start mb-3">
        <div className={`px-2.5 py-1 rounded-md text-xs font-semibold uppercase tracking-wider ${typeColors[memory.type] || 'bg-gray-50 text-gray-700'}`}>
          {memory.type}
        </div>
        <div className="flex items-center gap-1.5 text-xs text-gray-400">
          <Calendar size={12} />
          {new Date(memory.date).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
        </div>
      </div>

      <p className="text-gray-800 font-medium leading-relaxed mb-4 group-hover:text-primary-700 transition-colors pr-6">
        {memory.summary}
      </p>

      <div className="flex flex-wrap gap-2">
        {memory.tags.map(tag => (
          <span key={tag} className="inline-flex items-center gap-1 text-xs text-gray-500 bg-gray-50 px-2 py-1 rounded-md border border-gray-100">
            <Tag size={10} />
            {tag}
          </span>
        ))}
      </div>

      <button
        onClick={(e) => {
          e.stopPropagation();
          onDelete(memory.id);
        }}
        className="absolute bottom-4 right-4 p-1.5 text-gray-300 hover:text-red-500 hover:bg-red-50 rounded-lg opacity-0 group-hover:opacity-100 transition-all"
        title="Delete Memory"
      >
        <Trash2 size={16} />
      </button>
    </div>
  );
};

export default MemoryCard;
