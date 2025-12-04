
import React, { useState } from 'react';
import { Upload, FileText, Loader2, CheckCircle2, AlertCircle, Send, Calendar, Clock } from 'lucide-react';
import { n8nService } from '../services/n8nService';

interface ProjectUploaderProps {
    userId: string;
    onSuccess?: () => void;
}

const ProjectUploader: React.FC<ProjectUploaderProps> = ({ userId, onSuccess }) => {
    const [title, setTitle] = useState('');
    const [startDate, setStartDate] = useState('');
    const [duration, setDuration] = useState(1);
    const [file, setFile] = useState<File | null>(null);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [status, setStatus] = useState<'idle' | 'success' | 'error'>('idle');
    const [message, setMessage] = useState('');

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            setFile(e.target.files[0]);
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        if (!title.trim() || !startDate || duration < 1) {
            setStatus('error');
            setMessage('Please fill in all required fields');
            return;
        }

        setIsSubmitting(true);
        setStatus('idle');
        setMessage('');

        try {
            let fileData = undefined;

            if (file) {
                // Read file as base64
                const reader = new FileReader();
                const fileContent = await new Promise<string>((resolve, reject) => {
                    reader.onload = () => resolve(reader.result as string);
                    reader.onerror = reject;
                    reader.readAsDataURL(file);
                });

                fileData = {
                    name: file.name,
                    content: fileContent,
                    type: file.type,
                };
            }

            // Calculate end date based on duration
            const start = new Date(startDate);
            const end = new Date(start);
            end.setDate(start.getDate() + duration);
            const calculatedEndDate = end.toISOString();

            await n8nService.submitProject(userId, title, startDate, calculatedEndDate, fileData);

            setStatus('success');
            setMessage(`🎉 Project submitted! AI is generating your tasks and adding them to Google Calendar. This will take approximately ${Math.ceil(duration * 0.5)} minutes. You can close this and check back later!`);
            setTitle('');
            setStartDate('');
            setDuration(1);
            setFile(null);

            if (onSuccess) {
                setTimeout(onSuccess, 3000);
            }
        } catch (error) {
            console.error('Error submitting project:', error);
            setStatus('error');
            setMessage('Failed to submit project. Please try again.');
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
            <div className="flex items-center gap-3 mb-6">
                <div className="p-2 bg-purple-50 text-purple-600 rounded-lg">
                    <Upload size={20} />
                </div>
                <div>
                    <h3 className="font-bold text-gray-900">AI Project Planner</h3>
                    <p className="text-xs text-gray-500">Upload or describe your project to generate tasks</p>
                </div>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
                {/* Title Input */}
                <div className="space-y-2">
                    <label className="text-sm font-semibold text-gray-700">Project Title *</label>
                    <input
                        type="text"
                        value={title}
                        onChange={(e) => setTitle(e.target.value)}
                        placeholder="e.g., Build a Mobile App"
                        className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none text-gray-900 placeholder:text-gray-400"
                        disabled={isSubmitting}
                    />
                </div>

                {/* Date Range Inputs */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                        <label className="text-sm font-semibold text-gray-700 flex items-center gap-2">
                            <Calendar size={16} />
                            Start Date *
                        </label>
                        <input
                            type="datetime-local"
                            value={startDate}
                            onChange={(e) => setStartDate(e.target.value)}
                            className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none text-gray-900"
                            disabled={isSubmitting}
                        />
                    </div>
                    <div className="space-y-2">
                        <label className="text-sm font-semibold text-gray-700 flex items-center gap-2">
                            <Clock size={16} />
                            Duration (Days) *
                        </label>
                        <input
                            type="number"
                            min="1"
                            value={duration}
                            onChange={(e) => setDuration(Math.max(1, parseInt(e.target.value) || 1))}
                            className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none text-gray-900"
                            disabled={isSubmitting}
                        />
                    </div>
                </div>

                {/* File Upload */}
                <div className="space-y-2">
                    <label className="text-sm font-semibold text-gray-700">Attach File (Optional)</label>
                    <div className="relative">
                        <input
                            type="file"
                            onChange={handleFileChange}
                            accept=".txt,.pdf,.doc,.docx,.md"
                            className="hidden"
                            id="file-upload"
                            disabled={isSubmitting}
                        />
                        <label
                            htmlFor="file-upload"
                            className={`flex items-center justify-center gap-2 w-full px-4 py-3 bg-gray-50 border-2 border-dashed border-gray-200 rounded-xl cursor-pointer hover:bg-gray-100 transition-colors ${isSubmitting ? 'opacity-50 cursor-not-allowed' : ''
                                }`}
                        >
                            <FileText size={18} className="text-gray-400" />
                            <span className="text-sm text-gray-600">
                                {file ? file.name : 'Click to upload document'}
                            </span>
                        </label>
                    </div>
                    <p className="text-xs text-gray-400">Supported: TXT, PDF, DOC, DOCX, MD</p>
                </div>

                {/* Status Message */}
                {status !== 'idle' && (
                    <div
                        className={`flex items-start gap-3 p-4 rounded-xl ${status === 'success'
                            ? 'bg-emerald-50 border border-emerald-200'
                            : 'bg-red-50 border border-red-200'
                            }`}
                    >
                        {status === 'success' ? (
                            <CheckCircle2 size={20} className="text-emerald-600 mt-0.5" />
                        ) : (
                            <AlertCircle size={20} className="text-red-600 mt-0.5" />
                        )}
                        <div>
                            <p
                                className={`text-sm font-semibold ${status === 'success' ? 'text-emerald-900' : 'text-red-900'
                                    }`}
                            >
                                {status === 'success' ? 'Success!' : 'Error'}
                            </p>
                            <p
                                className={`text-sm ${status === 'success' ? 'text-emerald-700' : 'text-red-700'
                                    }`}
                            >
                                {message}
                            </p>
                        </div>
                    </div>
                )}

                {/* Submit Button */}
                <button
                    type="submit"
                    disabled={isSubmitting}
                    className="w-full bg-purple-600 hover:bg-purple-700 text-white font-bold py-3.5 rounded-xl shadow-lg shadow-purple-600/20 transition-all flex items-center justify-center gap-2 disabled:opacity-70 disabled:cursor-not-allowed"
                >
                    {isSubmitting ? (
                        <>
                            <Loader2 size={20} className="animate-spin" />
                            Processing...
                        </>
                    ) : (
                        <>
                            <Send size={18} />
                            Generate Tasks & Schedule
                        </>
                    )}
                </button>
            </form>
        </div>
    );
};

export default ProjectUploader;
