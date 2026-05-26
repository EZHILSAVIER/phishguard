import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, useWindowDimensions } from 'react-native';
import { Ionicons, MaterialIcons } from '@expo/vector-icons';
import { SyncedEmail } from '../services/api';

interface EmailRowProps {
    email: SyncedEmail;
    onPress: (email: SyncedEmail) => void;
    onBubblePress?: (email: SyncedEmail) => void;
}

const colorsList = ['#E53935', '#D81B60', '#8E24AA', '#5E35B1', '#3949AB', '#1E88E5', '#039BE5', '#00ACC1', '#00897B', '#43A047', '#F4511E'];
const getAvatarColor = (sender: string) => {
    let hash = 0;
    for (let i = 0; i < sender.length; i++) hash = sender.charCodeAt(i) + ((hash << 5) - hash);
    return colorsList[Math.abs(hash) % colorsList.length];
};

export const EmailRow: React.FC<EmailRowProps> = ({ email, onPress, onBubblePress }) => {
    const { width } = useWindowDimensions();
    const isDesktop = width >= 768;
    
    const isSuspicious = email.is_analyzed && email.risk_score !== undefined && email.risk_score >= 50;
    
    // Format timestamp
    const date = new Date(email.internal_date);
    const now = new Date();
    const isToday = date.toDateString() === now.toDateString();
    
    const yesterday = new Date(now);
    yesterday.setDate(yesterday.getDate() - 1);
    const isYesterday = date.toDateString() === yesterday.toDateString();
    
    let timeStr = '';
    if (isToday) {
        timeStr = date.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }).replace(' AM', ' am').replace(' PM', ' pm');
    } else if (isYesterday) {
        timeStr = 'Yesterday';
    } else {
        timeStr = date.toLocaleDateString([], { month: 'short', day: 'numeric' });
    }

    const avatarColor = getAvatarColor(email.sender);
    const senderName = email.sender.replace(/["']/g, '').split('<')[0].trim();
    const senderInitial = senderName.charAt(0).toUpperCase();

    // Desktop dense row layout
    if (isDesktop) {
        return (
            <TouchableOpacity 
                style={[styles.desktopRow, isSuspicious && styles.suspiciousDesktopRow]}
                onPress={() => onPress(email)}
                activeOpacity={0.8}
            >
                <View style={styles.desktopRowStart}>
                    <Ionicons name="square-outline" size={20} color="#5F6368" />
                    <TouchableOpacity onPress={() => onBubblePress && onBubblePress(email)}>
                        {isSuspicious ? (
                            <MaterialIcons name="report-problem" size={20} color="#d93025" style={{marginLeft: 12}} />
                        ) : (
                            <MaterialIcons name="star-border" size={20} color="#5F6368" style={{marginLeft: 12}} />
                        )}
                    </TouchableOpacity>
                    <Text style={[styles.desktopSender, isSuspicious && styles.suspiciousText]} numberOfLines={1}>
                        {senderName}
                    </Text>
                </View>
                
                <View style={styles.desktopRowCenter}>
                    <Text style={styles.desktopSubject} numberOfLines={1}>
                        {email.subject} <Text style={styles.desktopSnippet}>- {email.snippet || email.body?.replace(/\n/g, ' ')}</Text>
                    </Text>
                </View>

                <View style={styles.desktopRowEnd}>
                    <Text style={styles.desktopDate}>{timeStr}</Text>
                </View>
            </TouchableOpacity>
        );
    }

    // Standard Mobile Layout
    return (
        <TouchableOpacity 
            style={[styles.container, isSuspicious && styles.suspiciousContainer]}
            onPress={() => onPress(email)}
            activeOpacity={0.6}
        >
            <View style={styles.leftColumn}>
                <View style={[styles.avatar, { backgroundColor: isSuspicious ? '#D32F2F' : avatarColor }]}>
                    <Text style={styles.avatarText}>{senderInitial}</Text>
                </View>
            </View>

            <View style={styles.rightColumn}>
                <View style={styles.headerRow}>
                    <Text style={[styles.sender, isSuspicious && styles.suspiciousText]} numberOfLines={1}>
                        {isSuspicious && <Ionicons name="warning" size={12} color="#D32F2F" style={{marginRight: 4}} />}
                        {senderName}
                    </Text>
                    <Text style={styles.time}>{timeStr}</Text>
                </View>

                <View style={styles.bodyRow}>
                    <View style={styles.textStack}>
                        <Text style={styles.subject} numberOfLines={1}>{email.subject}</Text>
                        <Text style={styles.snippet} numberOfLines={1}>{email.snippet || email.body?.replace(/\n/g, ' ')}</Text>
                    </View>
                    
                    <TouchableOpacity 
                        style={styles.starIcon} 
                        onPress={() => onBubblePress && onBubblePress(email)}
                        hitSlop={{top: 10, bottom: 10, left: 10, right: 10}}
                    >
                        {isSuspicious ? (
                            <MaterialIcons name="report-problem" size={22} color="#d93025" />
                        ) : (
                            <MaterialIcons name="star-border" size={22} color="#5f6368" />
                        )}
                    </TouchableOpacity>
                </View>
            </View>
        </TouchableOpacity>
    );
};

const styles = StyleSheet.create({
    container: {
        flexDirection: 'row',
        paddingVertical: 14,
        paddingHorizontal: 16,
        backgroundColor: '#FFFFFF',
    },
    suspiciousContainer: {
        backgroundColor: '#FCE8E6',
    },
    leftColumn: {
        marginRight: 16,
    },
    avatar: {
        width: 40,
        height: 40,
        borderRadius: 20,
        justifyContent: 'center',
        alignItems: 'center',
        marginTop: 2,
    },
    avatarText: {
        color: '#FFFFFF',
        fontSize: 22,
        fontWeight: 'normal',
    },
    rightColumn: {
        flex: 1,
        justifyContent: 'center',
    },
    headerRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'baseline',
        marginBottom: 2,
    },
    sender: {
        fontWeight: 'bold',
        fontSize: 16,
        color: '#202124',
        flex: 1,
        marginRight: 8,
    },
    suspiciousText: {
        color: '#D32F2F',
    },
    time: {
        fontSize: 12,
        color: '#202124',
        fontWeight: 'bold', // Assume unread style for now
    },
    bodyRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    textStack: {
        flex: 1,
        marginRight: 8,
    },
    subject: {
        fontWeight: 'bold', // Assume unread style
        fontSize: 14,
        color: '#202124',
        marginBottom: 2,
    },
    snippet: {
        fontSize: 14,
        color: '#5f6368',
    },
    starIcon: {
        marginLeft: 8,
    },
    
    // --- Desktop Row Styles ---
    desktopRow: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: 10,
        paddingHorizontal: 0,
        borderBottomWidth: 1,
        borderBottomColor: '#F1F3F4',
        backgroundColor: '#FFFFFF',
    },
    suspiciousDesktopRow: {
        backgroundColor: '#FCE8E6',
    },
    desktopRowStart: {
        flexDirection: 'row',
        alignItems: 'center',
        width: 250,
        paddingLeft: 16,
    },
    desktopSender: {
        color: '#202124',
        fontSize: 14,
        fontWeight: 'bold', // Assume unread
        marginLeft: 16,
        flex: 1,
    },
    desktopRowCenter: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
        paddingRight: 16,
    },
    desktopSubject: {
        color: '#202124',
        fontSize: 14,
        fontWeight: 'bold', // Assume unread
    },
    desktopSnippet: {
        color: '#5F6368',
        fontWeight: 'normal',
    },
    desktopRowEnd: {
        width: 80,
        alignItems: 'flex-end',
        paddingRight: 16,
    },
    desktopDate: {
        color: '#202124',
        fontSize: 13,
        fontWeight: 'bold', // Assume unread
    },
});
