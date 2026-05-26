import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../contexts/AuthContext';
import { GmailService, SyncedEmail } from '../services/api';

export default function HomeScreen() {
    const { user, isSyncing } = useAuth();
    const displayName = user?.name?.split(' ')[0] ?? 'User';

    const [emails, setEmails] = useState<SyncedEmail[]>([]);
    const [statsLoading, setStatsLoading] = useState(true);

    useEffect(() => {
        fetchStats();
    }, []);

    // Refresh stats once background sync finishes
    useEffect(() => {
        if (!isSyncing) {
            fetchStats();
        }
    }, [isSyncing]);

    const fetchStats = async () => {
        try {
            const result = await GmailService.getEmails(600);
            setEmails(result.emails);
        } catch {
            // Backend may not be running yet, silently ignore
        } finally {
            setStatsLoading(false);
        }
    };

    const scanned = emails.filter(e => e.is_analyzed).length;
    const threats = emails.filter(e => (e.risk_score ?? 0) >= 70).length;
    const riskLevel = threats === 0 ? 'LOW' : threats < 3 ? 'MEDIUM' : 'HIGH';
    const riskColor = threats === 0 ? '#68D391' : threats < 3 ? '#F6AD55' : '#FC8181';
    const shieldIcon = threats === 0 ? 'shield-checkmark' : 'shield-half';

    return (
        <SafeAreaView style={styles.container}>
            {/* Header */}
            <View style={styles.header}>
                <View>
                    <Text style={styles.greeting}>Hello, {displayName} 👋</Text>
                    <Text style={styles.subtitle}>
                        {isSyncing ? 'Syncing your inbox…' : 'Your inbox is monitored'}
                    </Text>
                </View>
                <TouchableOpacity style={styles.profileBtn}>
                    <Ionicons name="person-circle-outline" size={36} color="#3B82F6" />
                </TouchableOpacity>
            </View>

            {/* Sync banner */}
            {isSyncing && (
                <View style={styles.syncBanner}>
                    <ActivityIndicator size="small" color="#93C5FD" style={{ marginRight: 8 }} />
                    <Text style={styles.syncBannerText}>
                        Scanning your Gmail for phishing threats…
                    </Text>
                </View>
            )}

            {/* Shield Status Card */}
            <View style={styles.shieldCard}>
                <Ionicons name={shieldIcon} size={64} color={riskColor} />
                <Text style={[styles.statusTitle, { color: riskColor }]}>
                    {threats === 0 ? "You're Protected" : `${threats} Threat${threats > 1 ? 's' : ''} Found`}
                </Text>
                <Text style={styles.statusSub}>Risk Level: {riskLevel}</Text>

                <View style={styles.statsRow}>
                    {statsLoading ? (
                        <ActivityIndicator color="#3B82F6" />
                    ) : (
                        <>
                            <View style={styles.stat}>
                                <Text style={styles.statValue}>{emails.length}</Text>
                                <Text style={styles.statLabel}>Synced</Text>
                            </View>
                            <View style={styles.statDivider} />
                            <View style={styles.stat}>
                                <Text style={styles.statValue}>{scanned}</Text>
                                <Text style={styles.statLabel}>Scanned</Text>
                            </View>
                            <View style={styles.statDivider} />
                            <View style={styles.stat}>
                                <Text style={[styles.statValue, threats > 0 && { color: '#FC8181' }]}>
                                    {threats}
                                </Text>
                                <Text style={styles.statLabel}>Threats</Text>
                            </View>
                        </>
                    )}
                </View>
            </View>

            {/* Quick Actions */}
            <Text style={styles.sectionTitle}>Quick Actions</Text>
            <View style={styles.actionsGrid}>
                <TouchableOpacity style={styles.actionBtn}>
                    <View style={[styles.iconBox, { backgroundColor: '#1E3A5F' }]}>
                        <Ionicons name="mail" size={24} color="#3B82F6" />
                    </View>
                    <Text style={styles.actionText}>Scan Email</Text>
                </TouchableOpacity>

                <TouchableOpacity style={styles.actionBtn}>
                    <View style={[styles.iconBox, { backgroundColor: '#2D1F00' }]}>
                        <Ionicons name="link" size={24} color="#F59E0B" />
                    </View>
                    <Text style={styles.actionText}>Check Link</Text>
                </TouchableOpacity>

                <TouchableOpacity style={styles.actionBtn}>
                    <View style={[styles.iconBox, { backgroundColor: '#0D2D1F' }]}>
                        <Ionicons name="school" size={24} color="#10B981" />
                    </View>
                    <Text style={styles.actionText}>Tips</Text>
                </TouchableOpacity>
            </View>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#0F172A',
        padding: 20,
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 16,
    },
    greeting: {
        fontSize: 22,
        fontWeight: 'bold',
        color: '#FFFFFF',
    },
    subtitle: {
        fontSize: 13,
        color: '#64748B',
        marginTop: 2,
    },
    profileBtn: {
        padding: 4,
    },
    syncBanner: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#1E3A5F',
        borderRadius: 10,
        paddingVertical: 10,
        paddingHorizontal: 14,
        marginBottom: 16,
        borderWidth: 1,
        borderColor: '#2563EB',
    },
    syncBannerText: {
        color: '#93C5FD',
        fontSize: 13,
        flex: 1,
    },
    shieldCard: {
        backgroundColor: '#1E293B',
        borderRadius: 20,
        padding: 24,
        alignItems: 'center',
        borderWidth: 1,
        borderColor: '#2D3748',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 10,
        elevation: 6,
        marginBottom: 28,
    },
    statusTitle: {
        fontSize: 22,
        fontWeight: 'bold',
        marginTop: 12,
    },
    statusSub: {
        fontSize: 13,
        color: '#64748B',
        marginTop: 4,
        marginBottom: 20,
    },
    statsRow: {
        flexDirection: 'row',
        width: '100%',
        justifyContent: 'space-around',
        alignItems: 'center',
        borderTopWidth: 1,
        borderTopColor: '#2D3748',
        paddingTop: 16,
        minHeight: 56,
    },
    stat: {
        alignItems: 'center',
    },
    statValue: {
        fontSize: 22,
        fontWeight: 'bold',
        color: '#FFFFFF',
    },
    statLabel: {
        fontSize: 11,
        color: '#64748B',
        marginTop: 2,
        textTransform: 'uppercase',
        letterSpacing: 0.5,
    },
    statDivider: {
        width: 1,
        height: 30,
        backgroundColor: '#2D3748',
    },
    sectionTitle: {
        fontSize: 14,
        fontWeight: '700',
        color: '#94A3B8',
        textTransform: 'uppercase',
        letterSpacing: 0.8,
        marginBottom: 14,
    },
    actionsGrid: {
        flexDirection: 'row',
        justifyContent: 'space-between',
    },
    actionBtn: {
        alignItems: 'center',
        width: '30%',
        backgroundColor: '#1E293B',
        padding: 16,
        borderRadius: 14,
        borderWidth: 1,
        borderColor: '#2D3748',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.2,
        shadowRadius: 5,
        elevation: 3,
    },
    iconBox: {
        padding: 10,
        borderRadius: 12,
        marginBottom: 8,
    },
    actionText: {
        fontSize: 12,
        fontWeight: '600',
        color: '#CBD5E1',
    },
});
