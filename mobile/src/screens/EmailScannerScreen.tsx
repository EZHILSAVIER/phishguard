import React, { useState, useEffect, useCallback, useRef } from 'react';
import {
    StyleSheet, Text, View, FlatList, TouchableOpacity,
    ActivityIndicator, Alert, RefreshControl, useWindowDimensions, TextInput
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { GmailService, SyncedEmail, DetectionService } from '../services/api';
import { useAuth } from '../contexts/AuthContext';

const DesktopSidebar = () => {
    return (
        <View style={styles.desktopSidebar}>
            <TouchableOpacity style={styles.composeBtn}>
                <Ionicons name="pencil" size={20} color="#FFFFFF" />
                <Text style={styles.composeText}>Compose</Text>
            </TouchableOpacity>
            
            <View style={styles.sidebarFolders}>
                <TouchableOpacity style={[styles.sidebarItem, styles.sidebarItemActive]}>
                    <Ionicons name="mail" size={20} color="#64748B" style={styles.sidebarIcon} />
                    <Text style={[styles.sidebarItemText, {fontWeight: 'bold', color: '#FFFFFF'}]}>Inbox</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.sidebarItem}>
                    <Ionicons name="star-outline" size={20} color="#64748B" style={styles.sidebarIcon} />
                    <Text style={styles.sidebarItemText}>Starred</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.sidebarItem}>
                    <Ionicons name="time-outline" size={20} color="#64748B" style={styles.sidebarIcon} />
                    <Text style={styles.sidebarItemText}>Snoozed</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.sidebarItem}>
                    <Ionicons name="send-outline" size={20} color="#64748B" style={styles.sidebarIcon} />
                    <Text style={styles.sidebarItemText}>Sent</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.sidebarItem}>
                    <Ionicons name="document-outline" size={20} color="#64748B" style={styles.sidebarIcon} />
                    <Text style={styles.sidebarItemText}>Drafts</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.sidebarItem}>
                    <Ionicons name="chevron-down-outline" size={20} color="#64748B" style={styles.sidebarIcon} />
                    <Text style={styles.sidebarItemText}>More</Text>
                </TouchableOpacity>
            </View>
        </View>
    );
};

