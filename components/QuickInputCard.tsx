
import React, { useState, useRef } from 'react';
import { UserContext } from '../types';
import { Clock, Battery, Zap, ArrowRight, Sparkles, Upload, FileText, X } from 'lucide-react';

interface QuickInputCardProps {
  onSubmit: (context: UserContext) => void;
  isLoading: boolean;
}

const TIME_OPTIONS = [
  { label: '10 Minutes', value: '10 min' },
  { label: '30 Minutes', value: '30 min' },
  { label: '1 Hour', value: '1 hour' },
  { label: '2 Hours', value: '2 hours' },
  { label: '4 Hours', value: '4 hours' },
  { label: '1 Day', value: '1 day' },
  { label: '1 Week', value: '1 week' },
  { label: '1 Month', value: '1 month' },
];

const QuickInputCard: React.FC<QuickInputCardProps> = ({ onSubmit, isLoading }) => {
  const [time, setTime] = useState<string>('30 min');
  const [energy, setEnergy] = useState<'Low' | 'Medium' | 'High'>('Medium');
  const [context, setContext] = useState('');
  const [selectedFile, setSelectedFile] = useState<{name: string, mimeType: string, data: string} | undefined>(undefined);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleSubmit = () => {
    onSubmit({
      timeAvailable: time,
      energyLevel: energy,
      additionalContext: context,
      file: selectedFile
    });
    setContext(''); // Clear text after submit
    setSelectedFile(undefined); // Clear file
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const base64String = event.target?.result as string;
      // Remove data URL prefix (e.g., "data:application/pdf;base64,")
      const base64Data = base64String.split(',')[1];
      
      setSelectedFile({
        name: file.name,
        mimeType: file.type,
        data: base64Data
      });
    };
    reader.readAsDataURL(file);
  };

  return (
    <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 flex flex-col h-full">
      <div className="flex items-center gap-2 mb-4">
        <div className="p-2 bg-indigo-50 text-indigo-600 rounded-lg">
           <Sparkles size={20} />
        </div>
        <h3 className="font-bold text-gray-900">Update Context</h3>
      </div>

      <div className="space-y-5 flex-1">
        {/* Time Selection */}
        <div className="space-y-2">
            <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider flex items-center gap-1">
                <Clock size={12} /> Time Available
            </label>
            <div className="relative">
              <select 
                value={time}
                onChange={(e) => setTime(e.target.value)}
                className="w-full appearance-none bg-gray-50 border border-gray-100 text-gray-700 py-3 px-4 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none font-medium cursor-pointer"
              >
                {TIME_OPTIONS.map(opt => (
                  <option key={opt.value} value={opt.value}>{opt.label}</option>
                ))}
              </select>
              <div className="absolute inset-y-0 right-0 flex items-center px-4 pointer-events-none text-gray-500">
                <svg className="w-4 h-4 fill-current" viewBox="0 0 20 20"><path d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z"/></svg>
              </div>
            </div>
        </div>

        {/* Energy Selection */}
        <div className="space-y-2">
            <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider flex items-center gap-1">
                <Battery size={12} /> Energy Level
            </label>
            <div className="flex gap-2">
                {(['Low', 'Medium', 'High'] as const).map((lvl) => (
                    <button
                        key={lvl}
                        onClick={() => setEnergy(lvl)}
                        className={`flex-1 py-2 rounded-lg text-xs font-medium transition-all flex items-center justify-center gap-1 ${
                            energy === lvl 
                            ? 'bg-indigo-600 text-white shadow-md shadow-indigo-200' 
                            : 'bg-gray-50 text-gray-600 hover:bg-gray-100'
                        }`}
                    >
                        {lvl === 'Low' && <Battery size={10} />}
                        {lvl === 'Medium' && <Zap size={10} />}
                        {lvl === 'High' && <Zap size={10} fill="currentColor" />}
                        {lvl}
                    </button>
                ))}
            </div>
        </div>

        {/* Text Input */}
        <div className="space-y-2">
            <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider">
                What's focusing you?
            </label>
            <input 
                type="text"
                value={context}
                onChange={(e) => setContext(e.target.value)}
                placeholder="e.g., Prepare for meeting..."
                className="w-full px-4 py-3 bg-gray-50 border border-gray-100 rounded-xl text-sm focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none transition-all"
                onKeyDown={(e) => e.key === 'Enter' && handleSubmit()}
            />
        </div>

        {/* File Upload */}
        <div className="space-y-2">
          <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider flex items-center gap-1">
            <FileText size={12} /> Attach Report (PDF/Word)
          </label>
          
          <input 
            type="file" 
            ref={fileInputRef}
            onChange={handleFileChange}
            accept=".pdf,.doc,.docx,.txt"
            className="hidden"
          />
          
          {selectedFile ? (
            <div className="flex items-center justify-between p-3 bg-indigo-50 border border-indigo-100 rounded-xl text-indigo-700">
              <div className="flex items-center gap-2 truncate">
                <FileText size={16} className="shrink-0" />
                <span className="text-xs font-medium truncate max-w-[150px]">{selectedFile.name}</span>
              </div>
              <button 
                onClick={() => { setSelectedFile(undefined); if(fileInputRef.current) fileInputRef.current.value = ''; }}
                className="p-1 hover:bg-indigo-100 rounded-full transition-colors"
              >
                <X size={14} />
              </button>
            </div>
          ) : (
            <button 
              onClick={() => fileInputRef.current?.click()}
              className="w-full py-3 border border-dashed border-gray-300 rounded-xl text-gray-500 text-xs font-medium hover:border-indigo-400 hover:text-indigo-600 hover:bg-indigo-50 transition-all flex items-center justify-center gap-2"
            >
              <Upload size={14} />
              Click to upload document
            </button>
          )}
        </div>
      </div>

      <button
        onClick={handleSubmit}
        disabled={isLoading}
        className="mt-6 w-full py-3 bg-gray-900 hover:bg-black text-white rounded-xl font-semibold shadow-lg transition-all disabled:opacity-70 flex items-center justify-center gap-2"
      >
        {isLoading ? 'Thinking...' : 'Generate Action'}
        {!isLoading && <ArrowRight size={16} />}
      </button>
    </div>
  );
};

export default QuickInputCard;
