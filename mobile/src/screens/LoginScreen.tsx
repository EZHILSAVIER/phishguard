import React from 'react';
import {
    View,
    Text,
    TouchableOpacity,
    StyleSheet,
    ActivityIndicator,
    TextInput,
    ScrollView,
    KeyboardAvoidingView,
    Platform,
    Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../contexts/AuthContext';

type AuthMode = 'login' | 'register';

export default function LoginScreen() {
    const { signInWithGoogle, signInWithEmail, signUpWithEmail, isLoading } = useAuth();

    const [mode, setMode] = React.useState<AuthMode>('login');
    const [email, setEmail] = React.useState('');
    const [password, setPassword] = React.useState('');
    const [name, setName] = React.useState('');
    const [showPassword, setShowPassword] = React.useState(false);
    const [busy, setBusy] = React.useState(false);
    const [error, setError] = React.useState('');

    const handleGoogleSignIn = async () => {
        setBusy(true);
        setError('');
        try {
            await signInWithGoogle();
        } catch (e: any) {
            setError('Google sign-in failed. Try again.');
        } finally {
            setBusy(false);
        }
    };

    const handleEmailAuth = async () => {
        setError('');
        if (!email.trim() || !password.trim()) {
            setError('Please enter your email and password.');
            return;
        }
        if (password.length < 6) {
            setError('Password must be at least 6 characters.');
            return;
        }
        setBusy(true);
        try {
            if (mode === 'login') {
                await signInWithEmail(email.trim(), password);
            } else {
                await signUpWithEmail(email.trim(), password, name.trim() || undefined);
            }
        } catch (e: any) {
            const msg = e?.response?.data?.detail || 'Authentication failed. Please try again.';
            setError(msg);
        } finally {
            setBusy(false);
        }
    };

    const toggleMode = () => {
        setMode(m => m === 'login' ? 'register' : 'login');
        setError('');
        setEmail('');
        setPassword('');
        setName('');
    };

    return (
        <KeyboardAvoidingView
            style={styles.container}
            behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        >
            <ScrollView
                contentContainerStyle={styles.scroll}
                keyboardShouldPersistTaps="handled"
                showsVerticalScrollIndicator={false}
            >
                {/* Background blobs */}
                <View style={styles.blobTop} />
                <View style={styles.blobBottom} />

                {/* Logo */}
                <View style={styles.logoSection}>
                    <View style={styles.logoContainer}>
                        <Ionicons name="shield-checkmark" size={56} color="#fff" />
                    </View>
                    <Text style={styles.appName}>PhishGuard</Text>
                    <Text style={styles.tagline}>AI-Powered Phishing Detection</Text>
                </View>

                {/* Card */}
                <View style={styles.card}>

                    {/* Mode toggle tabs */}
                    <View style={styles.tabs}>
                        <TouchableOpacity
                            style={[styles.tab, mode === 'login' && styles.tabActive]}
                            onPress={() => mode !== 'login' && toggleMode()}
                        >
                            <Text style={[styles.tabText, mode === 'login' && styles.tabTextActive]}>
                                Sign In
                            </Text>
                        </TouchableOpacity>
                        <TouchableOpacity
                            style={[styles.tab, mode === 'register' && styles.tabActive]}
                            onPress={() => mode !== 'register' && toggleMode()}
                        >
                            <Text style={[styles.tabText, mode === 'register' && styles.tabTextActive]}>
                                Register
                            </Text>
                        </TouchableOpacity>
                    </View>

                    {/* Name field (register only) */}
                    {mode === 'register' && (
                        <View style={styles.inputGroup}>
                            <Text style={styles.label}>Full Name</Text>
                            <View style={styles.inputWrapper}>
                                <Ionicons name="person-outline" size={18} color="#64748B" style={styles.inputIcon} />
                                <TextInput
                                    style={styles.input}
                                    placeholder="Your name (optional)"
                                    placeholderTextColor="#475569"
                                    value={name}
                                    onChangeText={setName}
                                    autoCapitalize="words"
                                    returnKeyType="next"
                                />
                            </View>
                        </View>
                    )}

                    {/* Email field */}
                    <View style={styles.inputGroup}>
                        <Text style={styles.label}>Email Address</Text>
                        <View style={styles.inputWrapper}>
                            <Ionicons name="mail-outline" size={18} color="#64748B" style={styles.inputIcon} />
                            <TextInput
                                style={styles.input}
                                placeholder="you@example.com"
                                placeholderTextColor="#475569"
                                value={email}
                                onChangeText={setEmail}
                                keyboardType="email-address"
                                autoCapitalize="none"
                                autoCorrect={false}
                                returnKeyType="next"
                            />
                        </View>
                    </View>

                    {/* Password field */}
                    <View style={styles.inputGroup}>
                        <Text style={styles.label}>Password</Text>
                        <View style={styles.inputWrapper}>
                            <Ionicons name="lock-closed-outline" size={18} color="#64748B" style={styles.inputIcon} />
                            <TextInput
                                style={[styles.input, { flex: 1 }]}
                                placeholder="Min. 6 characters"
                                placeholderTextColor="#475569"
                                value={password}
                                onChangeText={setPassword}
                                secureTextEntry={!showPassword}
                                returnKeyType="done"
                                onSubmitEditing={handleEmailAuth}
                            />
                            <TouchableOpacity onPress={() => setShowPassword(v => !v)} style={styles.eyeBtn}>
                                <Ionicons
                                    name={showPassword ? 'eye-off-outline' : 'eye-outline'}
                                    size={18}
                                    color="#64748B"
                                />
                            </TouchableOpacity>
                        </View>
                    </View>

                    {/* Error message */}
                    {!!error && (
                        <View style={styles.errorBox}>
                            <Ionicons name="alert-circle-outline" size={16} color="#FC8181" />
                            <Text style={styles.errorText}>{error}</Text>
                        </View>
                    )}

                    {/* Primary action button */}
                    <TouchableOpacity
                        style={[styles.primaryButton, busy && styles.primaryButtonDisabled]}
                        onPress={handleEmailAuth}
                        disabled={busy || isLoading}
                        activeOpacity={0.85}
                    >
                        {busy ? (
                            <ActivityIndicator color="#fff" size="small" />
                        ) : (
                            <Text style={styles.primaryButtonText}>
                                {mode === 'login' ? 'Sign In' : 'Create Account'}
                            </Text>
                        )}
                    </TouchableOpacity>

                    {/* Divider */}
                    <View style={styles.divider}>
                        <View style={styles.dividerLine} />
                        <Text style={styles.dividerText}>or continue with</Text>
                        <View style={styles.dividerLine} />
                    </View>

                    {/* Google button */}
                    <TouchableOpacity
                        style={styles.googleButton}
                        onPress={handleGoogleSignIn}
                        disabled={busy || isLoading}
                        activeOpacity={0.8}
                    >
                        <View style={styles.googleIconContainer}>
                            <Text style={styles.googleIcon}>G</Text>
                        </View>
                        <Text style={styles.googleButtonText}>Sign in with Google</Text>
                    </TouchableOpacity>

                </View>

                {/* Footer disclaimer */}
                <Text style={styles.disclaimer}>
                    By signing in, you grant read-only access to your Gmail inbox for phishing analysis.
                    We never modify or store your email content permanently.
                </Text>

            </ScrollView>
        </KeyboardAvoidingView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#0F172A',
    },
    scroll: {
        flexGrow: 1,
        alignItems: 'center',
        paddingHorizontal: 24,
        paddingTop: 60,
        paddingBottom: 40,
    },
    blobTop: {
        position: 'absolute',
        top: -80,
        left: -80,
        width: 300,
        height: 300,
        borderRadius: 150,
        backgroundColor: 'rgba(59,130,246,0.08)',
    },
    blobBottom: {
        position: 'absolute',
        bottom: -60,
        right: -60,
        width: 250,
        height: 250,
        borderRadius: 125,
        backgroundColor: 'rgba(99,102,241,0.08)',
    },
    logoSection: {
        alignItems: 'center',
        marginBottom: 32,
    },
    logoContainer: {
        width: 100,
        height: 100,
        borderRadius: 28,
        backgroundColor: 'rgba(59,130,246,0.18)',
        justifyContent: 'center',
        alignItems: 'center',
        borderWidth: 1.5,
        borderColor: 'rgba(59,130,246,0.35)',
        marginBottom: 16,
    },
    appName: {
        fontSize: 30,
        fontWeight: 'bold',
        color: '#FFFFFF',
        letterSpacing: 0.5,
    },
    tagline: {
        fontSize: 14,
        color: '#64748B',
        marginTop: 6,
    },
    card: {
        width: '100%',
        maxWidth: 440,
        backgroundColor: '#1E293B',
        borderRadius: 20,
        padding: 24,
        borderWidth: 1,
        borderColor: '#2D3748',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 8 },
        shadowOpacity: 0.3,
        shadowRadius: 20,
        elevation: 10,
    },
    tabs: {
        flexDirection: 'row',
        backgroundColor: '#0F172A',
        borderRadius: 10,
        padding: 4,
        marginBottom: 24,
    },
    tab: {
        flex: 1,
        paddingVertical: 9,
        borderRadius: 8,
        alignItems: 'center',
    },
    tabActive: {
        backgroundColor: '#3B82F6',
    },
    tabText: {
        fontSize: 14,
        fontWeight: '600',
        color: '#64748B',
    },
    tabTextActive: {
        color: '#FFFFFF',
    },
    inputGroup: {
        marginBottom: 16,
    },
    label: {
        fontSize: 13,
        fontWeight: '600',
        color: '#94A3B8',
        marginBottom: 6,
        marginLeft: 2,
    },
    inputWrapper: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#0F172A',
        borderRadius: 10,
        borderWidth: 1,
        borderColor: '#334155',
        paddingHorizontal: 12,
    },
    inputIcon: {
        marginRight: 8,
    },
    input: {
        flex: 1,
        height: 48,
        color: '#E2E8F0',
        fontSize: 15,
    },
    eyeBtn: {
        padding: 4,
    },
    errorBox: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: 'rgba(252,129,129,0.1)',
        borderRadius: 8,
        paddingVertical: 8,
        paddingHorizontal: 12,
        marginBottom: 12,
        borderWidth: 1,
        borderColor: 'rgba(252,129,129,0.2)',
    },
    errorText: {
        color: '#FC8181',
        fontSize: 13,
        marginLeft: 6,
        flex: 1,
    },
    primaryButton: {
        backgroundColor: '#3B82F6',
        borderRadius: 12,
        paddingVertical: 14,
        alignItems: 'center',
        marginTop: 4,
        shadowColor: '#3B82F6',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.35,
        shadowRadius: 10,
        elevation: 6,
    },
    primaryButtonDisabled: {
        opacity: 0.65,
    },
    primaryButtonText: {
        color: '#FFFFFF',
        fontSize: 16,
        fontWeight: '700',
        letterSpacing: 0.3,
    },
    divider: {
        flexDirection: 'row',
        alignItems: 'center',
        marginVertical: 20,
    },
    dividerLine: {
        flex: 1,
        height: 1,
        backgroundColor: '#2D3748',
    },
    dividerText: {
        color: '#475569',
        fontSize: 12,
        marginHorizontal: 12,
    },
    googleButton: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: '#FFFFFF',
        borderRadius: 12,
        paddingVertical: 13,
        paddingHorizontal: 20,
    },
    googleIconContainer: {
        width: 26,
        height: 26,
        borderRadius: 13,
        backgroundColor: '#4285F4',
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 10,
    },
    googleIcon: {
        color: '#FFFFFF',
        fontSize: 15,
        fontWeight: 'bold',
    },
    googleButtonText: {
        fontSize: 15,
        fontWeight: '600',
        color: '#1E293B',
    },
    disclaimer: {
        fontSize: 11,
        color: '#334155',
        textAlign: 'center',
        marginTop: 20,
        lineHeight: 17,
        paddingHorizontal: 12,
        maxWidth: 380,
    },
});
