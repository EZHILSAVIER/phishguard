import { StatusBar } from 'expo-status-bar';
import { Text, View, ActivityIndicator } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { colors } from './src/theme';
import React, { useState, useEffect } from 'react';

// Auth
import { AuthProvider, useAuth } from './src/contexts/AuthContext';
import LoginScreen from './src/screens/LoginScreen';

// Screens
import { InboxScreen } from './src/screens/InboxScreen';
import EmailScannerScreen from './src/screens/EmailScannerScreen';
import AlertsScreen from './src/screens/AlertsScreen';
import { LearnScreen } from './src/screens/LearnScreen';
import { NotificationService } from './src/services/api';

// Placeholder screen for tabs not yet implemented
const PlaceholderScreen = ({ name }: { name: string }) => (
  <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: colors.background }}>
    <Ionicons name="construct-outline" size={48} color={colors.text.muted} />
    <Text style={{ marginTop: 16, color: colors.text.secondary }}>{name} Coming Soon</Text>
  </View>
);



const Tab = createBottomTabNavigator();

// ─── Main App (inside AuthProvider) ─────────────────────────
function AppContent() {
  const { isAuthenticated, isLoading } = useAuth();
  const [unreadCount, setUnreadCount] = useState(0);

  // Poll for unread notification count
  useEffect(() => {
    if (!isAuthenticated) return;

    const fetchCount = async () => {
      try {
        const count = await NotificationService.getUnreadCount();
        setUnreadCount(count);
      } catch {
        // Silent fail — not critical
      }
    };

    fetchCount();
    const interval = setInterval(fetchCount, 30000); // Poll every 30s
    return () => clearInterval(interval);
  }, [isAuthenticated]);

  // Show loading spinner while checking session
  if (isLoading) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: colors.background }}>
        <ActivityIndicator size="large" color={colors.primary} />
        <Text style={{ marginTop: 16, color: colors.text.muted }}>Loading...</Text>
      </View>
    );
  }

  // Show login screen if not authenticated
  if (!isAuthenticated) {
    return <LoginScreen />;
  }

  // Authenticated — show main app
  return (
    <NavigationContainer>
      <Tab.Navigator
        screenOptions={({ route }) => ({
          headerShown: false,
          tabBarStyle: {
            backgroundColor: colors.card,
            borderTopColor: colors.border,
            height: 60,
            paddingBottom: 8,
            paddingTop: 8,
          },
          tabBarActiveTintColor: colors.primary,
          tabBarInactiveTintColor: colors.text.muted,
          tabBarIcon: ({ focused, color, size }) => {
            let iconName: keyof typeof Ionicons.glyphMap = 'mail';

            if (route.name === 'Inbox') iconName = focused ? 'mail' : 'mail-outline';
            else if (route.name === 'Scan') iconName = focused ? 'scan-circle' : 'scan-circle-outline';
            else if (route.name === 'Alerts') iconName = focused ? 'notifications' : 'notifications-outline';
            else if (route.name === 'Learn') iconName = focused ? 'school' : 'school-outline';

            return <Ionicons name={iconName} size={size} color={color} />;
          },
        })}
      >
        <Tab.Screen name="Inbox" component={InboxScreen} />
        <Tab.Screen name="Scan" component={EmailScannerScreen} />
        <Tab.Screen
          name="Alerts"
          component={AlertsScreen}
          options={{
            tabBarBadge: unreadCount > 0 ? unreadCount : undefined,
            tabBarBadgeStyle: {
              backgroundColor: '#EF4444',
              fontSize: 10,
              minWidth: 18,
              height: 18,
              lineHeight: 18,
            },
          }}
        />
        <Tab.Screen name="Learn" component={LearnScreen} />
      </Tab.Navigator>
    </NavigationContainer>
  );
}

// ─── Root App ───────────────────────────────────────────────
export default function App() {
  return (
    <SafeAreaProvider>
      <AuthProvider>
        <AppContent />
        <StatusBar style="dark" />
      </AuthProvider>
    </SafeAreaProvider>
  );
}
