import React, { useState } from 'react';
import { Tone } from '../types';
import { rewriteMessage } from '../services/geminiService';
import { Wand2, Copy, Check, Info, AlertCircle } from 'lucide-react';

const tones: Tone[] = ['Professional', 'Friendly', 'Firm', 'Polite', 'Apologetic'];

const Rewriter: React.FC = () => {
  const [input, setInput] = useState('');
  const [output, setOutput] = useState('');
  const [activeTone, setActiveTone] = useState<Tone>('Professional');
  const [isLoading, setIsLoading] = useState(false);
  const [copied, setCopied] = useState(false);

  const handleRewrite = async () => {
    if (!input.trim()) return;
    setIsLoading(true);
    const result = await rewriteMessage(input, activeTone);
    setOutput(result);
    setIsLoading(false);
  };

  const copyToClipboard = () => {
    if (!output) return;
    navigator.clipboard.writeText(output);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const getConsequencePreview = (tone: Tone) => {
    switch (tone) {
      case 'Professional': return "This sounds formal and objective. Good for official business, but may feel distant.";
      case 'Friendly': return "This sounds warm and approachable. Great for building rapport, but less authoritative.";
      case 'Firm': return "This sounds authoritative and direct. The recipient may feel rushed or pressured.";
      case 'Polite': return "This sounds respectful and soft. Good for requests, but may lack urgency.";
      case 'Apologetic': return "This sounds sincere and humble. Good for de-escalation, but can sound weak if overused.";
      default: return "";
    }
  };

  return (
    <div className="max-w-6xl mx-auto space-y-8 pb-10">
      <div>
        <h2 className="text-3xl font-extrabold text-gray-900 tracking-tight">Tone-Aware Message Rewriting</h2>
        <p className="text-gray-500 mt-2 text-lg">Refine your communication with the perfect tone, powered by AI.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Left Column: Input Card */}
        <div className="bg-white rounded-3xl p-6 shadow-sm border border-gray-100 flex flex-col h-full">
          <label className="block text-sm font-semibold text-gray-700 mb-4">Original message</label>
          <div className="flex-1 mb-6">
            <textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Type or paste your message here..."
              className="w-full h-full min-h-[250px] p-4 bg-gray-50 border border-gray-200 rounded-2xl focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none resize-none text-gray-700 placeholder:text-gray-400 text-base leading-relaxed transition-all"
            />
          </div>
          <button
            onClick={handleRewrite}
            disabled={isLoading || !input}
            className="w-full py-4 bg-primary-600 hover:bg-primary-700 text-white rounded-xl font-bold text-lg shadow-lg shadow-primary-500/20 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
          >
            {isLoading ? (
              <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
            ) : (
              <Wand2 size={20} />
            )}
            {isLoading ? 'Rewriting...' : 'Rewrite Message'}
          </button>
        </div>

        {/* Right Column: Output Card */}
        <div className="bg-white rounded-3xl p-6 shadow-sm border border-gray-100 flex flex-col h-full relative">
          <div className="flex justify-between items-center mb-4">
            <label className="block text-sm font-semibold text-gray-700">AI-rewritten message</label>
            {output && (
              <button
                onClick={copyToClipboard}
                className="text-gray-400 hover:text-primary-600 transition-colors"
                title="Copy"
              >
                {copied ? <Check size={18} /> : <Copy size={18} />}
              </button>
            )}
          </div>
          
          <div className="flex-1 mb-6 relative">
            <textarea
              readOnly
              value={output}
              placeholder="Your rewritten message will appear here."
              className="w-full h-full min-h-[200px] p-4 bg-gray-50/50 border border-gray-100 rounded-2xl focus:outline-none resize-none text-gray-800 placeholder:text-gray-300 text-base leading-relaxed"
            />
          </div>

          {/* Info Blocks */}
          <div className="space-y-4">
            <div className="bg-blue-50 text-blue-800 p-4 rounded-xl flex items-start gap-3 text-sm leading-relaxed">
              <Info size={18} className="shrink-0 mt-0.5" />
              <span>
                Adjusted wording to sound more <strong>{activeTone.toLowerCase()}</strong> while keeping intent.
              </span>
            </div>

            <div className="bg-yellow-50 border border-yellow-100 text-yellow-900 p-4 rounded-xl">
               <div className="flex items-center gap-2 font-bold text-yellow-800 mb-1 text-sm">
                  <AlertCircle size={16} />
                  Message Consequence Preview
               </div>
               <p className="text-sm opacity-90 pl-6">
                 {getConsequencePreview(activeTone)}
               </p>
            </div>
          </div>
        </div>
      </div>

      {/* Tone Selection Section */}
      <div className="pt-2">
        <label className="block text-lg font-bold text-gray-900 mb-4">Choose a tone</label>
        <div className="flex flex-wrap gap-3">
          {tones.map((tone) => (
            <button
              key={tone}
              onClick={() => setActiveTone(tone)}
              className={`px-6 py-2.5 rounded-full text-sm font-medium transition-all border ${
                activeTone === tone
                  ? 'bg-primary-600 text-white border-primary-600 shadow-md'
                  : 'bg-white text-gray-600 border-gray-200 hover:border-gray-300 hover:bg-gray-50'
              }`}
            >
              {tone}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Rewriter;