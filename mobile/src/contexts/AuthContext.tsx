import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import * as Google from 'expo-auth-session/providers/google';
import { fetchUserInfoAsync } from 'expo-auth-session';
import * as WebBrowser from 'expo-web-browser';
import * as SecureStore from 'expo-secure-store';
import * as Notifications from 'expo-notifications';
import * as Device from 'expo-device';
import Constants from 'expo-constants';
import { Platform } from 'react-native';
import { api } from '../services/api';

// Complete auth session for web
WebBrowser.maybeCompleteAuthSession();

// ─── Types ──────────────────────────────────────────────────
interface User {
    email: string;
    name: string;
    picture?: string;
}

interface AuthContextType {
    user: User | null;
    token: string | null;
    isLoading: boolean;
    isAuthenticated: boolean;
    isSyncing: boolean;
    hasGoogleToken: boolean;
    signInWithGoogle: () => Promise<void>;
    signInWithEmail: (email: string, password: string) => Promise<void>;
    signUpWithEmail: (email: string, password: string, name?: string) => Promise<void>;
    signOut: () => Promise<void>;
    syncGmail: (accessToken?: string) => Promise<void>;
}

const AuthContext = createContext<AuthContextType>({
    user: null,
    token: null,
    isLoading: true,
    isAuthenticated: false,
    isSyncing: false,
    hasGoogleToken: false,
    signInWithGoogle: async () => { },
    signInWithEmail: async () => { },
    signUpWithEmail: async () => { },
    signOut: async () => { },
    syncGmail: async () => { },
});

// ─── Push Notification Setup ────────────────────────────────
Notifications.setNotificationHandler({
    handleNotification: async () => ({
        shouldShowAlert: true,
        shouldPlaySound: true,
        shouldSetBadge: true,
        shouldShowBanner: true,
        shouldShowList: true,
    }),
});

async function registerForPushNotificationsAsync(): Promise<string | null> {
    let token = null;

    if (Platform.OS === 'web') {
        return null;
    }

    if (Device.isDevice) {
        const { status: existing } = await Notifications.getPermissionsAsync();
        let finalStatus = existing;

        if (existing !== 'granted') {
            const { status } = await Notifications.requestPermissionsAsync();
            finalStatus = status;
        }

        if (finalStatus !== 'granted') {
            console.log('Push notification permission not granted');
            return null;
        }

        const projectId = Constants.expoConfig?.extra?.eas?.projectId;
        if (projectId) {
            token = (await Notifications.getExpoPushTokenAsync({ projectId })).data;
        }
    }

    if (Platform.OS === 'android') {
        await Notifications.setNotificationChannelAsync('threats', {
            name: 'Threat Alerts',
            importance: Notifications.AndroidImportance.MAX,
            vibrationPattern: [0, 250, 250, 250],
            lightColor: '#FF0000',
        });
    }

    return token;
}

