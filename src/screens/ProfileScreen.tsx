import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
  Platform,
  StatusBar,
  Alert,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Colors, Typography, BorderRadius, Spacing } from '../theme';
import { Button, Avatar, Badge } from '../components/ui';
import { useAuthStore } from '../store/authStore';
import { mockVideos } from '../services/api';

export default function ProfileScreen() {
  const router = useRouter();
  const { user, isAuthenticated, logout, capabilities } = useAuthStore();
  const [activeTab, setActiveTab] = useState<'videos' | 'about' | 'settings'>('videos');

  const myVideos = mockVideos.slice(0, 4);

  const handleLogout = () => {
    Alert.alert('Sign Out', 'Are you sure you want to sign out?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Sign Out',
        style: 'destructive',
        onPress: async () => {
          await logout();
          router.replace('/auth/login');
        },
      },
    ]);
  };

  if (!isAuthenticated) {
    return (
      <View style={styles.container}>
        <View style={styles.header}>
          <Text style={styles.headerTitle}>Profile</Text>
        </View>
        <View style={styles.centeredContent}>
          <Text style={styles.guestIcon}>👤</Text>
          <Text style={styles.guestTitle}>You're not signed in</Text>
          <Text style={styles.guestSub}>Sign in to access your profile, upload videos, and more</Text>
          <Button
            title="Sign In"
            onPress={() => router.push('/auth/login')}
            style={{ marginTop: 24, minWidth: 180 }}
          />
          <Button
            title="Create Account"
            onPress={() => router.push('/auth/register')}
            variant="secondary"
            style={{ marginTop: 12, minWidth: 180 }}
          />
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Header background */}
        <View style={styles.coverBg}>
          <View style={styles.coverGradient} />
        </View>

        {/* Profile info */}
        <View style={styles.profileSection}>
          <View style={styles.avatarRow}>
            <Avatar
              uri={user?.avatarUrl}
              name={user?.displayName || user?.username || user?.email}
              size={80}
              style={styles.avatar}
            />
            <TouchableOpacity style={styles.editProfileBtn} onPress={() => router.push('/profile/edit')}>
              <Text style={styles.editProfileText}>Edit Profile</Text>
            </TouchableOpacity>
          </View>

          <Text style={styles.displayName}>{user?.displayName || user?.username || 'Glassnik User'}</Text>
          <Text style={styles.username}>@{user?.username || user?.email?.split('@')[0]}</Text>
          <Text style={styles.email}>{user?.email}</Text>

          {/* Stats */}
          <View style={styles.statsRow}>
            <View style={styles.stat}>
              <Text style={styles.statValue}>{myVideos.length}</Text>
              <Text style={styles.statLabel}>Videos</Text>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.stat}>
              <Text style={styles.statValue}>0</Text>
              <Text style={styles.statLabel}>Followers</Text>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.stat}>
              <Text style={styles.statValue}>0</Text>
              <Text style={styles.statLabel}>Following</Text>
            </View>
          </View>
        </View>

        {/* Capabilities / Badges */}
        {capabilities.length > 0 && (
          <View style={styles.capabilitiesSection}>
            <Text style={styles.sectionTitle}>🏅 Capabilities</Text>
            <View style={styles.badgesRow}>
              {capabilities.map((cap, idx) => (
                <Badge key={idx} label={cap} variant="primary" style={{ marginRight: 8, marginBottom: 8 }} />
              ))}
            </View>
          </View>
        )}

        {/* Tab nav */}
        <View style={styles.tabNav}>
          {(['videos', 'about', 'settings'] as const).map((tab) => (
            <TouchableOpacity
              key={tab}
              style={[styles.tabNavItem, activeTab === tab && styles.tabNavItemActive]}
              onPress={() => setActiveTab(tab)}
            >
              <Text style={[styles.tabNavText, activeTab === tab && styles.tabNavTextActive]}>
                {tab.charAt(0).toUpperCase() + tab.slice(1)}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Videos Tab */}
        {activeTab === 'videos' && (
          <View style={styles.videosGrid}>
            {myVideos.length === 0 ? (
              <View style={styles.emptyVideos}>
                <Text style={styles.emptyIcon}>🎬</Text>
                <Text style={styles.emptyTitle}>No videos yet</Text>
                <Text style={styles.emptySub}>Start uploading your Eye-POV experiences</Text>
                <Button
                  title="Upload Video"
                  onPress={() => router.push('/(tabs)/upload')}
                  size="sm"
                  style={{ marginTop: 16 }}
                />
              </View>
            ) : (
              <View style={styles.grid}>
                {myVideos.map((video, idx) => (
                  <TouchableOpacity key={video.id} style={styles.gridItem} activeOpacity={0.8}>
                    <Image
                      source={{ uri: video.thumbnail || `https://picsum.photos/seed/${video.id}/300/400` }}
                      style={styles.gridImage}
                    />
                    <View style={styles.gridOverlay} />
                    <Text style={styles.gridTitle} numberOfLines={1}>{video.place}</Text>
                  </TouchableOpacity>
                ))}
              </View>
            )}
          </View>
        )}

        {/* About Tab */}
        {activeTab === 'about' && (
          <View style={styles.aboutSection}>
            <View style={styles.aboutCard}>
              <Text style={styles.aboutLabel}>Email</Text>
              <Text style={styles.aboutValue}>{user?.email}</Text>
            </View>
            <View style={styles.aboutCard}>
              <Text style={styles.aboutLabel}>Username</Text>
              <Text style={styles.aboutValue}>@{user?.username || '—'}</Text>
            </View>
            <View style={styles.aboutCard}>
              <Text style={styles.aboutLabel}>Display Name</Text>
              <Text style={styles.aboutValue}>{user?.displayName || '—'}</Text>
            </View>
            <View style={styles.aboutCard}>
              <Text style={styles.aboutLabel}>Account Status</Text>
              <Badge label={user?.status || 'ACTIVE'} variant="success" size="sm" />
            </View>
            <View style={styles.aboutCard}>
              <Text style={styles.aboutLabel}>Member Role</Text>
              <Text style={styles.aboutValue}>Mobile Viewer</Text>
            </View>

            {/* Apply for creator */}
            <TouchableOpacity style={styles.upgradeCard} activeOpacity={0.85}>
              <Text style={styles.upgradeIcon}>🚀</Text>
              <View style={styles.upgradeInfo}>
                <Text style={styles.upgradeTitle}>Become a Creator</Text>
                <Text style={styles.upgradeSub}>Apply for Mobile Creator capability to upload videos</Text>
              </View>
              <Text style={styles.upgradeArrow}>›</Text>
            </TouchableOpacity>
          </View>
        )}

        {/* Settings Tab */}
        {activeTab === 'settings' && (
          <View style={styles.settingsSection}>
            {/* Spotify Integration */}
            <View style={styles.settingsGroup}>
              <Text style={styles.settingsGroupTitle}>🎵 Spotify Integration</Text>
              <View style={styles.settingRow}>
                <View style={styles.settingInfo}>
                  <Text style={styles.settingIcon}>🎧</Text>
                  <View>
                    <Text style={styles.settingTitle}>Connect Spotify</Text>
                    <Text style={styles.settingSub}>Play music while watching Eye-POV videos</Text>
                  </View>
                </View>
                <TouchableOpacity style={styles.connectBtn}>
                  <Text style={styles.connectBtnText}>Connect</Text>
                </TouchableOpacity>
              </View>
            </View>

            {/* Preferences */}
            <View style={styles.settingsGroup}>
              <Text style={styles.settingsGroupTitle}>⚙️ Preferences</Text>
              {[
                { icon: '📍', title: 'Location Services', sub: 'For nearby content', value: 'Enabled' },
                { icon: '🔔', title: 'Notifications', sub: 'New videos from creators you follow', value: 'On' },
                { icon: '🌐', title: 'Default Region', sub: 'Content region preference', value: 'Global' },
                { icon: '🎬', title: 'Auto-play', sub: 'Auto advance to next video', value: 'On' },
              ].map((item, idx) => (
                <View key={idx} style={styles.settingRow}>
                  <View style={styles.settingInfo}>
                    <Text style={styles.settingIcon}>{item.icon}</Text>
                    <View>
                      <Text style={styles.settingTitle}>{item.title}</Text>
                      <Text style={styles.settingSub}>{item.sub}</Text>
                    </View>
                  </View>
                  <Text style={styles.settingValue}>{item.value}</Text>
                </View>
              ))}
            </View>

            {/* Account actions */}
            <View style={styles.settingsGroup}>
              <Text style={styles.settingsGroupTitle}>Account</Text>
              <TouchableOpacity style={styles.actionRow} onPress={() => router.push('/profile/edit')}>
                <Text style={styles.actionText}>Edit Profile</Text>
                <Text style={styles.actionArrow}>›</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.actionRow} onPress={() => {}}>
                <Text style={styles.actionText}>Privacy Policy</Text>
                <Text style={styles.actionArrow}>›</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.actionRow} onPress={() => {}}>
                <Text style={styles.actionText}>Terms of Service</Text>
                <Text style={styles.actionArrow}>›</Text>
              </TouchableOpacity>
              <TouchableOpacity style={[styles.actionRow, styles.logoutRow]} onPress={handleLogout}>
                <Text style={styles.logoutText}>Sign Out</Text>
              </TouchableOpacity>
            </View>

            <Text style={styles.versionText}>Glassnik v1.0.0</Text>
          </View>
        )}

        <View style={{ height: 100 }} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  header: {
    paddingTop: Platform.OS === 'ios' ? 54 : (StatusBar.currentHeight || 0) + 8,
    paddingHorizontal: Spacing.lg,
    paddingBottom: 16,
    backgroundColor: Colors.background,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  headerTitle: { fontSize: Typography.display, fontWeight: Typography.heavy, color: Colors.textPrimary, letterSpacing: -0.5 },
  centeredContent: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: Spacing.xxxl },
  guestIcon: { fontSize: 64, marginBottom: 16 },
  guestTitle: { fontSize: Typography.heading, fontWeight: Typography.bold, color: Colors.textPrimary, marginBottom: 8 },
  guestSub: { fontSize: Typography.body, color: Colors.textSecondary, textAlign: 'center', lineHeight: 22 },

  // Cover
  coverBg: {
    height: 120,
    backgroundColor: '#0D1B2A',
  },
  coverGradient: {
    flex: 1,
    backgroundColor: 'rgba(0, 212, 204, 0.08)',
  },

  // Profile
  profileSection: { paddingHorizontal: Spacing.lg, paddingBottom: 24, marginTop: -40 },
  avatarRow: { flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-between', marginBottom: 14 },
  avatar: { borderWidth: 3, borderColor: Colors.background },
  editProfileBtn: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: BorderRadius.full,
    borderWidth: 1.5,
    borderColor: Colors.border,
  },
  editProfileText: { fontSize: Typography.small, fontWeight: Typography.semibold, color: Colors.textPrimary },
  displayName: { fontSize: Typography.titleLg, fontWeight: Typography.heavy, color: Colors.textPrimary, marginBottom: 2 },
  username: { fontSize: Typography.body, color: Colors.textSecondary, marginBottom: 2 },
  email: { fontSize: Typography.caption, color: Colors.textTertiary, marginBottom: 20 },

  statsRow: { flexDirection: 'row', alignItems: 'center' },
  stat: { flex: 1, alignItems: 'center' },
  statValue: { fontSize: Typography.titleLg, fontWeight: Typography.heavy, color: Colors.textPrimary },
  statLabel: { fontSize: Typography.caption, color: Colors.textSecondary, marginTop: 2 },
  statDivider: { width: 1, height: 32, backgroundColor: Colors.border },

  // Capabilities
  capabilitiesSection: { paddingHorizontal: Spacing.lg, paddingBottom: 16 },
  sectionTitle: { fontSize: Typography.subtitle, fontWeight: Typography.bold, color: Colors.textPrimary, marginBottom: 12 },
  badgesRow: { flexDirection: 'row', flexWrap: 'wrap' },

  // Tab Nav
  tabNav: {
    flexDirection: 'row',
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: Colors.border,
    marginBottom: 4,
  },
  tabNavItem: { flex: 1, paddingVertical: 14, alignItems: 'center', borderBottomWidth: 2, borderBottomColor: 'transparent' },
  tabNavItemActive: { borderBottomColor: Colors.primary },
  tabNavText: { fontSize: Typography.body, fontWeight: Typography.medium, color: Colors.textTertiary },
  tabNavTextActive: { color: Colors.primary, fontWeight: Typography.semibold },

  // Videos Grid
  videosGrid: { padding: Spacing.lg },
  emptyVideos: { alignItems: 'center', paddingVertical: 40 },
  emptyIcon: { fontSize: 48, marginBottom: 12 },
  emptyTitle: { fontSize: Typography.title, fontWeight: Typography.bold, color: Colors.textPrimary, marginBottom: 6 },
  emptySub: { fontSize: Typography.body, color: Colors.textSecondary, textAlign: 'center' },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 3 },
  gridItem: { width: '48.5%', aspectRatio: 0.75, borderRadius: BorderRadius.sm, overflow: 'hidden', position: 'relative' },
  gridImage: { width: '100%', height: '100%' },
  gridOverlay: { ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(0,0,0,0.2)' },
  gridTitle: { position: 'absolute', bottom: 6, left: 6, right: 6, fontSize: 10, color: Colors.textPrimary, fontWeight: Typography.semibold },

  // About
  aboutSection: { padding: Spacing.lg },
  aboutCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  aboutLabel: { fontSize: Typography.body, color: Colors.textSecondary },
  aboutValue: { fontSize: Typography.body, fontWeight: Typography.medium, color: Colors.textPrimary },
  upgradeCard: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 20,
    padding: Spacing.lg,
    backgroundColor: Colors.primaryMuted,
    borderRadius: BorderRadius.lg,
    borderWidth: 1,
    borderColor: Colors.primary,
    gap: 12,
  },
  upgradeIcon: { fontSize: 28 },
  upgradeInfo: { flex: 1 },
  upgradeTitle: { fontSize: Typography.subtitle, fontWeight: Typography.bold, color: Colors.textPrimary },
  upgradeSub: { fontSize: Typography.small, color: Colors.textSecondary, marginTop: 2 },
  upgradeArrow: { fontSize: 22, color: Colors.primary },

  // Settings
  settingsSection: { padding: Spacing.lg },
  settingsGroup: {
    marginBottom: 24,
    backgroundColor: Colors.surfaceElevated,
    borderRadius: BorderRadius.lg,
    borderWidth: 1,
    borderColor: Colors.border,
    overflow: 'hidden',
  },
  settingsGroupTitle: {
    fontSize: Typography.caption,
    fontWeight: Typography.semibold,
    color: Colors.textTertiary,
    letterSpacing: 0.8,
    textTransform: 'uppercase',
    padding: 14,
    paddingBottom: 8,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  settingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 14,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  settingInfo: { flexDirection: 'row', alignItems: 'center', flex: 1, gap: 12 },
  settingIcon: { fontSize: 20, width: 28 },
  settingTitle: { fontSize: Typography.body, fontWeight: Typography.medium, color: Colors.textPrimary },
  settingSub: { fontSize: Typography.caption, color: Colors.textSecondary, marginTop: 1 },
  settingValue: { fontSize: Typography.small, color: Colors.primary, fontWeight: Typography.medium },
  connectBtn: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: BorderRadius.full,
    backgroundColor: Colors.primaryMuted,
    borderWidth: 1,
    borderColor: Colors.primary,
  },
  connectBtnText: { fontSize: Typography.small, color: Colors.primary, fontWeight: Typography.semibold },
  actionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  actionText: { fontSize: Typography.body, color: Colors.textPrimary },
  actionArrow: { fontSize: 18, color: Colors.textTertiary },
  logoutRow: { borderBottomWidth: 0 },
  logoutText: { fontSize: Typography.body, color: Colors.error, fontWeight: Typography.semibold },
  versionText: { textAlign: 'center', fontSize: Typography.caption, color: Colors.textTertiary, marginTop: 24 },
});
