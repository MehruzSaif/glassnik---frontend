import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  Alert,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Colors, Typography, BorderRadius, Spacing } from '../../src/theme';
import { Button, Input, Avatar } from '../../src/components/ui';
import { useAuthStore } from '../../src/store/authStore';
import { userApi } from '../../src/services/api';

export default function EditProfileScreen() {
  const router = useRouter();
  const { user, updateUser } = useAuthStore();
  const [displayName, setDisplayName] = useState(user?.displayName || '');
  const [avatarUrl, setAvatarUrl] = useState(user?.avatarUrl || '');
  const [isLoading, setIsLoading] = useState(false);

  const handleSave = async () => {
    setIsLoading(true);
    try {
      await userApi.updateMe({ displayName: displayName.trim() || undefined, avatarUrl: avatarUrl.trim() || undefined });
      updateUser({ displayName: displayName.trim(), avatarUrl: avatarUrl.trim() });
      Alert.alert('Success', 'Profile updated successfully!');
      router.back();
    } catch {
      Alert.alert('Error', 'Failed to update profile. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView style={styles.container} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <Text style={styles.cancelText}>Cancel</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Edit Profile</Text>
        <TouchableOpacity onPress={handleSave} disabled={isLoading}>
          <Text style={[styles.saveText, isLoading && styles.saveDisabled]}>
            {isLoading ? 'Saving...' : 'Save'}
          </Text>
        </TouchableOpacity>
      </View>

      <ScrollView style={styles.content} keyboardShouldPersistTaps="handled">
        {/* Avatar */}
        <View style={styles.avatarSection}>
          <Avatar uri={user?.avatarUrl} name={user?.displayName || user?.email} size={80} />
          <TouchableOpacity style={styles.changeAvatarBtn}>
            <Text style={styles.changeAvatarText}>Change Photo</Text>
          </TouchableOpacity>
        </View>

        {/* Form */}
        <View style={styles.form}>
          <Input label="Display Name" value={displayName} onChangeText={setDisplayName} placeholder="Your public name" autoCapitalize="words" />
          <Input label="Avatar URL" value={avatarUrl} onChangeText={setAvatarUrl} placeholder="https://..." autoCapitalize="none" keyboardType="url" />

          {/* Read-only fields */}
          <Input label="Email (cannot be changed)" value={user?.email || ''} onChangeText={() => {}} editable={false} />
          <Input label="Username (cannot be changed)" value={user?.username || ''} onChangeText={() => {}} editable={false} />
        </View>

        <View style={{ height: 80 }} />
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: Platform.OS === 'ios' ? 54 : (StatusBar.currentHeight || 8) + 8,
    paddingHorizontal: Spacing.lg,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  cancelText: { fontSize: Typography.body, color: Colors.textSecondary },
  headerTitle: { fontSize: Typography.subtitle, fontWeight: Typography.bold, color: Colors.textPrimary },
  saveText: { fontSize: Typography.body, color: Colors.primary, fontWeight: Typography.semibold },
  saveDisabled: { opacity: 0.5 },
  content: { flex: 1 },
  avatarSection: { alignItems: 'center', paddingVertical: 32, borderBottomWidth: 1, borderBottomColor: Colors.border },
  changeAvatarBtn: { marginTop: 12 },
  changeAvatarText: { fontSize: Typography.body, color: Colors.primary, fontWeight: Typography.medium },
  form: { padding: Spacing.lg },
});

// Polyfill for StatusBar.currentHeight outside component
const { StatusBar: RNStatusBar } = require('react-native');
