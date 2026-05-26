import React from 'react';
import { View, Text, Modal, StyleSheet, TouchableOpacity, ScrollView, SafeAreaView } from 'react-native';
import { SyncedEmail } from '../services/api';
import { Ionicons, MaterialIcons } from '@expo/vector-icons';

interface EmailReaderModalProps {
    visible: boolean;
    onClose: () => void;
    email: SyncedEmail | null;
}

const colorsList = ['#E53935', '#D81B60', '#8E24AA', '#5E35B1', '#3949AB', '#1E88E5', '#039BE5', '#00ACC1', '#00897B', '#43A047', '#F4511E'];
const getAvatarColor = (sender: string) => {
    let hash = 0;
    for (let i = 0; i < sender.length; i++) hash = sender.charCodeAt(i) + ((hash << 5) - hash);
    return colorsList[Math.abs(hash) % colorsList.length];
};

export const EmailReaderModal: React.FC<EmailReaderModalProps> = ({ visible, onClose, email }) => {
    if (!email) return null;

    const date = new Date(email.internal_date);
    const formattedDate = date.toLocaleDateString([], { month: 'short', day: 'numeric', year: 'numeric' }) + 
        ', ' + date.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }).replace(' AM', ' am').replace(' PM', ' pm');

    const isSuspicious = email.is_analyzed && email.risk_score !== undefined && email.risk_score >= 50;
    const senderName = email.sender.replace(/["']/g, '').split('<')[0].trim();
    const avatarColor = getAvatarColor(email.sender);
    const senderInitial = senderName.charAt(0).toUpperCase();

    return (
        <Modal
            animationType="slide"
            transparent={false}
            visible={visible}
            onRequestClose={onClose}
        >
            <SafeAreaView style={styles.container}>
                {/* Header Actions */}
                <View style={styles.header}>
                    <TouchableOpacity onPress={onClose} style={styles.iconBtn}>
                        <Ionicons name="arrow-back" size={24} color="#5F6368" />
                    </TouchableOpacity>
                    <View style={styles.headerActions}>
                        <TouchableOpacity style={styles.iconBtn}>
                            <MaterialIcons name="archive" size={24} color="#5F6368" />
                        </TouchableOpacity>
                        <TouchableOpacity style={styles.iconBtn}>
                            <Ionicons name="trash" size={24} color="#5F6368" />
                        </TouchableOpacity>
                        <TouchableOpacity style={styles.iconBtn}>
                            <Ionicons name="mail-unread" size={24} color="#5F6368" />
                        </TouchableOpacity>
                        <TouchableOpacity style={styles.iconBtn}>
                            <Ionicons name="ellipsis-vertical" size={24} color="#5F6368" />
                        </TouchableOpacity>
                    </View>
                </View>

                <ScrollView style={styles.content}>
                    {/* Subject */}
                    <View style={styles.subjectContainer}>
                        <Text style={styles.subjectText}>{email.subject}</Text>
                        <View style={styles.starIconBox}>
                            {isSuspicious ? (
                                <MaterialIcons name="report-problem" size={24} color="#d93025" />
                            ) : (
                                <MaterialIcons name="star-border" size={24} color="#5F6368" />
                            )}
                        </View>
                    </View>

                    {/* Tags */}
                    <View style={styles.tagRow}>
                        <View style={styles.tag}>
                            <Text style={styles.tagText}>Inbox</Text>
                        </View>
                        {isSuspicious && (
                            <View style={[styles.tag, { backgroundColor: '#FCE8E6' }]}>
                                <Text style={[styles.tagText, { color: '#D32F2F' }]}>Suspicious</Text>
                            </View>
                        )}
                    </View>

                    {/* Sender Info Row */}
                    <View style={styles.senderContainer}>
                        <View style={[styles.avatar, { backgroundColor: isSuspicious ? '#D32F2F' : avatarColor }]}>
                            <Text style={styles.avatarText}>{senderInitial}</Text>
                        </View>
                        <View style={styles.senderInfo}>
                            <View style={styles.senderNameRow}>
                                <Text style={styles.senderName} numberOfLines={1}>{senderName}</Text>
                                <Text style={styles.dateText}>{formattedDate}</Text>
                            </View>
                            <View style={styles.toMeRow}>
                                <Text style={styles.toMeText}>to me</Text>
                                <Ionicons name="chevron-down" size={14} color="#5F6368" />
                            </View>
                        </View>
                        
                        <View style={styles.senderActions}>
                            <TouchableOpacity style={styles.actionIcon}>
                                <Ionicons name="arrow-undo-outline" size={22} color="#5F6368" />
                            </TouchableOpacity>
                            <TouchableOpacity style={styles.actionIcon}>
                                <Ionicons name="ellipsis-vertical" size={22} color="#5F6368" />
                            </TouchableOpacity>
                        </View>
                    </View>

                    {/* Body */}
                    <View style={styles.bodyContainer}>
                        <Text style={styles.bodyText}>{email.body || email.snippet}</Text>
                    </View>
                </ScrollView>
            </SafeAreaView>
        </Modal>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#FFFFFF',
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        height: 56,
        paddingHorizontal: 4,
    },
    headerActions: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    iconBtn: {
        padding: 12,
    },
    content: {
        flex: 1,
    },
    subjectContainer: {
        paddingHorizontal: 16,
        paddingTop: 16,
        paddingBottom: 8,
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
    },
    subjectText: {
        fontSize: 22,
        color: '#202124',
        flex: 1,
        marginRight: 16,
        lineHeight: 28,
    },
    starIconBox: {
        marginTop: 4,
    },
    tagRow: {
        flexDirection: 'row',
        paddingHorizontal: 16,
        marginBottom: 20,
    },
    tag: {
        backgroundColor: '#f1f3f4',
        paddingHorizontal: 8,
        paddingVertical: 2,
        borderRadius: 4,
        marginRight: 8,
    },
    tagText: {
        color: '#5f6368',
        fontSize: 10,
        fontWeight: 'bold',
    },
    senderContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 16,
        paddingBottom: 20,
    },
    avatar: {
        width: 40,
        height: 40,
        borderRadius: 20,
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 12,
    },
    avatarText: {
        fontSize: 20,
        color: '#FFFFFF',
    },
    senderInfo: {
        flex: 1,
        justifyContent: 'center',
    },
    senderNameRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'baseline',
        marginBottom: 2,
    },
    senderName: {
        fontSize: 16,
        color: '#202124',
        marginRight: 8,
        flexShrink: 1,
    },
    dateText: {
        fontSize: 12,
        color: '#5f6368',
    },
    toMeRow: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    toMeText: {
        fontSize: 13,
        color: '#5f6368',
        marginRight: 2,
    },
    senderActions: {
        flexDirection: 'row',
        marginLeft: 8,
    },
    actionIcon: {
        padding: 8,
        marginLeft: 4,
    },
    bodyContainer: {
        paddingHorizontal: 16,
        paddingBottom: 40,
    },
    bodyText: {
        fontSize: 15,
        color: '#202124',
        lineHeight: 22,
    }
});
