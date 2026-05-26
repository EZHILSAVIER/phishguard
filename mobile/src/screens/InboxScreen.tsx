import React, { useState, useEffect, useCallback } from 'react';
import { View, Text, FlatList, StyleSheet, StatusBar, ActivityIndicator, RefreshControl, TouchableOpacity, useWindowDimensions, TextInput } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { EmailRow } from '../components/EmailRow';
import { ResponsiveContainer } from '../components/ResponsiveContainer';
import { EmailReaderModal } from '../components/EmailReaderModal';
import { GmailService, SyncedEmail } from '../services/api';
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
                    <Ionicons name="mail" size={20} color="#202124" style={styles.sidebarIcon} />
                    <Text style={[styles.sidebarItemText, {fontWeight: 'bold', color: '#d93025'}]}>Inbox</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.sidebarItem}>
                    <Ionicons name="star-outline" size={20} color="#5F6368" style={styles.sidebarIcon} />
                    <Text style={styles.sidebarItemText}>Starred</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.sidebarItem}>
                    <Ionicons name="time-outline" size={20} color="#5F6368" style={styles.sidebarIcon} />
                    <Text style={styles.sidebarItemText}>Snoozed</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.sidebarItem}>
                    <Ionicons name="send-outline" size={20} color="#5F6368" style={styles.sidebarIcon} />
                    <Text style={styles.sidebarItemText}>Sent</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.sidebarItem}>
                    <Ionicons name="document-outline" size={20} color="#5F6368" style={styles.sidebarIcon} />
                    <Text style={styles.sidebarItemText}>Drafts</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.sidebarItem}>
                    <Ionicons name="chevron-down-outline" size={20} color="#5F6368" style={styles.sidebarIcon} />
                    <Text style={styles.sidebarItemText}>More</Text>
                </TouchableOpacity>
            </View>
        </View>
    );
};

