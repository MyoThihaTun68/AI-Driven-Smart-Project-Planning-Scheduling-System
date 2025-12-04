import React, { useState, useEffect } from 'react';
import { Plus, Trash2, Pin, Search, Edit2, Check, X } from 'lucide-react';
import { supabase } from '../services/supabaseClient';

interface Note {
    id: string;
    user_id: string;
    title: string | null;
    content: string;
    color: string;
    is_pinned: boolean;
    created_at: string;
    updated_at: string;
}

const COLORS = [
    { name: 'Yellow', value: '#fef3c7', hover: '#fde68a' },
    { name: 'Pink', value: '#fce7f3', hover: '#fbcfe8' },
    { name: 'Blue', value: '#dbeafe', hover: '#bfdbfe' },
    { name: 'Green', value: '#d1fae5', hover: '#a7f3d0' },
    { name: 'Purple', value: '#e9d5ff', hover: '#d8b4fe' },
    { name: 'Orange', value: '#fed7aa', hover: '#fdba74' },
];

const QuickNotes: React.FC = () => {
    const [notes, setNotes] = useState<Note[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState('');
    const [isCreating, setIsCreating] = useState(false);
    const [editingId, setEditingId] = useState<string | null>(null);

    // New note form state
    const [newNote, setNewNote] = useState({
        title: '',
        content: '',
        color: COLORS[0].value
    });

    useEffect(() => {
        loadNotes();
    }, []);

    const loadNotes = async () => {
        setIsLoading(true);
        try {
            const { data: { user } } = await supabase.auth.getUser();
            if (!user) return;

            const { data, error } = await supabase
                .from('notes')
                .select('*')
                .eq('user_id', user.id)
                .order('is_pinned', { ascending: false })
                .order('updated_at', { ascending: false });

            if (error) throw error;
            setNotes(data || []);
        } catch (error) {
            console.error('Error loading notes:', error);
        } finally {
            setIsLoading(false);
        }
    };

    const handleCreateNote = async () => {
        if (!newNote.content.trim()) return;

        try {
            const { data: { user } } = await supabase.auth.getUser();
            if (!user) return;

            const { error } = await supabase.from('notes').insert({
                user_id: user.id,
                title: newNote.title.trim() || null,
                content: newNote.content.trim(),
                color: newNote.color,
                is_pinned: false
            });

            if (error) throw error;

            setNewNote({ title: '', content: '', color: COLORS[0].value });
            setIsCreating(false);
            await loadNotes();
        } catch (error) {
            console.error('Error creating note:', error);
        }
    };

    const handleUpdateNote = async (id: string, updates: Partial<Note>) => {
        try {
            const { error } = await supabase
                .from('notes')
                .update({ ...updates, updated_at: new Date().toISOString() })
                .eq('id', id);

            if (error) throw error;
            await loadNotes();
        } catch (error) {
            console.error('Error updating note:', error);
        }
    };

    const handleDeleteNote = async (id: string) => {
        if (!confirm('Delete this note?')) return;

        try {
            const { error } = await supabase.from('notes').delete().eq('id', id);
            if (error) throw error;
            await loadNotes();
        } catch (error) {
            console.error('Error deleting note:', error);
        }
    };

    const handleTogglePin = async (note: Note) => {
        await handleUpdateNote(note.id, { is_pinned: !note.is_pinned });
    };

    const filteredNotes = notes.filter(note =>
        note.content.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (note.title && note.title.toLowerCase().includes(searchQuery.toLowerCase()))
    );

    return (
        <div className="max-w-7xl mx-auto space-y-6 animate-in fade-in duration-300">
            {/* Header */}
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div>
                    <h2 className="text-3xl font-extrabold text-gray-900 tracking-tight">Quick Notes</h2>
                    <p className="text-gray-500 mt-2">Capture your thoughts instantly</p>
                </div>
                <button
                    onClick={() => setIsCreating(true)}
                    className="flex items-center gap-2 bg-primary-600 hover:bg-primary-700 text-white px-5 py-2.5 rounded-xl font-semibold shadow-lg shadow-primary-500/20 transition-all"
                >
                    <Plus size={18} />
                    New Note
                </button>
            </div>

            {/* Search Bar */}
            <div className="relative">
                <Search size={20} className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400" />
                <input
                    type="text"
                    placeholder="Search notes..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full pl-12 pr-4 py-3 bg-white border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none transition-all"
                />
            </div>

            {/* Create Note Modal */}
            {isCreating && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
                    <div className="bg-white rounded-2xl p-6 max-w-2xl w-full shadow-2xl">
                        <div className="flex justify-between items-center mb-4">
                            <h3 className="text-xl font-bold text-gray-900">Create New Note</h3>
                            <button
                                onClick={() => setIsCreating(false)}
                                className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                            >
                                <X size={20} />
                            </button>
                        </div>

                        <div className="space-y-4">
                            <input
                                type="text"
                                placeholder="Title (optional)"
                                value={newNote.title}
                                onChange={(e) => setNewNote({ ...newNote, title: e.target.value })}
                                className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none"
                            />

                            <textarea
                                placeholder="Write your note..."
                                value={newNote.content}
                                onChange={(e) => setNewNote({ ...newNote, content: e.target.value })}
                                rows={6}
                                className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none resize-none"
                                autoFocus
                            />

                            <div>
                                <label className="text-sm font-semibold text-gray-700 mb-2 block">Color</label>
                                <div className="flex gap-2">
                                    {COLORS.map((color) => (
                                        <button
                                            key={color.value}
                                            onClick={() => setNewNote({ ...newNote, color: color.value })}
                                            className={`w-10 h-10 rounded-lg border-2 transition-all ${newNote.color === color.value ? 'border-gray-900 scale-110' : 'border-transparent'
                                                }`}
                                            style={{ backgroundColor: color.value }}
                                            title={color.name}
                                        />
                                    ))}
                                </div>
                            </div>

                            <div className="flex gap-3 pt-4">
                                <button
                                    onClick={handleCreateNote}
                                    disabled={!newNote.content.trim()}
                                    className="flex-1 bg-primary-600 hover:bg-primary-700 text-white py-3 rounded-xl font-semibold transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                                >
                                    Create Note
                                </button>
                                <button
                                    onClick={() => setIsCreating(false)}
                                    className="px-6 bg-gray-100 hover:bg-gray-200 text-gray-700 py-3 rounded-xl font-semibold transition-all"
                                >
                                    Cancel
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* Notes Grid */}
            {isLoading ? (
                <div className="text-center py-12">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mx-auto"></div>
                </div>
            ) : filteredNotes.length === 0 ? (
                <div className="text-center py-20 bg-white rounded-2xl border border-dashed border-gray-200">
                    <div className="w-16 h-16 bg-gray-50 rounded-full flex items-center justify-center mx-auto mb-4">
                        <Edit2 size={32} className="text-gray-400" />
                    </div>
                    <h3 className="text-lg font-semibold text-gray-900 mb-2">
                        {searchQuery ? 'No notes found' : 'No notes yet'}
                    </h3>
                    <p className="text-gray-500 mb-6">
                        {searchQuery ? 'Try a different search term' : 'Create your first note to get started'}
                    </p>
                    {!searchQuery && (
                        <button
                            onClick={() => setIsCreating(true)}
                            className="inline-flex items-center gap-2 bg-primary-600 hover:bg-primary-700 text-white px-5 py-2.5 rounded-xl font-semibold shadow-lg transition-all"
                        >
                            <Plus size={18} />
                            Create Note
                        </button>
                    )}
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                    {filteredNotes.map((note) => (
                        <div
                            key={note.id}
                            className="group relative p-5 rounded-2xl border border-gray-200 shadow-sm hover:shadow-lg transition-all duration-200"
                            style={{ backgroundColor: note.color }}
                        >
                            {/* Pin Button */}
                            <button
                                onClick={() => handleTogglePin(note)}
                                className={`absolute top-3 right-3 p-1.5 rounded-lg transition-all ${note.is_pinned
                                    ? 'bg-gray-900 text-white'
                                    : 'bg-white/50 text-gray-600 opacity-0 group-hover:opacity-100'
                                    }`}
                            >
                                <Pin size={14} fill={note.is_pinned ? 'currentColor' : 'none'} />
                            </button>

                            {/* Title */}
                            {note.title && (
                                <h4 className="font-bold text-gray-900 mb-2 pr-8 line-clamp-1">{note.title}</h4>
                            )}

                            {/* Content */}
                            <p className="text-gray-700 text-sm leading-relaxed whitespace-pre-wrap line-clamp-6 mb-4">
                                {note.content}
                            </p>

                            {/* Footer */}
                            <div className="flex items-center justify-between pt-3 border-t border-gray-900/10">
                                <span className="text-xs text-gray-500">
                                    {new Date(note.updated_at).toLocaleDateString()}
                                </span>
                                <button
                                    onClick={() => handleDeleteNote(note.id)}
                                    className="p-1.5 hover:bg-red-100 text-gray-600 hover:text-red-600 rounded-lg transition-all opacity-0 group-hover:opacity-100"
                                >
                                    <Trash2 size={14} />
                                </button>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

export default QuickNotes;
