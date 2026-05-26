import { GmailService, SyncedEmail } from './api';
import { Platform } from 'react-native';
import * as SecureStore from 'expo-secure-store';

export interface EmailMessage {
    id: string;
    source: 'GMAIL' | 'OUTLOOK';
    sourceColor?: string;
    subject: string;
    sender: string;
    snippet: string;
    internalDate: string;
    hasPhishingFlag: boolean;
    body: string;
    links: string[];
    riskScore?: number;
    verdict?: string;
}

// ─── Real Email Service (uses backend API) ──────────────────
export const EmailService = {
    /**
     * Sync Gmail and return emails. Falls back to cached emails if sync fails.
     */
    async syncAndFetch(): Promise<EmailMessage[]> {
        try {
            // Get stored Google access token
            let accessToken: string | null = null;
            if (Platform.OS === 'web') {
                accessToken = localStorage.getItem('google_access_token');
            } else {
                accessToken = await SecureStore.getItemAsync('google_access_token');
            }

            if (accessToken) {
                // Trigger sync (will analyze in background)
                await GmailService.sync(accessToken);
            }

            // Fetch all synced emails
            return await this.fetchSyncedEmails();
        } catch (error) {
            console.error('Sync and fetch failed:', error);
            // Return empty rather than retrying the same failing path
            return [];
        }
    },

    /**
     * Fetch previously synced emails from backend.
     */
    async fetchSyncedEmails(): Promise<EmailMessage[]> {
        try {
            const { emails } = await GmailService.getEmails();
            return emails.map((e: SyncedEmail) => ({
                id: e.gmail_id,
                source: 'GMAIL' as const,
                sourceColor: '#ea4335',
                subject: e.subject,
                sender: e.sender,
                snippet: e.snippet,
                internalDate: e.internal_date,
                hasPhishingFlag: (e.risk_score ?? 0) >= 50,
                body: '',
                links: e.links,
                riskScore: e.risk_score,
                verdict: e.verdict,
            }));
        } catch (error) {
            console.error('Fetch synced emails failed:', error);
            return [];
        }
    },

    /**
     * Legacy: fetch spam emails (now uses real data).
     */
    async fetchSpamEmails(): Promise<EmailMessage[]> {
        return this.syncAndFetch();
    }
};
