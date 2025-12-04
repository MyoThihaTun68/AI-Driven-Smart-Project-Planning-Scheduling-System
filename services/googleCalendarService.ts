import { ScheduleBlock } from '../types';
import { supabase } from './supabaseClient';

const GOOGLE_CLIENT_ID = (import.meta as any).env.VITE_GOOGLE_CLIENT_ID;
const GOOGLE_API_KEY = (import.meta as any).env.VITE_GOOGLE_API_KEY;
const SCOPES = 'https://www.googleapis.com/auth/calendar';

let tokenClient: any;
let gapiInited = false;
let gisInited = false;

// Initialize Google API
export const initGoogleAPI = (): Promise<void> => {
    return new Promise((resolve, reject) => {
        if (typeof window === 'undefined') {
            resolve();
            return;
        }

        // Check if already initialized
        if (gapiInited && gisInited) {
            resolve();
            return;
        }

        let gapiError = false;
        let gisError = false;

        // Load GAPI
        const gapiScript = document.createElement('script');
        gapiScript.src = 'https://apis.google.com/js/api.js';
        gapiScript.onload = () => {
            (window as any).gapi.load('client', async () => {
                try {
                    await (window as any).gapi.client.init({
                        apiKey: GOOGLE_API_KEY,
                        discoveryDocs: ['https://www.googleapis.com/discovery/v1/apis/calendar/v3/rest'],
                    });
                    gapiInited = true;
                    maybeResolve();
                } catch (error) {
                    console.warn('[Google Calendar] API initialization failed (403 - API key may need Calendar API enabled):', error);
                    gapiError = true;
                    // Still resolve to prevent blocking the app
                    maybeResolve();
                }
            });
        };
        gapiScript.onerror = () => {
            console.error('[Google Calendar] Failed to load GAPI script');
            gapiError = true;
            maybeResolve();
        };
        document.body.appendChild(gapiScript);

        // Load GIS
        const gisScript = document.createElement('script');
        gisScript.src = 'https://accounts.google.com/gsi/client';
        gisScript.onload = () => {
            try {
                tokenClient = (window as any).google.accounts.oauth2.initTokenClient({
                    client_id: GOOGLE_CLIENT_ID,
                    scope: SCOPES,
                    callback: '', // Will be set during auth
                });
                gisInited = true;
                maybeResolve();
            } catch (error) {
                console.error('[Google Calendar] Failed to initialize token client:', error);
                gisError = true;
                maybeResolve();
            }
        };
        gisScript.onerror = () => {
            console.error('[Google Calendar] Failed to load GIS script');
            gisError = true;
            maybeResolve();
        };
        document.body.appendChild(gisScript);

        function maybeResolve() {
            // Resolve even if there are errors to prevent blocking
            if ((gapiInited || gapiError) && (gisInited || gisError)) {
                if (gapiError || gisError) {
                    console.warn('[Google Calendar] Initialization completed with errors. Calendar features may be limited.');
                }
                resolve();
            }
        }
    });
};

// Authenticate with Google
export const authenticateGoogle = (): Promise<void> => {
    return new Promise((resolve, reject) => {
        if (!tokenClient) {
            reject(new Error('Google Identity Services not initialized'));
            return;
        }

        tokenClient.callback = async (resp: any) => {
            if (resp.error !== undefined) {
                reject(resp);
            } else {
                resolve();
            }
        };

        if ((window as any).gapi.client.getToken() === null) {
            tokenClient.requestAccessToken({ prompt: 'consent' });
        } else {
            tokenClient.requestAccessToken({ prompt: '' });
        }
    });
};

// Sign out from Google
export const signOutGoogle = () => {
    const token = (window as any).gapi.client.getToken();
    if (token !== null) {
        (window as any).google.accounts.oauth2.revoke(token.access_token);
        (window as any).gapi.client.setToken('');
    }
};

// Check if user is authenticated
export const isGoogleAuthenticated = (): boolean => {
    if (typeof window === 'undefined') return false;
    const token = (window as any).gapi?.client?.getToken();
    return token !== null && token !== undefined;
};

// Fetch calendar events
export const fetchCalendarEvents = async (): Promise<ScheduleBlock[]> => {
    try {
        const now = new Date();
        const endOfDay = new Date(now);
        endOfDay.setHours(23, 59, 59, 999);

        const response = await (window as any).gapi.client.calendar.events.list({
            calendarId: 'primary',
            timeMin: now.toISOString(),
            timeMax: endOfDay.toISOString(),
            showDeleted: false,
            singleEvents: true,
            maxResults: 10,
            orderBy: 'startTime',
        });

        const events = response.result.items;

        return events.map((event: any, index: number) => {
            const start = new Date(event.start.dateTime || event.start.date);
            const end = new Date(event.end.dateTime || event.end.date);

            // Determine status based on current time
            const currentTime = new Date();
            let status: 'upcoming' | 'current' | 'completed' = 'upcoming';

            if (currentTime > end) {
                status = 'completed';
            } else if (currentTime >= start && currentTime <= end) {
                status = 'current';
            }

            // Determine type based on event properties
            let type: 'focus' | 'meeting' | 'break' | 'routine' = 'meeting';
            const title = event.summary || 'Untitled Event';

            if (title.toLowerCase().includes('focus') || title.toLowerCase().includes('deep work')) {
                type = 'focus';
            } else if (title.toLowerCase().includes('break') || title.toLowerCase().includes('lunch')) {
                type = 'break';
            } else if (title.toLowerCase().includes('routine') || title.toLowerCase().includes('daily')) {
                type = 'routine';
            }

            return {
                id: event.id || `event-${index}`,
                startTime: start.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }),
                endTime: end.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }),
                title: title,
                type: type,
                status: status,
                isAIAdjusted: false,
            };
        });
    } catch (error) {
        console.error('Error fetching calendar events:', error);
        throw error;
    }
};

// Save user's Google OAuth tokens to Supabase
export const saveGoogleTokens = async (userId: string, tokens: any) => {
    try {
        const { error } = await supabase
            .from('user_google_tokens')
            .upsert({
                user_id: userId,
                access_token: tokens.access_token,
                refresh_token: tokens.refresh_token,
                token_expiry: tokens.expiry_date ? new Date(tokens.expiry_date).toISOString() : null,
                email: tokens.email,
                updated_at: new Date().toISOString()
            }, { onConflict: 'user_id' });

        if (error) throw error;
    } catch (error) {
        console.error('Error saving Google tokens:', error);
        throw error;
    }
};

// Get user's Google OAuth tokens from Supabase
export const getUserGoogleTokens = async (userId: string) => {
    try {
        const { data, error } = await supabase
            .from('user_google_tokens')
            .select('*')
            .eq('user_id', userId)
            .single();

        if (error && error.code !== 'PGRST116') throw error;
        return data;
    } catch (error) {
        console.error('Error getting Google tokens:', error);
        return null;
    }
};

// Delete user's Google OAuth tokens from Supabase
export const deleteGoogleTokens = async (userId: string) => {
    try {
        const { error } = await supabase
            .from('user_google_tokens')
            .delete()
            .eq('user_id', userId);

        if (error) throw error;
    } catch (error) {
        console.error('Error deleting Google tokens:', error);
        throw error;
    }
};
