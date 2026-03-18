import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Colors, Typography, BorderRadius, Spacing } from '../../src/theme';
import { Button, Input } from '../../src/components/ui';
import { useAuthStore } from '../../src/store/authStore';

export default function RegisterScreen() {
  const router = useRouter();
  const { register, isLoading, error, clearError } = useAuthStore();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [username, setUsername] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});

  const validate = (): boolean => {
    const e: Record<string, string> = {};
    if (!email.trim()) e.email = 'Email is required';
    else if (!/\S+@\S+\.\S+/.test(email)) e.email = 'Invalid email';
    if (!password) e.password = 'Password is required';
    else if (password.length < 6) e.password = 'Minimum 6 characters';
    if (password !== confirmPassword) e.confirmPassword = 'Passwords do not match';
    if (username && username.length < 3) e.username = 'Username must be 3+ characters';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleRegister = async () => {
    clearError();
    if (!validate()) return;
    try {
      await register({
        email: email.trim().toLowerCase(),
        password,
        username: username.trim() || undefined,
        displayName: displayName.trim() || undefined,
      });
      router.replace('/(tabs)');
    } catch {
      // handled by store
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        {/* Back */}
        <TouchableOpacity style={styles.backBtn} onPress={() => router.back()}>
          <Text style={styles.backText}>← Back</Text>
        </TouchableOpacity>

        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.title}>Create Account</Text>
          <Text style={styles.subtitle}>Join Glassnik and start sharing your Eye-POV experiences</Text>
        </View>

        {/* Form */}
        <View style={styles.form}>
          {error && (
            <View style={styles.errorBanner}>
              <Text style={styles.errorText}>⚠️  {error}</Text>
            </View>
          )}

          <Input label="Email *" value={email} onChangeText={(t) => { setEmail(t); clearError(); }}
            placeholder="you@example.com" keyboardType="email-address" error={errors.email} />

          <Input label="Password *" value={password} onChangeText={setPassword}
            placeholder="Min. 6 characters" secureTextEntry error={errors.password} />

          <Input label="Confirm Password *" value={confirmPassword} onChangeText={setConfirmPassword}
            placeholder="Repeat your password" secureTextEntry error={errors.confirmPassword} />

          <Input label="Username" value={username} onChangeText={setUsername}
            placeholder="e.g. wanderlens_th" autoCapitalize="none" error={errors.username} />

          <Input label="Display Name" value={displayName} onChangeText={setDisplayName}
            placeholder="e.g. Wander Lens" autoCapitalize="words" />

          {/* Role info */}
          <View style={styles.roleInfo}>
            <Text style={styles.roleInfoTitle}>🎯 Getting started</Text>
            <Text style={styles.roleInfoText}>
              New accounts start as{' '}
              <Text style={styles.roleHighlight}>Mobile Viewer</Text>
              {' '}with full access to browse and watch all Eye-POV content.
              {'\n\n'}
              Apply to become a{' '}
              <Text style={styles.roleHighlight}>Mobile Creator</Text>
              {' '}to upload your own experiences after sign-up.
            </Text>
          </View>

          <Button
            title="Create Account"
            onPress={handleRegister}
            loading={isLoading}
            fullWidth
            size="lg"
            style={{ marginTop: 8 }}
          />
        </View>

        {/* Footer */}
        <View style={styles.footer}>
          <Text style={styles.footerText}>Already have an account? </Text>
          <TouchableOpacity onPress={() => router.push('/auth/login')}>
            <Text style={styles.footerLink}>Sign in</Text>
          </TouchableOpacity>
        </View>

        <Text style={styles.terms}>
          By creating an account you agree to our{' '}
          <Text style={styles.termsLink}>Terms of Service</Text>
          {' '}and{' '}
          <Text style={styles.termsLink}>Privacy Policy</Text>
        </Text>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  scrollContent: { flexGrow: 1, paddingHorizontal: Spacing.lg, paddingTop: 60, paddingBottom: 40 },
  backBtn: { marginBottom: 24 },
  backText: { fontSize: Typography.body, color: Colors.primary },
  header: { marginBottom: 28 },
  title: { fontSize: Typography.display, fontWeight: Typography.heavy, color: Colors.textPrimary, letterSpacing: -0.5 },
  subtitle: { fontSize: Typography.body, color: Colors.textSecondary, marginTop: 6, lineHeight: 22 },
  form: { },
  errorBanner: {
    backgroundColor: 'rgba(248, 113, 113, 0.12)',
    borderRadius: BorderRadius.md,
    borderWidth: 1,
    borderColor: Colors.error,
    padding: 12,
    marginBottom: 16,
  },
  errorText: { fontSize: Typography.small, color: Colors.error },
  roleInfo: {
    backgroundColor: Colors.surfaceElevated,
    borderRadius: BorderRadius.lg,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: Spacing.lg,
    marginBottom: Spacing.lg,
  },
  roleInfoTitle: { fontSize: Typography.subtitle, fontWeight: Typography.bold, color: Colors.textPrimary, marginBottom: 8 },
  roleInfoText: { fontSize: Typography.body, color: Colors.textSecondary, lineHeight: 22 },
  roleHighlight: { color: Colors.primary, fontWeight: Typography.semibold },
  footer: { flexDirection: 'row', justifyContent: 'center', marginTop: 28, marginBottom: 12 },
  footerText: { fontSize: Typography.body, color: Colors.textSecondary },
  footerLink: { fontSize: Typography.body, color: Colors.primary, fontWeight: Typography.semibold },
  terms: { fontSize: Typography.caption, color: Colors.textTertiary, textAlign: 'center', lineHeight: 18 },
  termsLink: { color: Colors.primary },
});
