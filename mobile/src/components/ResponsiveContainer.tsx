import React from 'react';
import { View, StyleSheet, Platform, Dimensions } from 'react-native';
import { colors } from '../theme';

interface ResponsiveContainerProps {
    children: React.ReactNode;
    backgroundColor?: string;
}

export const ResponsiveContainer: React.FC<ResponsiveContainerProps> = ({
    children,
    backgroundColor = colors.background
}) => {
    return (
        <View style={[styles.outerContainer, { backgroundColor }]}>
            <View style={styles.innerContainer}>
                {children}
            </View>
        </View>
    );
};

const styles = StyleSheet.create({
    outerContainer: {
        flex: 1,
        // On web, we might want a darker background outside the mobile view for contrast
        backgroundColor: Platform.OS === 'web' ? '#E5E7EB' : colors.background,
        alignItems: 'center',
    },
    innerContainer: {
        flex: 1,
        width: '100%',
        maxWidth: 600, // Limit width to standard mobile/tablet size
        backgroundColor: colors.background,
        // Add shadow on web for "floating card" effect
        ...Platform.select({
            web: {
                shadowColor: '#000',
                shadowOffset: { width: 0, height: 0 },
                shadowOpacity: 0.1,
                shadowRadius: 20,
            }
        })
    }
});
