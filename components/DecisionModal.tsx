
import React, { useState, useRef } from 'react';
import { X, Battery, Clock, Zap, Upload, FileText } from 'lucide-react';
import { UserContext } from '../types';

interface DecisionModalProps {
  isOpen: boolean;
  onClose: () => void;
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

const DecisionModal: React.FC<DecisionModalProps> = ({ isOpen, onClose, onSubmit, isLoading }) => {
  const [time, setTime] = useState<string>('30 min');
  const [energy, setEnergy] = useState<'Low' | 'Medium' | 'High'>('Medium');
  const [context, setContext] = useState('');
  const [selectedFile, setSelectedFile] = useState<{name: string, mimeType: string, data: string} | undefined>(undefined);
  const fileInputRef = useRef<HTMLInputElement>(null);

  if (!isOpen) return null;

  const handleSubmit = () => {
    onSubmit({
      timeAvailable: time,
      energyLevel: energy,
      additionalContext: context,
      file: selectedFile
    });
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const base64String = event.target?.result as string;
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
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm transition-opacity">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg p-6 m-4 relative animate-in fade-in zoom-in duration-200 overflow-y-auto max-h-[90vh]">
        <button 
          onClick={onClose}
          className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 transition-colors"
        >
          <X size={20} />
        </button>

        <h2 className="text-2xl font-bold text-gray-800 mb-2">What should I do now?</h2>
        <p className="text-gray-500 mb-6">Tell me a bit about your current state.</p>

        <div className="space-y-6">
          {/* Time Selector */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2 flex items-center gap-2">
              <Clock size={16} /> Time Available
            </label>
            <div className="relative">
              <select 
                value={time}
                onChange={(e) => setTime(e.target.value)}
                className="w-full appearance-none bg-gray-50 border border-gray-200 hover:bg-gray-100 text-gray-700 py-3 px-4 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none font-medium cursor-pointer"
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

          {/* Energy Selector */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2 flex items-center gap-2">
              <Battery size={16} /> Energy Level
            </label>
            <div className="grid grid-cols-3 gap-3">
              {(['Low', 'Medium', 'High'] as const).map((lvl) => (
                <button
                  key={lvl}
                  onClick={() => setEnergy(lvl)}
                  className={`py-2 px-4 rounded-lg text-sm font-medium transition-all flex items-center justify-center gap-2 ${
                    energy === lvl
                      ? 'bg-primary-50 text-primary-700 border-2 border-primary-500'
                      : 'bg-white text-gray-600 border border-gray-200 hover:border-gray-300'
                  }`}
                >
                   {lvl === 'Low' && <Battery size={14} className="opacity-50" />}
                   {lvl === 'Medium' && <Zap size={14} className="opacity-70" />}
                   {lvl === 'High' && <Zap size={14} fill="currentColor" />}
                   {lvl}
                </button>
              ))}
            </div>
          </div>

          {/* Context Input */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Add context (optional)
            </label>
            <textarea
              value={context}
              onChange={(e) => setContext(e.target.value)}
              placeholder="e.g., 'need to prep for the team meeting' or 'feeling distracted'"
              className="w-full p-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none text-sm text-gray-700 placeholder:text-gray-400 min-h-[80px]"
            />
          </div>

          {/* File Upload */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2 flex items-center gap-2">
              <FileText size={16} /> Attachments
            </label>
            <input 
              type="file" 
              ref={fileInputRef}
              onChange={handleFileChange}
              accept=".pdf,.doc,.docx,.txt"
              className="hidden"
            />
            
            {selectedFile ? (
              <div className="flex items-center justify-between p-3 bg-primary-50 border border-primary-100 rounded-xl text-primary-700">
                <div className="flex items-center gap-2">
                  <FileText size={18} />
                  <span className="text-sm font-medium truncate max-w-[250px]">{selectedFile.name}</span>
                </div>
                <button 
                  onClick={() => { setSelectedFile(undefined); if(fileInputRef.current) fileInputRef.current.value = ''; }}
                  className="p-1.5 hover:bg-primary-100 rounded-full transition-colors"
                >
                  <X size={16} />
                </button>
              </div>
            ) : (
              <button 
                onClick={() => fileInputRef.current?.click()}
                className="w-full py-4 border border-dashed border-gray-300 rounded-xl text-gray-500 text-sm font-medium hover:border-primary-400 hover:text-primary-600 hover:bg-primary-50 transition-all flex items-center justify-center gap-2"
              >
                <Upload size={18} />
                Upload Report or Document
              </button>
            )}
          </div>

          <button
            onClick={handleSubmit}
            disabled={isLoading}
            className="w-full py-3 bg-primary-600 hover:bg-primary-700 text-white rounded-xl font-semibold shadow-lg shadow-primary-500/30 transition-all disabled:opacity-70 flex items-center justify-center gap-2"
          >
            {isLoading ? (
              <>
                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                Thinking...
              </>
            ) : (
              'Get My Next Action'
            )}
          </button>
        </div>
      </div>
    </div>
  );
};

export default DecisionModal;
