import React, { useState, useEffect, useCallback } from 'react';
import {
    View,
    Text,
    FlatList,
    TouchableOpacity,
    StyleSheet,
    ActivityIndicator,
    RefreshControl,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { colors, spacing } from '../theme';
import { NotificationService, Notification } from '../services/api';
import * as Speech from 'expo-speech';

export default function AlertsScreen() {
    const [notifications, setNotifications] = useState<Notification[]>([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [playingId, setPlayingId] = useState<string | null>(null);

    // Stop speaking when unmounting
    useEffect(() => {
        return () => {
            Speech.stop();
        };
    }, []);

    const toggleSpeech = (id: string, text: string) => {
        if (playingId === id) {
            Speech.stop();
            setPlayingId(null);
        } else {
            Speech.stop(); // Stop anything existing
            setPlayingId(id);
            const speechText = text.replace('XAI highlights suspicious keywords:', 'AI identified risky keywords: ');
            Speech.speak(speechText, {
                onDone: () => setPlayingId(null),
                onStopped: () => setPlayingId(null),
                onError: () => setPlayingId(null)
            });
        }
    };

    const loadNotifications = useCallback(async () => {
        try {
            const data = await NotificationService.fetch();
            setNotifications(data);
        } catch (error) {
            console.error('Failed to load notifications:', error);
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    }, []);

    useEffect(() => {
        loadNotifications();
    }, [loadNotifications]);

    const handleMarkRead = async (id: string) => {
        try {
            await NotificationService.markRead(id);
            setNotifications(prev =>
                prev.map(n => n.id === id ? { ...n, read: true } : n)
            );
        } catch (error) {
            console.error('Failed to mark notification as read:', error);
        }
    };

    const handleMarkAllRead = async () => {
        try {
            await NotificationService.markAllRead();
            setNotifications(prev => prev.map(n => ({ ...n, read: true })));
        } catch (error) {
            console.error('Failed to mark all as read:', error);
        }
    };

    const onRefresh = () => {
        setRefreshing(true);
        loadNotifications();
    };

    const getRiskColor = (score: number) => {
        if (score >= 70) return '#EF4444';
        if (score >= 40) return '#F59E0B';
        return '#10B981';
    };

    const getRiskLabel = (score: number) => {
        if (score >= 70) return 'HIGH';
        if (score >= 40) return 'MEDIUM';
        return 'LOW';
    };

    const renderNotification = ({ item }: { item: Notification }) => {
        const riskColor = getRiskColor(item.risk_score);

        return (
            <TouchableOpacity
                style={[
                    styles.card,
                    !item.read && styles.unreadCard
                ]}
                onPress={() => handleMarkRead(item.id)}
                activeOpacity={0.7}
            >
                {/* Risk indicator strip */}
                <View style={[styles.riskStrip, { backgroundColor: riskColor }]} />

                <View style={styles.cardContent}>
                    {/* Header */}
                    <View style={styles.cardHeader}>
                        <View style={styles.riskBadge}>
                            <Ionicons
                                name={item.risk_score >= 70 ? 'warning' : 'alert-circle'}
                                size={16}
                                color={riskColor}
                            />
                            <Text style={[styles.riskLabel, { color: riskColor }]}>
                                {getRiskLabel(item.risk_score)} RISK
                            </Text>
                        </View>
                        <View style={[styles.scoreBadge, { backgroundColor: riskColor + '20' }]}>
                            <Text style={[styles.scoreText, { color: riskColor }]}>
                                {item.risk_score}/100
                            </Text>
                        </View>
                    </View>

                    {/* Title */}
                    <Text style={styles.title} numberOfLines={2}>
                        {item.title}
                    </Text>

                    {/* Email subject */}
                    {item.email_subject && (
                        <View style={styles.emailRow}>
                            <Ionicons name="mail-outline" size={14} color={colors.text.muted} />
                            <Text style={styles.emailSubject} numberOfLines={1}>
                                {item.email_subject}
                            </Text>
                        </View>
                    )}

                    {/* Message */}
                    <Text style={styles.message} numberOfLines={3}>
                        {item.message}
                    </Text>
                    
                    {/* XAI Voice Note */}
                    <View style={styles.voiceNoteContainer}>
                        <TouchableOpacity 
                            style={styles.voicePlayButton}
                            onPress={() => {
                                const textToRead = item.xai_explanation || item.message;
                                toggleSpeech(item.id, textToRead);
                            }}
                        >
                            <Ionicons 
                                name={playingId === item.id ? "pause" : "play"} 
                                size={18} 
                                color="#FFFFFF" 
                            />
                        </TouchableOpacity>
                        <View style={styles.waveformContainer}>
                            <Ionicons name="options" size={20} color="#8E24AA" />
                            <Ionicons name="options" size={20} color="#8E24AA" style={{opacity:0.7, transform: [{scaleX: -1}]}} />
                            <Ionicons name="options" size={20} color="#8E24AA" style={{opacity:0.4}} />
                        </View>
                        <Text style={styles.voiceNoteText}>AI Explanation</Text>
                    </View>

                    {/* Footer */}
                    <View style={styles.cardFooter}>
                        <Text style={styles.timestamp}>
                            {new Date(item.created_at).toLocaleString()}
                        </Text>
                        {!item.read && (
                            <View style={styles.unreadDot} />
                        )}
                    </View>
                </View>
            </TouchableOpacity>
        );
    };

    if (loading) {
        return (
            <SafeAreaView style={styles.container}>
                <View style={styles.centerContent}>
                    <ActivityIndicator size="large" color={colors.primary} />
                    <Text style={styles.loadingText}>Loading alerts...</Text>
                </View>
            </SafeAreaView>
        );
    }

    const unreadCount = notifications.filter(n => !n.read).length;

    return (
        <SafeAreaView style={styles.container}>
            {/* Header */}
            <View style={styles.header}>
                <View>
                    <Text style={styles.headerTitle}>Threat Alerts</Text>
                    <Text style={styles.headerSubtitle}>
                        {unreadCount > 0 ? `${unreadCount} unread alert${unreadCount > 1 ? 's' : ''}` : 'All caught up!'}
                    </Text>
                </View>
                {unreadCount > 0 && (
                    <TouchableOpacity
                        style={styles.markAllButton}
                        onPress={handleMarkAllRead}
                    >
                        <Ionicons name="checkmark-done" size={18} color={colors.primary} />
                        <Text style={styles.markAllText}>Read All</Text>
                    </TouchableOpacity>
                )}
            </View>

            {notifications.length === 0 ? (
                <View style={styles.centerContent}>
                    <Ionicons name="shield-checkmark" size={64} color="#10B981" />
                    <Text style={styles.emptyTitle}>All Clear!</Text>
                    <Text style={styles.emptyText}>
                        No threats detected in your inbox.
                        {'\n'}Sync your Gmail to start scanning.
                    </Text>
                </View>
            ) : (
                <FlatList
                    data={notifications}
                    renderItem={renderNotification}
                    keyExtractor={item => item.id}
                    contentContainerStyle={styles.list}
                    refreshControl={
                        <RefreshControl
                            refreshing={refreshing}
                            onRefresh={onRefresh}
                            tintColor={colors.primary}
                        />
                    }
                />
            )}
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: colors.background,
    },
    centerContent: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        paddingHorizontal: 32,
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: spacing.m,
        paddingTop: spacing.s,
    },
    headerTitle: {
        fontSize: 28,
        fontWeight: 'bold',
        color: colors.text.primary,
    },
    headerSubtitle: {
        fontSize: 14,
        color: colors.text.muted,
        marginTop: 2,
    },
    markAllButton: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: colors.card,
        paddingHorizontal: 12,
        paddingVertical: 8,
        borderRadius: 8,
        gap: 4,
    },
    markAllText: {
        color: colors.primary,
        fontSize: 13,
        fontWeight: '600',
    },
    list: {
        paddingHorizontal: spacing.m,
        paddingBottom: spacing.xl,
    },
    card: {
        backgroundColor: colors.card,
        borderRadius: 12,
        marginBottom: 12,
        flexDirection: 'row',
        overflow: 'hidden',
        borderWidth: 1,
        borderColor: colors.border,
    },
    unreadCard: {
        borderColor: 'rgba(59, 130, 246, 0.3)',
        backgroundColor: 'rgba(59, 130, 246, 0.03)',
    },
    riskStrip: {
        width: 4,
    },
    cardContent: {
        flex: 1,
        padding: 14,
    },
    cardHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 8,
    },
    riskBadge: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
    },
    riskLabel: {
        fontSize: 11,
        fontWeight: 'bold',
        letterSpacing: 0.5,
    },
    scoreBadge: {
        paddingHorizontal: 8,
        paddingVertical: 3,
        borderRadius: 6,
    },
    scoreText: {
        fontSize: 12,
        fontWeight: 'bold',
    },
    title: {
        fontSize: 15,
        fontWeight: '600',
        color: colors.text.primary,
        marginBottom: 6,
    },
    emailRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
        marginBottom: 6,
    },
    emailSubject: {
        fontSize: 13,
        color: colors.text.muted,
        flex: 1,
    },
    message: {
        fontSize: 13,
        color: colors.text.secondary,
        lineHeight: 19,
    },
    cardFooter: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginTop: 12,
    },
    voiceNoteContainer: {
        marginTop: 12,
        backgroundColor: 'rgba(142, 36, 170, 0.08)',
        padding: 8,
        borderRadius: 20,
        flexDirection: 'row',
        alignItems: 'center',
        borderWidth: 1,
        borderColor: 'rgba(142, 36, 170, 0.2)',
    },
    voicePlayButton: {
        width: 32,
        height: 32,
        borderRadius: 16,
        backgroundColor: '#8E24AA',
        justifyContent: 'center',
        alignItems: 'center',
        paddingLeft: 2, // optical center for play icon
    },
    waveformContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        marginLeft: 10,
        gap: 2,
    },
    voiceNoteText: {
        fontSize: 12,
        color: '#6A1B9A',
        marginLeft: 'auto',
        marginRight: 8,
        fontWeight: 'bold',
    },
    timestamp: {
        fontSize: 11,
        color: colors.text.muted,
    },
    unreadDot: {
        width: 8,
        height: 8,
        borderRadius: 4,
        backgroundColor: colors.primary,
    },
    loadingText: {
        color: colors.text.muted,
        marginTop: 12,
    },
    emptyTitle: {
        fontSize: 22,
        fontWeight: 'bold',
        color: '#10B981',
        marginTop: 16,
    },
    emptyText: {
        fontSize: 14,
        color: colors.text.muted,
        textAlign: 'center',
        marginTop: 8,
        lineHeight: 22,
    },
});
