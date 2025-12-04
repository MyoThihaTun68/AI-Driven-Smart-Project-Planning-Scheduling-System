
import React from 'react';
import { Scissors, ArrowRight } from 'lucide-react';

interface MicroBreakerModalProps {
  isOpen: boolean;
  originalTaskTitle: string;
  isThinking: boolean;
  onClose: () => void;
}

const MicroBreakerModal: React.FC<MicroBreakerModalProps> = ({ isOpen, originalTaskTitle, isThinking, onClose }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm transition-opacity">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md p-8 m-4 relative animate-in zoom-in-95 duration-200">
        
        <div className="flex flex-col items-center text-center space-y-4">
            <div className="w-16 h-16 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mb-2">
                <Scissors size={32} />
            </div>

            <h2 className="text-2xl font-bold text-gray-900">Breaking it Down...</h2>
            
            <div className="w-full bg-gray-50 p-4 rounded-xl border border-gray-100 text-gray-500 text-sm">
                "{originalTaskTitle}"
            </div>

            <div className="flex flex-col items-center gap-2 text-gray-400 py-4">
                <ArrowRight className="rotate-90" />
            </div>

            {isThinking ? (
                 <div className="flex items-center gap-3 text-emerald-600 font-medium animate-pulse">
                    <div className="w-2 h-2 bg-emerald-600 rounded-full animate-bounce" style={{ animationDelay: '0ms' }}/>
                    <div className="w-2 h-2 bg-emerald-600 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}/>
                    <div className="w-2 h-2 bg-emerald-600 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}/>
                    Finding a 2-minute entry point
                 </div>
            ) : (
                <p className="text-gray-500">Ready to start small.</p>
            )}
        </div>
      </div>
    </div>
  );
};

export default MicroBreakerModal;
