import React from 'react';
import { View, Text, Modal, StyleSheet, TouchableOpacity, ScrollView } from 'react-native';
import { colors, spacing, typography } from '../theme';
import { Email } from '../data/mockEmails';
import { Ionicons } from '@expo/vector-icons';

interface ExplanationModalProps {
    visible: boolean;
    onClose: () => void;
    email: Email | null;
}

export const ExplanationModal: React.FC<ExplanationModalProps> = ({ visible, onClose, email }) => {
    if (!email) return null;

    return (
        <Modal
            animationType="slide"
            transparent={true}
            visible={visible}
            onRequestClose={onClose}
        >
            <View style={styles.centeredView}>
                <View style={styles.modalView}>
                    <View style={styles.header}>
                        <Text style={styles.title}>Analysis Report</Text>
                        <TouchableOpacity onPress={onClose}>
                            <Ionicons name="close" size={24} color={colors.text.secondary} />
                        </TouchableOpacity>
                    </View>

                    <ScrollView contentContainerStyle={styles.content}>
                        <View style={styles.scoreContainer}>
                            <View style={[styles.ring, { borderColor: colors.danger }]}>
                                <Text style={styles.scoreText}>{email.riskScore}%</Text>
                                <Text style={styles.scoreLabel}>RISK</Text>
                            </View>
                        </View>

                        <Text style={styles.sectionTitle}>Why this is suspicious:</Text>

                        {email.reasons && email.reasons.map((reason, index) => (
                            <View key={index} style={styles.reasonCard}>
                                <Ionicons name="warning-outline" size={20} color={colors.warning} />
                                <Text style={styles.reasonText}>{reason}</Text>
                            </View>
                        ))}

                        <View style={styles.educationBox}>
                            <Text style={styles.educationTitle}>💡 Safety Tip</Text>
                            <Text style={styles.educationText}>
                                Always verify the sender's email address matches the company they claim to be.
                            </Text>
                        </View>
                    </ScrollView>
                </View>
            </View>
        </Modal>
    );
};

const styles = StyleSheet.create({
    centeredView: {
        flex: 1,
        justifyContent: 'flex-end',
        backgroundColor: 'rgba(0,0,0,0.5)',
    },
    modalView: {
        backgroundColor: 'white',
        borderTopLeftRadius: 20,
        borderTopRightRadius: 20,
        padding: spacing.m,
        height: '70%',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: -2 },
        shadowOpacity: 0.25,
        shadowRadius: 4,
        elevation: 5,
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: spacing.l,
    },
    title: {
        fontSize: 20,
        fontWeight: 'bold',
        color: colors.primary,
    },
    content: {
        paddingBottom: 40,
    },
    scoreContainer: {
        alignItems: 'center',
        marginBottom: spacing.l,
    },
    ring: {
        width: 120,
        height: 120,
        borderRadius: 60,
        borderWidth: 8,
        justifyContent: 'center',
        alignItems: 'center',
    },
    scoreText: {
        fontSize: 32,
        fontWeight: 'bold',
        color: colors.text.primary,
    },
    scoreLabel: {
        fontSize: 14,
        color: colors.text.secondary,
        fontWeight: '600',
    },
    sectionTitle: {
        fontSize: 18,
        fontWeight: '600',
        color: colors.text.primary,
        marginBottom: spacing.m,
    },
    reasonCard: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: colors.background,
        padding: spacing.m,
        borderRadius: 12,
        marginBottom: spacing.s,
    },
    reasonText: {
        marginLeft: spacing.m,
        fontSize: 16,
        color: colors.text.primary,
        flex: 1,
    },
    educationBox: {
        marginTop: spacing.l,
        backgroundColor: '#EFF6FF', // Light blue
        padding: spacing.m,
        borderRadius: 12,
        borderLeftWidth: 4,
        borderLeftColor: colors.primary,
    },
    educationTitle: {
        fontSize: 16,
        fontWeight: 'bold',
        color: colors.primary,
        marginBottom: 4,
    },
    educationText: {
        fontSize: 14,
        color: colors.text.secondary,
    }
});