export default function EmailScannerScreen() {
    const { isSyncing, syncGmail, hasGoogleToken, signInWithGoogle } = useAuth();
    const [emails, setEmails] = useState<SyncedEmail[]>([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [analyzingId, setAnalyzingId] = useState<string | null>(null);
    const [loadError, setLoadError] = useState<string | null>(null);
    const [isStreaming, setIsStreaming] = useState(false);
    const { width } = useWindowDimensions();

    const isDesktop = width >= 768;

    // Track whether a real sync transition (true→false) happened
    const wasSyncing = useRef(false);

    // Initial load — wait briefly so JWT header is set after login
    useEffect(() => {
        const timer = setTimeout(() => loadEmails(), 800);
        return () => clearTimeout(timer);
    }, []);

    // Real-time email simulation stream
    useEffect(() => {
        if (!hasGoogleToken) return;
        setIsStreaming(true);
        
        const interval = setInterval(async () => {
            try {
                await GmailService.simulateIncomingEmail();
                // Refresh list without showing full loading spinner
                const result = await GmailService.getEmails(600);
                setEmails(result.emails ?? []);
            } catch (error) {
                console.log('Stream simulation error:', error);
            }
        }, 15000); // Poll every 15 seconds
        
        return () => {
            clearInterval(interval);
            setIsStreaming(false);
        };
    }, [hasGoogleToken]);

    // Re-fetch ONLY when isSyncing goes from true → false (sync just finished)
    useEffect(() => {
        if (isSyncing) {
            wasSyncing.current = true;
        } else if (wasSyncing.current) {
            wasSyncing.current = false;
            loadEmails();
        }
    }, [isSyncing]);

    const loadEmails = async () => {
        setLoadError(null);
        try {
            const result = await GmailService.getEmails(600);
            setEmails(result.emails ?? []);
        } catch (err: any) {
            const msg = err?.response?.data?.detail ?? err?.message ?? String(err);
            console.error('❌ loadEmails failed:', msg);
            setLoadError(msg);
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    };
    const onRefresh = useCallback(async () => {
        setRefreshing(true);
        // 1. Trigger a fresh Gmail sync first
        await syncGmail();
        // 2. Then reload the email list from backend
        await loadEmails();
    }, [syncGmail]);

    const handleAnalyzeEmail = async (email: SyncedEmail) => {
        setAnalyzingId(email.id);
        try {
            const contentToAnalyze =
                email.links.length > 0 ? email.links[0] : email.snippet;
            const result = await DetectionService.analyzeLink(contentToAnalyze);

            const icon = result.risk_score > 50 ? '⚠️' : '✅';
            Alert.alert(
                `${icon} ${result.verdict}`,
                `Risk Score: ${result.risk_score}/100\n\nReasons:\n• ${result.reasons.join('\n• ')}`
            );
        } catch {
            Alert.alert('Analysis Failed', 'Could not reach the analysis engine.');
        } finally {
            setAnalyzingId(null);
        }
    };

    const getRiskColor = (score?: number) => {
        if (!score) return '#334155'; // Neutral
        if (score >= 70) return '#EF4444'; // Red
        if (score >= 40) return '#F59E0B'; // Orange
        return '#10B981'; // Green
    };

    const renderItem = ({ item }: { item: SyncedEmail }) => {
        const dateStr = new Date(item.internal_date).toLocaleDateString('en-US', {
            month: 'short', day: 'numeric'
        });

        if (isDesktop) {
            return (
                <TouchableOpacity
                    style={styles.desktopEmailRow}
                    onPress={() => handleAnalyzeEmail(item)}
                    disabled={analyzingId !== null}
                    activeOpacity={0.8}
                >
                    <View style={styles.desktopRowStart}>
                        <Ionicons name="square-outline" size={20} color="#64748B" />
                        <Ionicons name="star-outline" size={20} color="#64748B" style={{marginLeft: 12}} />
                        <Text style={styles.desktopSender} numberOfLines={1}>{item.sender.split('<')[0]}</Text>
                    </View>
                    
                    <View style={styles.desktopRowCenter}>
                        {item.is_analyzed && (
                            <View style={[styles.miniRiskBadge, {backgroundColor: getRiskColor(item.risk_score)}]}>
                                <Text style={styles.miniRiskText}>{item.risk_score}</Text>
                            </View>
                        )}
                        <Text style={styles.desktopSubject} numberOfLines={1}>
                            {item.subject} <Text style={styles.desktopSnippet}>- {item.snippet}</Text>
                        </Text>
                    </View>

                    <View style={styles.desktopRowEnd}>
                        {analyzingId === item.id ? (
                            <ActivityIndicator size="small" color="#3B82F6" />
                        ) : (
                            <Text style={styles.desktopDate}>{dateStr}</Text>
                        )}
                    </View>
                </TouchableOpacity>
            );
        }

        // Mobile Card Layout
        return (
            <TouchableOpacity
                style={styles.emailCard}
                onPress={() => handleAnalyzeEmail(item)}
                disabled={analyzingId !== null}
                activeOpacity={0.85}
            >
                <View style={styles.cardHeader}>
                    <View style={styles.senderRow}>
                        <View style={styles.avatarCircle}>
                            <Text style={styles.avatarText}>
                                {(item.sender?.[0] ?? '?').toUpperCase()}
                            </Text>
                        </View>
                        <View style={styles.senderInfo}>
                            <Text style={styles.senderName} numberOfLines={1}>
                                {item.sender}
                            </Text>
                            <Text style={styles.dateText}>
                                {dateStr}
                            </Text>
                        </View>
                    </View>

                    {item.is_analyzed && (
                        <View style={[styles.riskBadge, { backgroundColor: getRiskColor(item.risk_score) }]}>
                            <Text style={styles.riskText}>{item.risk_score ?? 0}</Text>
                        </View>
                    )}
                </View>

                <Text style={styles.subject} numberOfLines={1}>{item.subject}</Text>
                <Text style={styles.snippet} numberOfLines={2}>{item.snippet}</Text>

                {item.links.length > 0 && (
                    <View style={styles.linksRow}>
                        <Ionicons name="link-outline" size={12} color="#64748B" />
                        <Text style={styles.linksCount}>{item.links.length} link{item.links.length !== 1 ? 's' : ''}</Text>
                    </View>
                )}

                {analyzingId === item.id && (
                    <View style={styles.analyzingOverlay}>
                        <ActivityIndicator color="#3B82F6" size="small" />
                        <Text style={styles.analyzingText}>Scanning for threats…</Text>
                    </View>
                )}
            </TouchableOpacity>
        );
    };

    const renderHeader = () => (
        <View style={styles.listHeader}>
            {isSyncing && (
                <View style={styles.syncBanner}>
                    <ActivityIndicator size="small" color="#3B82F6" style={{ marginRight: 8 }} />
                    <Text style={styles.syncBannerText}>Syncing your Gmail inbox…</Text>
                </View>
            )}
            {!isSyncing && isStreaming && (
                <View style={[styles.syncBanner, { borderColor: '#10B981', backgroundColor: '#064E3B' }]}>
                    <View style={styles.liveDot} />
                    <Text style={[styles.syncBannerText, { color: '#34D399' }]}>Live Inbox Stream Active</Text>
                </View>
            )}
            {!isDesktop && (
                <Text style={styles.emailCount}>
                    {emails.length} email{emails.length !== 1 ? 's' : ''} synced
                </Text>
            )}
        </View>
    );

    const renderEmpty = () => (
        <View style={styles.emptyContainer}>
            {isSyncing ? (
                <>
                    <ActivityIndicator size="large" color="#3B82F6" />
                    <Text style={styles.emptyTitle}>Syncing your inbox…</Text>
                    <Text style={styles.emptySubtitle}>Fetching emails from Gmail</Text>
                </>
            ) : !hasGoogleToken ? (
                <>
                    <View style={styles.gmailIconBox}>
                        <Ionicons name="mail" size={40} color="#EA4335" />
                    </View>
                    <Text style={styles.emptyTitle}>Connect your Gmail</Text>
                    <Text style={styles.emptySubtitle}>
                        Sign in with Google to scan your inbox for phishing threats
                    </Text>
                    <TouchableOpacity style={styles.googleBtn} onPress={signInWithGoogle}>
                        <Ionicons name="logo-google" size={18} color="#fff" style={{ marginRight: 8 }} />
                        <Text style={styles.googleBtnText}>Sign in with Google</Text>
                    </TouchableOpacity>
                </>
            ) : loadError ? (
                <>
                    <Ionicons name="warning-outline" size={52} color="#FC8181" />
                    <Text style={styles.emptyTitle}>Could not load emails</Text>
                    <Text style={styles.emptySubtitle}>{loadError}</Text>
                    <TouchableOpacity style={styles.retryBtn} onPress={loadEmails}>
                        <Text style={styles.retryText}>Retry</Text>
                    </TouchableOpacity>
                </>
            ) : (
                <>
                    <Ionicons name="mail-open-outline" size={56} color="#3B82F6" />
                    <Text style={styles.emptyTitle}>No emails yet</Text>
                    <Text style={styles.emptySubtitle}>Tap below to sync your Gmail inbox now</Text>
                    <TouchableOpacity style={styles.retryBtn} onPress={onRefresh}>
                        <Ionicons name="sync-outline" size={16} color="#fff" style={{ marginRight: 6 }} />
                        <Text style={styles.retryText}>Sync Gmail Now</Text>
                    </TouchableOpacity>
                </>
            )}
        </View>
    );

    if (loading) {
        return (
            <SafeAreaView style={styles.loadingContainer}>
                <ActivityIndicator size="large" color="#3B82F6" />
                <Text style={styles.loadingText}>Loading your inbox…</Text>
            </SafeAreaView>
        );
    }

    return (
        <SafeAreaView style={styles.container}>
            {isDesktop ? (
                <View style={styles.desktopHeader}>
                    <View style={styles.desktopLogoRow}>
                        <TouchableOpacity style={{marginRight: 20}}>
                            <Ionicons name="menu" size={24} color="#E2E8F0" />
                        </TouchableOpacity>
                        <Ionicons name="mail" size={26} color="#EA4335" />
                        <Text style={styles.desktopTitle}>GMail Scanner</Text>
                    </View>

                    <View style={styles.desktopSearchBox}>
                        <Ionicons name="search" size={20} color="#94A3B8" />
                        <TextInput 
                            placeholder="Search mail" 
                            placeholderTextColor="#94A3B8"
                            style={styles.desktopSearchInput}
                        />
                        <Ionicons name="options-outline" size={20} color="#94A3B8" />
                    </View>

                    <View style={styles.desktopActions}>
                        <TouchableOpacity onPress={onRefresh} style={{ marginRight: 20 }}>
                            <Ionicons name="refresh" size={24} color="#E2E8F0" />
                        </TouchableOpacity>
                        <View style={styles.avatarCircleSmall}>
                            <Text style={styles.avatarTextSmall}>U</Text>
                        </View>
                    </View>
                </View>
            ) : (
                <View style={styles.titleBar}>
                    <View>
                        <Text style={styles.title}>Inbox Scanner</Text>
                        <Text style={styles.subtitle}>Tap an email to scan for threats</Text>
                    </View>
                    <TouchableOpacity onPress={onRefresh} style={styles.refreshBtn}>
                        <Ionicons name="refresh-outline" size={22} color="#3B82F6" />
                    </TouchableOpacity>
                </View>
            )}

            <View style={styles.mainLayout}>
                {isDesktop && hasGoogleToken && <DesktopSidebar />}

                <View style={[styles.contentArea, isDesktop && styles.desktopContentArea]}>
                    <FlatList
                        data={emails}
                        renderItem={renderItem}
                        keyExtractor={item => item.id}
                        contentContainerStyle={[
                            styles.list,
                            emails.length === 0 && styles.listEmpty,
                            isDesktop && styles.desktopList
                        ]}
                        ListHeaderComponent={renderHeader}
                        ListEmptyComponent={renderEmpty}
                        refreshControl={
                            <RefreshControl
                                refreshing={refreshing}
                                onRefresh={onRefresh}
                                tintColor="#3B82F6"
                            />
                        }
                    />
                </View>
            </View>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#0F172A',
    },
    loadingContainer: {
        flex: 1,
        backgroundColor: '#0F172A',
        justifyContent: 'center',
        alignItems: 'center',
        gap: 16,
    },
    loadingText: {
        color: '#94A3B8',
        fontSize: 15,
    },
    mainLayout: {
        flex: 1,
        flexDirection: 'row',
    },
    contentArea: {
        flex: 1,
    },
    desktopContentArea: {
        backgroundColor: '#1E293B',
        marginRight: 16,
        marginBottom: 16,
        borderRadius: 16,
        overflow: 'hidden',
    },
    desktopHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: 20,
        height: 64,
        backgroundColor: '#0F172A',
    },
    desktopLogoRow: {
        flexDirection: 'row',
        alignItems: 'center',
        minWidth: 220, // matches sidebar roughly
    },
    desktopTitle: {
        fontSize: 20,
        color: '#FFFFFF',
        fontWeight: '500',
        marginLeft: 8,
    },
    desktopSearchBox: {
        flex: 1,
        maxWidth: 720,
        backgroundColor: '#1E293B',
        borderRadius: 30,
        height: 48,
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 16,
        marginHorizontal: 16,
    },
    desktopSearchInput: {
        flex: 1,
        color: '#FFFFFF',
        fontSize: 16,
        marginLeft: 12,
        // @ts-ignore
        outlineStyle: 'none',
    },
    desktopActions: {
        flexDirection: 'row',
        alignItems: 'center',
        minWidth: 100,
        justifyContent: 'flex-end',
    },
    avatarCircleSmall: {
        width: 32,
        height: 32,
        borderRadius: 16,
        backgroundColor: '#3B82F6',
        justifyContent: 'center',
        alignItems: 'center',
    },
    avatarTextSmall: {
        color: '#FFFFFF',
        fontWeight: 'bold',
    },
    desktopSidebar: {
        width: 256,
        paddingTop: 16,
        backgroundColor: '#0F172A',
    },
    composeBtn: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#3B82F6',
        borderRadius: 16,
        paddingHorizontal: 20,
        paddingVertical: 14,
        alignSelf: 'flex-start',
        marginLeft: 16,
        marginBottom: 24,
    },
    composeText: {
        color: '#FFFFFF',
        fontSize: 15,
        fontWeight: '600',
        marginLeft: 12,
    },
    sidebarFolders: {
        paddingRight: 16,
    },
    sidebarItem: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: 10,
        paddingLeft: 24,
        borderTopRightRadius: 20,
        borderBottomRightRadius: 20,
        marginBottom: 2,
    },
    sidebarItemActive: {
        backgroundColor: '#1E293B',
    },
    sidebarIcon: {
        width: 24,
    },
    sidebarItemText: {
        color: '#94A3B8',
        fontSize: 14,
        marginLeft: 16,
    },
    titleBar: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: 20,
        marginBottom: 16,
        marginTop: 10,
    },
    title: {
        fontSize: 26,
        fontWeight: 'bold',
        color: '#FFFFFF',
    },
    subtitle: {
        color: '#64748B',
        fontSize: 13,
        marginTop: 2,
    },
    refreshBtn: {
        padding: 8,
        backgroundColor: '#1E293B',
        borderRadius: 10,
    },
    list: {
        paddingHorizontal: 20,
        paddingBottom: 30,
    },
    desktopList: {
        paddingHorizontal: 0,
        paddingTop: 8,
    },
    listEmpty: {
        flex: 1,
    },
    listHeader: {
        marginBottom: 12,
        paddingHorizontal: 16, // Extra for desktop safety
    },
    syncBanner: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#1E3A5F',
        borderRadius: 10,
        paddingVertical: 8,
        paddingHorizontal: 12,
        marginBottom: 10,
        borderWidth: 1,
        borderColor: '#2563EB',
    },
    syncBannerText: {
        color: '#93C5FD',
        fontSize: 13,
    },
    liveDot: {
        width: 8,
        height: 8,
        borderRadius: 4,
        backgroundColor: '#10B981',
        marginRight: 8,
    },
    emailCount: {
        color: '#475569',
        fontSize: 12,
        fontWeight: '600',
        textTransform: 'uppercase',
        letterSpacing: 0.5,
    },
    
    // --- Mobile Card Styles ---
    emailCard: {
        backgroundColor: '#1E293B',
        borderRadius: 14,
        padding: 14,
        marginBottom: 12,
        borderWidth: 1,
        borderColor: '#2D3748',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.2,
        shadowRadius: 6,
        elevation: 3,
    },
    cardHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 10,
    },
    senderRow: {
        flexDirection: 'row',
        alignItems: 'center',
        flex: 1,
        marginRight: 8,
    },
    avatarCircle: {
        width: 36,
        height: 36,
        borderRadius: 18,
        backgroundColor: '#334155',
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 10,
    },
    avatarText: {
        color: '#94A3B8',
        fontSize: 15,
        fontWeight: '700',
    },
    senderInfo: {
        flex: 1,
    },
    senderName: {
        color: '#CBD5E1',
        fontSize: 13,
        fontWeight: '600',
    },
    dateText: {
        color: '#475569',
        fontSize: 11,
        marginTop: 1,
    },
    riskBadge: {
        width: 36,
        height: 36,
        borderRadius: 10,
        justifyContent: 'center',
        alignItems: 'center',
    },
    riskText: {
        fontSize: 12,
        fontWeight: '700',
        color: '#FFFFFF',
    },
    subject: {
        color: '#E2E8F0',
        fontSize: 15,
        fontWeight: '600',
        marginBottom: 4,
    },
    snippet: {
        color: '#64748B',
        fontSize: 13,
        lineHeight: 18,
    },
    linksRow: {
        flexDirection: 'row',
        alignItems: 'center',
        marginTop: 8,
        gap: 4,
    },
    linksCount: {
        color: '#64748B',
        fontSize: 11,
    },

    // --- Desktop Row Styles ---
    desktopEmailRow: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: 10,
        paddingHorizontal: 16,
        borderBottomWidth: 1,
        borderBottomColor: '#2D3748', // Subtle border between rows
        backgroundColor: '#1E293B',
    },
    desktopRowStart: {
        flexDirection: 'row',
        alignItems: 'center',
        width: 250,
    },
    desktopSender: {
        color: '#E2E8F0',
        fontSize: 14,
        fontWeight: '600',
        marginLeft: 16,
    },
    desktopRowCenter: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
        paddingRight: 16,
    },
    miniRiskBadge: {
        paddingHorizontal: 6,
        paddingVertical: 2,
        borderRadius: 4,
        marginRight: 10,
    },
    miniRiskText: {
        fontSize: 11,
        fontWeight: 'bold',
        color: '#FFFFFF',
    },
    desktopSubject: {
        color: '#E2E8F0',
        fontSize: 14,
        fontWeight: '500',
    },
    desktopSnippet: {
        color: '#94A3B8',
        fontWeight: 'normal',
    },
    desktopRowEnd: {
        width: 80,
        alignItems: 'flex-end',
    },
    desktopDate: {
        color: '#94A3B8',
        fontSize: 13,
        fontWeight: '500',
    },

    // --- Overlays & Others ---
    analyzingOverlay: {
        position: 'absolute',
        top: 0, left: 0, right: 0, bottom: 0,
        backgroundColor: 'rgba(15,23,42,0.85)',
        justifyContent: 'center',
        alignItems: 'center',
        flexDirection: 'row',
        gap: 10,
    },
    analyzingText: {
        color: '#93C5FD',
        fontWeight: '600',
        fontSize: 14,
    },
    emptyContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        padding: 40,
        gap: 12,
    },
    emptyTitle: {
        fontSize: 18,
        fontWeight: '600',
        color: '#94A3B8',
    },
    emptySubtitle: {
        fontSize: 14,
        color: '#475569',
        textAlign: 'center',
    },
    retryBtn: {
        marginTop: 8,
        backgroundColor: '#3B82F6',
        borderRadius: 10,
        paddingVertical: 11,
        paddingHorizontal: 28,
        flexDirection: 'row',
        alignItems: 'center',
    },
    retryText: {
        color: '#FFFFFF',
        fontWeight: '700',
        fontSize: 14,
    },
    gmailIconBox: {
        width: 72,
        height: 72,
        borderRadius: 36,
        backgroundColor: '#1E293B',
        justifyContent: 'center',
        alignItems: 'center',
        borderWidth: 2,
        borderColor: '#EA4335',
        marginBottom: 4,
    },
    googleBtn: {
        marginTop: 8,
        backgroundColor: '#EA4335',
        borderRadius: 10,
        paddingVertical: 12,
        paddingHorizontal: 24,
        flexDirection: 'row',
        alignItems: 'center',
    },
    googleBtnText: {
        color: '#FFFFFF',
        fontWeight: '700',
        fontSize: 15,
    },
});
