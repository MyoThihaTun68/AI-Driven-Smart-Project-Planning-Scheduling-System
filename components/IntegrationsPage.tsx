import React, { useState, useEffect } from 'react';
import { Integration } from '../types';
import { Calendar, Slack, FileText, Mail, Github, CheckCircle2, XCircle, RefreshCw, AlertCircle } from 'lucide-react';
import {
    initGoogleAPI,
    authenticateGoogle,
    signOutGoogle,
    isGoogleAuthenticated,
    saveGoogleTokens,
    getUserGoogleTokens,
    deleteGoogleTokens
} from '../services/googleCalendarService';
import { supabase } from '../services/supabaseClient';

const IntegrationsPage: React.FC = () => {
    const [isGoogleConnected, setIsGoogleConnected] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [lastSynced, setLastSynced] = useState<string | undefined>(undefined);

    useEffect(() => {
        const checkConnection = async () => {
            // Check Supabase for existing connection (skip Google API init to avoid errors)
            try {
                const { data: { user } } = await supabase.auth.getUser();
                console.log('[Integrations] Current user:', user?.id);

                if (user) {
                    const tokens = await getUserGoogleTokens(user.id);
                    console.log('[Integrations] Checked Google Tokens for user:', user.id, tokens);

                    if (tokens) {
                        setIsGoogleConnected(true);
                        // Format the last updated date
                        const date = new Date(tokens.updated_at);
                        setLastSynced(date.toLocaleDateString() + ' ' + date.toLocaleTimeString());
                        console.log('[Integrations] ✅ Connection found - button should show DISCONNECT');
                    } else {
                        console.log('[Integrations] ❌ No tokens found - button should show CONNECT');
                    }
                } else {
                    console.log('[Integrations] ⚠️ No user logged in.');
                }
            } catch (err) {
                console.error('[Integrations] Failed to check connection status:', err);
            }
        };

        checkConnection();
    }, []);

    const handleGoogleConnect = async () => {
        setIsLoading(true);
        setError(null);

        try {
            // Initialize Google API first
            await initGoogleAPI();

            // Then authenticate
            await authenticateGoogle();

            // Get the token and user info to save to Supabase
            const token = (window as any).gapi.client.getToken();
            const { data: { user } } = await supabase.auth.getUser();

            if (user && token) {
                await saveGoogleTokens(user.id, {
                    access_token: token.access_token,
                    refresh_token: token.refresh_token, // Note: Might be null if not first auth
                    expiry_date: token.expiry_date,
                    email: user.email
                });
            }

            setIsGoogleConnected(true);
            setLastSynced('Just now');
        } catch (err: any) {
            console.error('Google authentication failed:', err);
            setError('Failed to connect to Google Calendar. Please try again.');
        } finally {
            setIsLoading(false);
        }
    };

    const handleGoogleDisconnect = async () => {
        setIsLoading(true);
        try {
            const { data: { user } } = await supabase.auth.getUser();

            // Delete tokens from Supabase first
            if (user) {
                await deleteGoogleTokens(user.id);
                console.log('[Integrations] ✅ Tokens deleted from Supabase.');
            }

            // Then sign out from Google API
            signOutGoogle();

            // Update UI state
            setIsGoogleConnected(false);
            setLastSynced(undefined);
            setError(null);

            console.log('[Integrations] ✅ Successfully disconnected from Google Calendar');
        } catch (error) {
            console.error('[Integrations] ❌ Error disconnecting:', error);
            setError('Failed to disconnect. Please try again.');
        } finally {
            setIsLoading(false);
        }
    };

    const integrations: Integration[] = [
        {
            id: '1',
            name: 'Google Calendar',
            icon: 'calendar',
            description: 'Sync your schedule to find deep work gaps automatically and import events to your smart schedule.',
            isConnected: isGoogleConnected,
            lastSynced: lastSynced,
        },
        {
            id: '2',
            name: 'Slack',
            icon: 'slack',
            description: 'Analyze conversations to identify urgent tasks and context. (Coming Soon)',
            isConnected: false,
        },
        {
            id: '3',
            name: 'Notion',
            icon: 'notion',
            description: 'Import your project roadmaps and task lists. (Coming Soon)',
            isConnected: false,
        },
        {
            id: '4',
            name: 'Gmail',
            icon: 'mail',
            description: 'Draft replies and summarize long threads. (Coming Soon)',
            isConnected: false,
        },
    ];

    const getIcon = (iconName: string) => {
        switch (iconName) {
            case 'calendar': return <Calendar size={24} className="text-blue-500" />;
            case 'slack': return <Slack size={24} className="text-purple-500" />;
            case 'notion': return <FileText size={24} className="text-gray-800" />;
            case 'mail': return <Mail size={24} className="text-red-500" />;
            case 'github': return <Github size={24} className="text-gray-900" />;
            default: return <FileText size={24} />;
        }
    };

    const handleToggleConnection = (app: Integration) => {
        if (app.id === '1') {
            // Google Calendar
            if (app.isConnected) {
                handleGoogleDisconnect();
            } else {
                handleGoogleConnect();
            }
        } else {
            // Other integrations - coming soon
            alert('This integration is coming soon!');
        }
    };

    return (
        <div className="max-w-5xl mx-auto space-y-8 animate-in fade-in duration-300">
            <div>
                <h2 className="text-3xl font-extrabold text-gray-900 tracking-tight">Smart Integrations</h2>
                <p className="text-gray-500 mt-2 text-lg">Connect your tools to let FocusAgent adapt your schedule automatically.</p>
            </div>

            {error && (
                <div className="bg-red-50 border border-red-200 rounded-xl p-4 flex items-start gap-3">
                    <AlertCircle size={20} className="text-red-500 mt-0.5" />
                    <div>
                        <p className="text-sm font-semibold text-red-900">Connection Error</p>
                        <p className="text-sm text-red-700 mt-1">{error}</p>
                    </div>
                </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {integrations.map((app) => (
                    <div
                        key={app.id}
                        className={`flex flex-col justify-between p-6 rounded-2xl border transition-all duration-200 ${app.isConnected
                            ? 'bg-white border-primary-200 shadow-lg shadow-primary-500/5'
                            : 'bg-white border-gray-100 opacity-90 hover:opacity-100 hover:shadow-md'
                            }`}
                    >
                        <div className="flex items-start justify-between mb-4">
                            <div className="flex items-center gap-4">
                                <div className="p-3 bg-gray-50 rounded-xl border border-gray-100">
                                    {getIcon(app.icon)}
                                </div>
                                <div>
                                    <h3 className="text-lg font-bold text-gray-900">{app.name}</h3>
                                    {app.isConnected && (
                                        <div className="flex items-center gap-1.5 text-xs font-medium text-emerald-600 mt-0.5">
                                            <CheckCircle2 size={12} />
                                            Connected
                                            {app.lastSynced && <span className="text-gray-400">• Synced {app.lastSynced}</span>}
                                        </div>
                                    )}
                                </div>
                            </div>

                            <button
                                onClick={() => handleToggleConnection(app)}
                                disabled={isLoading && app.id === '1'}
                                className={`px-4 py-2 rounded-lg text-sm font-semibold transition-colors disabled:opacity-50 disabled:cursor-not-allowed ${app.isConnected
                                    ? 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                                    : 'bg-primary-600 text-white hover:bg-primary-700'
                                    }`}
                            >
                                {isLoading && app.id === '1' ? (
                                    <span className="flex items-center gap-2">
                                        <RefreshCw size={14} className="animate-spin" />
                                        Connecting...
                                    </span>
                                ) : (
                                    app.isConnected ? 'Disconnect' : 'Connect'
                                )}
                            </button>
                        </div>

                        <p className="text-gray-600 text-sm leading-relaxed mb-4">
                            {app.description}
                        </p>

                        <div className="mt-auto pt-4 border-t border-gray-50 flex items-center justify-between text-xs text-gray-400">
                            <span>{app.isConnected ? 'Auto-sync active' : 'Sync paused'}</span>
                            {app.isConnected && <RefreshCw size={14} className="hover:animate-spin cursor-pointer text-gray-300 hover:text-primary-500" />}
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default IntegrationsPage;