// ─── Provider ───────────────────────────────────────────────
export function AuthProvider({ children }: { children: ReactNode }) {
    const [user, setUser] = useState<User | null>(null);
    const [token, setToken] = useState<string | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [isSyncing, setIsSyncing] = useState(false);
    const [hasGoogleToken, setHasGoogleToken] = useState(false);

    // Single useAuthRequest — request gmail.readonly here so the
    // access_token received is already scoped to read Gmail.
    // The "unverified app" warning is normal in development.
    const [, response, promptAsync] = Google.useAuthRequest({
        webClientId: '493547291580-s8p1t4admq34diqutjr05of259p5h0th.apps.googleusercontent.com',
        androidClientId: '493547291580-android.apps.googleusercontent.com', // Replace with real Android Client ID for native Google Login
        iosClientId: '493547291580-ios.apps.googleusercontent.com',     // Replace with real iOS Client ID
        scopes: [
            'openid',
            'profile',
            'email',
            'https://www.googleapis.com/auth/gmail.readonly',
        ],
    });

    // ── Handle OAuth response ────────────────────────────────
    useEffect(() => {
        if (response?.type !== 'success' || !response.authentication) return;

        const auth = response.authentication;

        if (auth.idToken) {
            // ── Native path: id_token is available ──
            handleGoogleAuth({ id_token: auth.idToken, access_token: auth.accessToken! });
        } else {
            // ── Web path: id_token is null in browser code-flow;
            //    fetch user info via access_token + Google's userinfo endpoint ──
            fetchUserInfoAsync(auth, { userInfoEndpoint: 'https://www.googleapis.com/oauth2/v3/userinfo' })
                .then((info: Record<string, any>) => {
                    if (info) {
                        handleGoogleAuth({
                            access_token: auth.accessToken!,
                            user_info: {
                                email: (info.email as string) ?? '',
                                name: (info.name as string) ?? '',
                                picture: (info.picture as string) ?? '',
                            },
                        });
                    }
                })
                .catch((err: unknown) => console.error('fetchUserInfoAsync failed:', err));
        }
    }, [response]);

    // ── Check for existing stored session on mount ───────────
    useEffect(() => {
        checkStoredSession();
    }, []);

    async function checkStoredSession() {
        try {
            let storedToken: string | null = null;
            let storedUser: string | null = null;

            if (Platform.OS === 'web') {
                storedToken = localStorage.getItem('jwt_token');
                storedUser = localStorage.getItem('user_data');
            } else {
                storedToken = await SecureStore.getItemAsync('jwt_token');
                storedUser = await SecureStore.getItemAsync('user_data');
            }

            if (storedToken && storedUser) {
                setToken(storedToken);
                setUser(JSON.parse(storedUser));

                try {
                    api.defaults.headers.common['Authorization'] = `Bearer ${storedToken}`;
                    const resp = await api.get('/auth/me');
                    setUser(resp.data);

                    // Check if a Google access token exists
                    const gToken = Platform.OS === 'web'
                        ? localStorage.getItem('google_access_token')
                        : await SecureStore.getItemAsync('google_access_token');
                    setHasGoogleToken(!!gToken);

                    // Auto-sync Gmail on session restore (returning users)
                    syncGmail(); // no token arg → reads from storage automatically
                } catch {
                    await clearSession();
                }
            }
        } catch (error) {
            console.error('Session check failed:', error);
        } finally {
            setIsLoading(false);
        }
    }

    // ── Send credentials to backend and store session ────────
    // ── Background Gmail sync ──────────────────────────────────────────────
    // Can be called explicitly with a token, or will read from storage.
    async function syncGmail(googleAccessToken?: string) {
        // Resolve the token to use
        let tokenToUse = googleAccessToken;
        if (!tokenToUse) {
            try {
                tokenToUse = Platform.OS === 'web'
                    ? localStorage.getItem('google_access_token') ?? undefined
                    : (await SecureStore.getItemAsync('google_access_token')) ?? undefined;
            } catch {
                // ignore storage errors
            }
        }
        if (!tokenToUse) {
            console.warn('⚠️ syncGmail: no Google access token available — skipping sync');
            return;
        }

        setIsSyncing(true);
        try {
            const resp = await api.post('/gmail/sync', {
                access_token: tokenToUse,
                max_results: 30,
            });
            console.log(`✅ Gmail synced: ${resp.data.synced_count} emails`);
        } catch (err: any) {
            const detail = err?.response?.data?.detail ?? String(err);
            console.error('❌ Gmail sync failed:', detail);
        } finally {
            setIsSyncing(false);
        }
    }

    async function handleGoogleAuth(payload: {
        id_token?: string;
        access_token: string;
        user_info?: { email: string; name: string; picture: string };
    }) {
        try {
            const pushToken = await registerForPushNotificationsAsync();

            const resp = await api.post('/auth/google', {
                id_token: payload.id_token ?? null,
                access_token: payload.access_token,
                user_info: payload.user_info ?? null,
                expo_push_token: pushToken,
            });

            const { access_token: jwtToken, user: userData } = resp.data;

            setToken(jwtToken);
            setUser(userData);
            api.defaults.headers.common['Authorization'] = `Bearer ${jwtToken}`;

            if (Platform.OS === 'web') {
                localStorage.setItem('jwt_token', jwtToken);
                localStorage.setItem('user_data', JSON.stringify(userData));
                localStorage.setItem('google_access_token', payload.access_token);
            } else {
                await SecureStore.setItemAsync('jwt_token', jwtToken);
                await SecureStore.setItemAsync('user_data', JSON.stringify(userData));
                await SecureStore.setItemAsync('google_access_token', payload.access_token);
            }

            setHasGoogleToken(true);

            // ── Auto-sync Gmail in background immediately after login ──
            syncGmail(payload.access_token);
        } catch (error) {
            console.error('Authentication failed:', error);
            throw error;
        }
    }

    async function signInWithGoogle() {
        try {
            await promptAsync();
        } catch (error) {
            console.error('Google sign-in error:', error);
        }
    }

    async function signInWithEmail(email: string, password: string) {
        const resp = await api.post('/auth/login', { email, password });
        const { access_token: jwtToken, user: userData } = resp.data;
        await saveSession(jwtToken, userData);
    }

    async function signUpWithEmail(email: string, password: string, name?: string) {
        const resp = await api.post('/auth/register', { email, password, name });
        const { access_token: jwtToken, user: userData } = resp.data;
        await saveSession(jwtToken, userData);
    }

    async function saveSession(jwtToken: string, userData: User) {
        setToken(jwtToken);
        setUser(userData);
        api.defaults.headers.common['Authorization'] = `Bearer ${jwtToken}`;
        if (Platform.OS === 'web') {
            localStorage.setItem('jwt_token', jwtToken);
            localStorage.setItem('user_data', JSON.stringify(userData));
        } else {
            await SecureStore.setItemAsync('jwt_token', jwtToken);
            await SecureStore.setItemAsync('user_data', JSON.stringify(userData));
        }
    }

    async function signOut() {
        await clearSession();
    }

    async function clearSession() {
        setUser(null);
        setToken(null);
        delete api.defaults.headers.common['Authorization'];

        if (Platform.OS === 'web') {
            localStorage.removeItem('jwt_token');
            localStorage.removeItem('user_data');
            localStorage.removeItem('google_access_token');
        } else {
            await SecureStore.deleteItemAsync('jwt_token');
            await SecureStore.deleteItemAsync('user_data');
            await SecureStore.deleteItemAsync('google_access_token');
        }
    }

    return (
        <AuthContext.Provider
            value={{
                user,
                token,
                isLoading,
                isAuthenticated: !!user && !!token,
                isSyncing,
                hasGoogleToken,
                signInWithGoogle,
                signInWithEmail,
                signUpWithEmail,
                signOut,
                syncGmail,
            }}
        >
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth() {
    return useContext(AuthContext);
}
