import React from 'react';
import { Rule } from '../types';
import { Clock, Trash2 } from 'lucide-react';

interface RuleItemProps {
  rule: Rule;
  onToggle: (id: string) => void;
  onDelete: (id: string) => void;
}

const RuleItem: React.FC<RuleItemProps> = ({ rule, onToggle, onDelete }) => {
  return (
    <div className="group flex items-center justify-between p-6 bg-white rounded-2xl shadow-sm border border-gray-100 hover:shadow-md transition-all">
      <div className="flex items-center gap-4 flex-1">
        {/* Icon */}
        <div className="w-10 h-10 rounded-full bg-blue-50 flex items-center justify-center shrink-0 text-blue-500">
          <Clock size={20} />
        </div>

        {/* Description */}
        <h3 className="font-medium text-gray-900 text-base">
          {rule.description}
        </h3>
      </div>

      <div className="flex items-center gap-3">
        {/* Delete Button */}
        <button
          onClick={() => onDelete(rule.id)}
          className="opacity-0 group-hover:opacity-100 p-2 rounded-lg text-gray-400 hover:text-red-600 hover:bg-red-50 transition-all"
          title="Delete rule"
        >
          <Trash2 size={18} />
        </button>

        {/* Status Text */}
        <span className={`text-sm font-medium ${rule.isEnabled ? 'text-green-500' : 'text-gray-400'}`}>
          {rule.isEnabled ? 'Active' : 'Inactive'}
        </span>

        {/* Toggle Switch */}
        <button
          onClick={() => onToggle(rule.id)}
          className={`relative inline-flex h-7 w-12 items-center rounded-full transition-colors focus:outline-none ${rule.isEnabled ? 'bg-purple-600' : 'bg-gray-200'
            }`}
        >
          <span
            className={`inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${rule.isEnabled ? 'translate-x-6' : 'translate-x-1'
              }`}
          />
        </button>
      </div>
    </div>
  );
};

export default RuleItem;