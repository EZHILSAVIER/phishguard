export const colors = {
    primary: '#1E3A8A', // Deep Blue
    warning: '#F59E0B', // Amber
    danger: '#DC2626',  // Soft Red
    background: '#F9FAFB', // Light Gray
    suspiciousBackground: '#FEF2F2', // Light Red for suspicious rows
    bubble: '#DC2626', // Red accent for explanation bubble
    text: {
        primary: '#111827',
        secondary: '#4B5563',
        muted: '#9CA3AF',
        light: '#FFFFFF'
    },
    success: '#10B981',
    card: '#FFFFFF',
    border: '#E5E7EB'
};

export const spacing = {
    s: 8,
    m: 16,
    l: 24,
    xl: 32
};

import { TextStyle } from 'react-native';

export const typography = {
    header: {
        fontSize: 24,
        fontWeight: 'bold' as TextStyle['fontWeight'],
        color: colors.text.primary
    },
    subheader: {
        fontSize: 18,
        fontWeight: '600' as TextStyle['fontWeight'],
        color: colors.text.secondary
    },
    body: {
        fontSize: 16,
        color: colors.text.secondary
    }
};
