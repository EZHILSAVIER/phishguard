
export interface EmailMetadata {
    id: string;
    source: 'GMAIL' | 'OUTLOOK';
    subject: string;
    sender: string;
    snippet: string;
    internalDate: string;
    hasPhishingFlag: boolean;
}

// Mock API Helper for Gmail/Outlook
// In a real implementation, this would use chrome.identity.getAuthToken 
// and fetch from https://gmail.googleapis.com/gmail/v1/users/me/messages

export const EmailService = {
    async fetchSuspiciousEmails(): Promise<EmailMetadata[]> {
        console.log("Fetching emails from APIs...");

        // Simulating API latency
        await new Promise(r => setTimeout(r, 1000));

        // Mock Data
        return [
            {
                id: "msg_123",
                source: "GMAIL",
                subject: "URGENT: Verify your bank account",
                sender: "security@paypa1-support.com",
                snippet: "Dear user, we noticed suspicious activity...",
                internalDate: new Date().toISOString(),
                hasPhishingFlag: true
            },
            {
                id: "msg_124",
                source: "OUTLOOK",
                subject: "Win a free iPhone 16!",
                sender: "promo@lucky-winner.net",
                snippet: "Click here to claim your prize now!",
                internalDate: new Date().toISOString(),
                hasPhishingFlag: true
            }
        ];
    },

    async getEmailContent(id: string): Promise<string> {
        console.log(`Fetching content for ${id}`);
        return "<html><body><p>Click <a href='http://evil.com'>here</a> to verify.</p></body></html>";
    }
};
