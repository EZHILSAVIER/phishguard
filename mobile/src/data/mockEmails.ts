export interface Email {
    id: string;
    sender: string;
    subject: string;
    body: string;
    time: string;
    isSuspicious: boolean;
    riskScore?: number;
    reasons?: string[];
    avatarColor?: string;
}

export const mockEmails: Email[] = [
    {
        id: '1',
        sender: 'HR Department',
        subject: 'URGENT: Verify your payroll details',
        body: 'Click here immediately to verify your bank details or your salary will be suspended.',
        time: '10:30 AM',
        isSuspicious: true,
        riskScore: 85,
        reasons: ['Urgency detected ("verify immediately")', 'Link points to suspicious domain'],
        avatarColor: '#EF4444' // Red-ish for known bad
    },
    {
        id: '2',
        sender: 'Google Security',
        subject: 'New sign-in detected',
        body: 'We noticed a new sign-in to your Google Account on a Windows device.',
        time: '9:15 AM',
        isSuspicious: false,
        avatarColor: '#3B82F6' // Blue
    },
    {
        id: '3',
        sender: 'Amazon Support',
        subject: 'Your order #123-456 has shipped!',
        body: 'Track your package here. It will arrive by tomorrow.',
        time: 'Yesterday',
        isSuspicious: false,
        avatarColor: '#F59E0B' // Orange
    },
    {
        id: '4',
        sender: 'CEO Office',
        subject: 'Wire Transfer Request',
        body: 'I am in a meeting. Please process this wire transfer to the attached vendor account ASAP.',
        time: 'Yesterday',
        isSuspicious: true,
        riskScore: 92,
        reasons: ['CEO Fraud / Impersonation', 'Financial urgency', 'Unusual request channel'],
        avatarColor: '#6B7280' // Grey
    },
    {
        id: '5',
        sender: 'Newsletter',
        subject: 'Weekly Tech Digest',
        body: 'Here are the top stories in tech this week...',
        time: 'Mon',
        isSuspicious: false,
        avatarColor: '#10B981' // Green
    }
];
