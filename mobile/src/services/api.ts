import axios from 'axios';
import { Platform } from 'react-native';

// ─── Base URL Config ────────────────────────────────────────
// Android Emulator  → 10.0.2.2  maps to the host machine's localhost
// iOS Simulator / Web → 127.0.0.1 (host machine)
// Physical device: replace with your LAN IP e.g. 192.168.1.x
const getBaseUrl = (): string => {
    if (Platform.OS === 'android') return 'http://10.0.2.2:8000/api/v1';
    if (Platform.OS === 'web')     return 'http://127.0.0.1:8000/api/v1';
    /* ios */                      return 'http://127.0.0.1:8000/api/v1';
};

const BASE_URL = getBaseUrl();

export const api = axios.create({
    baseURL: BASE_URL,
    timeout: 15000,
});

// ─── Analysis Types ─────────────────────────────────────────
export interface AnalysisResult {
    risk_score: number;
    verdict: string;
    reasons: string[];
    attack_type: string | null;
}

// ─── Notification Types ─────────────────────────────────────
export interface Notification {
    id: string;
    title: string;
    message: string;
    risk_score: number;
    email_subject?: string;
    read: boolean;
    xai_explanation?: string;
    created_at: string;
}

// ─── Synced Email Types ─────────────────────────────────────
export interface SyncedEmail {
    id: string;
    gmail_id: string;
    subject: string;
    sender: string;
    snippet: string;
    body?: string;
    links: string[];
    internal_date: string;
    is_analyzed: boolean;
    risk_score?: number;
    verdict?: string;
}

// ─── Detection Service ──────────────────────────────────────
export const DetectionService = {
    async analyzeLink(url: string): Promise<AnalysisResult> {
        try {
            const response = await api.post('/detect', {
                id: 'mobile-scan-' + Date.now(),
                subject: 'Mobile Scan',
                body: url,
                sender: 'mobile-user',
                urls: [url]
            });
            return response.data;
        } catch (error) {
            console.error("Scan failed", error);
            throw error;
        }
    },

    async detonate(url: string) {
        try {
            const response = await api.post('/detonate', { url });
            return response.data;
        } catch (error) {
            console.error("Detonation failed", error);
            throw error;
        }
    }
};

// ─── Gmail Sync Service ─────────────────────────────────────
export const GmailService = {
    async sync(accessToken: string, maxResults: number = 20) {
        try {
            const response = await api.post('/gmail/sync', {
                access_token: accessToken,
                max_results: maxResults
            });
            return response.data;
        } catch (error) {
            console.error("Gmail sync failed", error);
            throw error;
        }
    },

    async getEmails(limit: number = 50): Promise<{ emails: SyncedEmail[]; count: number }> {
        try {
            const response = await api.get('/gmail/emails', {
                params: { limit }
            });
            return response.data;
        } catch (error) {
            console.error("Fetch emails failed", error);
            throw error;
        }
    },

    async simulateIncomingEmail(): Promise<SyncedEmail> {
        try {
            const response = await api.post('/gmail/simulate-stream');
            return response.data;
        } catch (error) {
            console.error("Simulation failed", error);
            throw error;
        }
    }
};

// ─── Notification Service ───────────────────────────────────
export const NotificationService = {
    async fetch(unreadOnly: boolean = false): Promise<Notification[]> {
        try {
            const response = await api.get('/notifications', {
                params: { unread_only: unreadOnly }
            });
            return response.data;
        } catch (error) {
            console.error("Fetch notifications failed", error);
            throw error;
        }
    },

    async markRead(id: string) {
        try {
            const response = await api.put(`/notifications/${id}/read`);
            return response.data;
        } catch (error) {
            console.error("Mark read failed", error);
            throw error;
        }
    },

    async markAllRead() {
        try {
            const response = await api.put('/notifications/read-all');
            return response.data;
        } catch (error) {
            console.error("Mark all read failed", error);
            throw error;
        }
    },

    async getUnreadCount(): Promise<number> {
        try {
            const response = await api.get('/notifications/count');
            return response.data.unread_count;
        } catch (error) {
            console.error("Fetch unread count failed", error);
            return 0;
        }
    }
};

// ─── Education Service ──────────────────────────────────────
export const EducationService = {
    async getVideos(language: string): Promise<{id: string, title: string, publishedAt?: string, channelTitle?: string}[]> {
        try {
            const response = await api.get('/education/videos', {
                params: { language }
            });
            return response.data;
        } catch (error) {
            console.error("Fetch videos failed", error);
            return []; // Fallback to empty if it fails
        }
    }
};