export const InboxScreen = () => {
    const { isSyncing } = useAuth();
    const [emails, setEmails] = useState<SyncedEmail[]>([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    
    // Reader modal state
    const [selectedEmail, setSelectedEmail] = useState<SyncedEmail | null>(null);
    const [readerVisible, setReaderVisible] = useState(false);

    const { width } = useWindowDimensions();
    const isDesktop = width >= 768;

    useEffect(() => {
        loadEmails();
    }, []);

    const loadEmails = async () => {
        try {
            const result = await GmailService.getEmails(600);
            setEmails(result.emails || []);
        } catch (error) {
            console.error('Failed to load emails for InboxScreen', error);
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    };

    const onRefresh = useCallback(() => {
        setRefreshing(true);
        loadEmails();
    }, []);

    const handleRowPress = (email: SyncedEmail) => {
        setSelectedEmail(email);
        setReaderVisible(true);
    };

    const Content = (
        <View style={styles.mainLayout}>
            {isDesktop && <DesktopSidebar />}
            
            <View style={[styles.contentArea, isDesktop && styles.desktopContentArea]}>
                {!isDesktop && (
                    <View style={styles.searchPill}>
                        <TouchableOpacity style={styles.menuIcon}>
                            <Ionicons name="menu" size={24} color="#5f6368" />
                        </TouchableOpacity>
                        <Text style={styles.searchText}>Search in mail</Text>
                        <TouchableOpacity style={styles.profileCircle}>
                            <Text style={styles.profileText}>S</Text>
                        </TouchableOpacity>
                    </View>
                )}

                {isSyncing && (
                    <View style={styles.syncingBanner}>
                        <ActivityIndicator size="small" color="#1A73E8" style={{ marginRight: 8 }} />
                        <Text style={styles.syncingText}>Syncing inbox...</Text>
                    </View>
                )}

                {!isDesktop && (
                    <View style={styles.sectionHeader}>
                        <Text style={styles.sectionHeaderText}>Primary</Text>
                    </View>
                )}

                {loading ? (
                    <View style={styles.loadingContainer}>
                        <ActivityIndicator size="large" color="#1A73E8" />
                    </View>
                ) : (
                    <FlatList
                        data={emails}
                        keyExtractor={(item) => item.id}
                        renderItem={({ item }) => (
                            <EmailRow
                                email={item}
                                onPress={handleRowPress}
                            />
                        )}
                        contentContainerStyle={styles.listContent}
                        style={{ flex: 1, width: '100%' }}
                        refreshControl={
                            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={['#1A73E8']} />
                        }
                        ListEmptyComponent={
                            <View style={styles.emptyContainer}>
                                <Text style={styles.emptyText}>Nothing in Primary.</Text>
                            </View>
                        }
                    />
                )}
            </View>
        </View>
    );

    return (
        <SafeAreaView style={styles.container}>
            <StatusBar barStyle="dark-content" backgroundColor={isDesktop ? '#F8F9FA' : '#FFFFFF'} />
            
            {isDesktop ? (
                <View style={styles.container}>
                    {/* Desktop Header */}
                    <View style={styles.desktopHeader}>
                        <View style={styles.desktopLogoRow}>
                            <TouchableOpacity style={{marginRight: 20}}>
                                <Ionicons name="menu" size={24} color="#5F6368" />
                            </TouchableOpacity>
                            <Ionicons name="shield-checkmark" size={28} color="#3B82F6" />
                            <Text style={styles.desktopTitle}>PhishGuard</Text>
                        </View>

                        <View style={styles.desktopSearchBox}>
                            <Ionicons name="search" size={20} color="#5F6368" />
                            <TextInput 
                                placeholder="Search mail" 
                                placeholderTextColor="#5F6368"
                                style={styles.desktopSearchInput}
                            />
                            <Ionicons name="options-outline" size={20} color="#5F6368" />
                        </View>

                        <View style={styles.desktopActions}>
                            <TouchableOpacity style={{ marginRight: 20 }}>
                                <Ionicons name="help-circle-outline" size={24} color="#5F6368" />
                            </TouchableOpacity>
                            <TouchableOpacity style={{ marginRight: 20 }}>
                                <Ionicons name="settings-outline" size={24} color="#5F6368" />
                            </TouchableOpacity>
                            <TouchableOpacity style={{ marginRight: 20 }}>
                                <Ionicons name="grid" size={24} color="#5F6368" />
                            </TouchableOpacity>
                            <View style={styles.profileCircle}>
                                <Text style={styles.profileText}>S</Text>
                            </View>
                        </View>
                    </View>
                    
                    {/* Render Content natively on Desktop (no width restriction) */}
                    {Content}
                </View>
            ) : (
                <ResponsiveContainer>
                    {Content}
                </ResponsiveContainer>
            )}

            {/* Email Reader Modal */}
            <EmailReaderModal
                visible={readerVisible}
                onClose={() => setReaderVisible(false)}
                email={selectedEmail}
            />
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#FFFFFF',
    },
    mainLayout: {
        flex: 1,
        flexDirection: 'row',
    },
    contentArea: {
        flex: 1,
        backgroundColor: '#FFFFFF',
    },
    desktopContentArea: {
        backgroundColor: '#FFFFFF',
        marginRight: 16,
        marginBottom: 16,
        borderRadius: 16,
        overflow: 'hidden',
    },
    desktopHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: 16,
        height: 64,
        backgroundColor: '#F8F9FA',
    },
    desktopLogoRow: {
        flexDirection: 'row',
        alignItems: 'center',
        minWidth: 238, // matches sidebar roughly
    },
    desktopTitle: {
        fontSize: 22,
        color: '#5F6368',
        fontWeight: '500',
        marginLeft: 8,
    },
    desktopSearchBox: {
        flex: 1,
        maxWidth: 720,
        backgroundColor: '#EAF1FB',
        borderRadius: 24,
        height: 48,
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 16,
        marginHorizontal: 16,
    },
    desktopSearchInput: {
        flex: 1,
        color: '#202124',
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
    desktopSidebar: {
        width: 256,
        paddingTop: 16,
        backgroundColor: '#F8F9FA',
    },
    composeBtn: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#C2E7FF',
        borderRadius: 16,
        paddingHorizontal: 20,
        paddingVertical: 18,
        alignSelf: 'flex-start',
        marginLeft: 8,
        marginBottom: 16,
    },
    composeText: {
        color: '#001D35',
        fontSize: 14,
        fontWeight: '500',
        marginLeft: 12,
    },
    sidebarFolders: {
        paddingRight: 16,
    },
    sidebarItem: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: 8,
        paddingLeft: 24,
        borderTopRightRadius: 16,
        borderBottomRightRadius: 16,
        marginVertical: 2,
    },
    sidebarItemActive: {
        backgroundColor: '#FCE8E6',
    },
    sidebarIcon: {
        width: 24,
    },
    sidebarItemText: {
        color: '#202124',
        fontSize: 14,
        marginLeft: 16,
    },
    searchPill: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#F1F3F4',
        marginHorizontal: 16,
        marginTop: 8,
        marginBottom: 16,
        borderRadius: 24,
        height: 48,
        paddingHorizontal: 12,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.1,
        shadowRadius: 2,
        elevation: 2,
    },
    menuIcon: {
        padding: 4,
        marginRight: 12,
    },
    searchText: {
        flex: 1,
        color: '#5F6368',
        fontSize: 16,
    },
    profileCircle: {
        width: 32,
        height: 32,
        borderRadius: 16,
        backgroundColor: '#1E88E5',
        justifyContent: 'center',
        alignItems: 'center',
    },
    profileText: {
        color: 'white',
        fontWeight: '500',
        fontSize: 16,
    },
    sectionHeader: {
        paddingHorizontal: 16,
        paddingBottom: 8,
    },
    sectionHeaderText: {
        fontSize: 12,
        fontWeight: 'bold',
        color: '#5F6368',
        textTransform: 'uppercase',
        letterSpacing: 0.8,
    },
    listContent: {
        paddingBottom: 80,
    },
    loadingContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    syncingBanner: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: 8,
        backgroundColor: '#E8F0FE',
        marginHorizontal: 16,
        borderRadius: 8,
        marginBottom: 8,
    },
    syncingText: {
        color: '#1A73E8',
        fontSize: 13,
        fontWeight: '500',
    },
    emptyContainer: {
        padding: 40,
        alignItems: 'center',
    },
    emptyText: {
        color: '#5F6368',
        fontSize: 16,
    }
});
