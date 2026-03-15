import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Image,
  RefreshControl,
  Platform,
  StatusBar,
  Alert,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Colors, Typography, BorderRadius, Spacing } from '../../src/theme';
import { Button, Badge, EmptyState } from '../../src/components/ui';
import { videoApi, mockVideos } from '../../src/services/api';
import { useAuthStore } from '../../src/store/authStore';

interface VideoItem {
  id: number;
  title: string;
  description?: string;
  status?: string;
  place?: string;
  location?: string;
  category?: string;
  views?: number;
  thumbnail?: string;
  createdAt?: string;
}

export default function VideosScreen() {
  const router = useRouter();
  const { isAuthenticated, user } = useAuthStore();
  const [videos, setVideos] = useState<VideoItem[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  const loadVideos = async () => {
    setIsLoading(true);
    try {
      const data = await videoApi.getMyVideos();
      setVideos(data || []);
    } catch {
      // Fallback to mock for demo
      setVideos(mockVideos.slice(0, 4) as VideoItem[]);
    } finally {
      setIsLoading(false);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadVideos();
    setRefreshing(false);
  };

  useEffect(() => {
    if (isAuthenticated) loadVideos();
  }, [isAuthenticated]);

  const handleDelete = (id: number, title: string) => {
    Alert.alert(
      'Delete Video',
      `Are you sure you want to delete "${title}"? This action cannot be undone.`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              await videoApi.deleteVideo(id);
              setVideos((prev) => prev.filter((v) => v.id !== id));
            } catch {
              Alert.alert('Error', 'Could not delete video. Please try again.');
            }
          },
        },
      ]
    );
  };

  const getStatusBadge = (status?: string) => {
    switch (status) {
      case 'READY': return { label: 'Live', variant: 'success' as const };
      case 'PENDING_UPLOAD': return { label: 'Pending', variant: 'warning' as const };
      case 'PROCESSING': return { label: 'Processing', variant: 'neutral' as const };
      default: return { label: status || 'Unknown', variant: 'neutral' as const };
    }
  };

  if (!isAuthenticated) {
    return (
      <View style={styles.container}>
        <View style={styles.header}>
          <Text style={styles.headerTitle}>My Videos</Text>
        </View>
        <EmptyState
          icon="🔒"
          title="Sign in required"
          subtitle="Create an account to upload and manage your Eye-POV videos"
          action={{ label: 'Sign In', onPress: () => router.push('/auth/login') }}
        />
      </View>
    );
  }

  const renderVideo = ({ item }: { item: VideoItem }) => {
    const { label, variant } = getStatusBadge(item.status);
    return (
      <View style={styles.videoCard}>
        <Image
          source={{ uri: item.thumbnail || `https://picsum.photos/seed/${item.id}/200/200` }}
          style={styles.thumbnail}
        />
        <View style={styles.videoInfo}>
          <Text style={styles.videoTitle} numberOfLines={2}>{item.title}</Text>
          {item.place && (
            <Text style={styles.videoMeta} numberOfLines={1}>
              📍 {item.place}{item.location ? `, ${item.location}` : ''}
            </Text>
          )}
          {item.category && (
            <Text style={styles.videoCategory}>{item.category}</Text>
          )}
          <View style={styles.videoFooter}>
            <Badge label={label} variant={variant} size="sm" />
            {item.views !== undefined && (
              <Text style={styles.videoViews}>👁 {item.views?.toLocaleString()}</Text>
            )}
          </View>
        </View>
        <View style={styles.videoActions}>
          <TouchableOpacity
            style={styles.actionBtn}
            onPress={() => Alert.alert('Edit', 'Edit functionality coming soon')}
          >
            <Text style={styles.actionBtnText}>✏️</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.actionBtn, styles.deleteBtn]}
            onPress={() => handleDelete(item.id, item.title)}
          >
            <Text style={styles.actionBtnText}>🗑️</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View>
          <Text style={styles.headerTitle}>My Videos</Text>
          <Text style={styles.headerSub}>
            {videos.length} video{videos.length !== 1 ? 's' : ''} uploaded
          </Text>
        </View>
        <TouchableOpacity
          style={styles.uploadBtn}
          onPress={() => router.push('/(tabs)/upload')}
        >
          <Text style={styles.uploadBtnText}>+ Upload</Text>
        </TouchableOpacity>
      </View>

      {/* Stats bar */}
      {videos.length > 0 && (
        <View style={styles.statsBar}>
          <View style={styles.statItem}>
            <Text style={styles.statNum}>{videos.filter((v) => v.status === 'READY').length}</Text>
            <Text style={styles.statLbl}>Published</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.statItem}>
            <Text style={styles.statNum}>
              {videos.reduce((acc, v) => acc + (v.views || 0), 0).toLocaleString()}
            </Text>
            <Text style={styles.statLbl}>Total Views</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.statItem}>
            <Text style={styles.statNum}>{videos.filter((v) => v.status === 'PENDING_UPLOAD').length}</Text>
            <Text style={styles.statLbl}>Pending</Text>
          </View>
        </View>
      )}

      <FlatList
        data={videos}
        keyExtractor={(item) => String(item.id)}
        renderItem={renderVideo}
        contentContainerStyle={styles.listContent}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor={Colors.primary}
            colors={[Colors.primary]}
          />
        }
        ListEmptyComponent={
          !isLoading ? (
            <View style={styles.emptyContainer}>
              <Text style={styles.emptyEmoji}>🎬</Text>
              <Text style={styles.emptyTitle}>No videos yet</Text>
              <Text style={styles.emptySub}>
                Start uploading your first Eye-POV experience to share with the world
              </Text>
              <Button
                title="Upload First Video"
                onPress={() => router.push('/(tabs)/upload')}
                style={{ marginTop: 20, minWidth: 200 }}
              />
            </View>
          ) : null
        }
        ListFooterComponent={<View style={{ height: 100 }} />}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: Platform.OS === 'ios' ? 54 : (StatusBar.currentHeight || 0) + 8,
    paddingHorizontal: Spacing.lg,
    paddingBottom: 16,
    backgroundColor: Colors.background,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  headerTitle: { fontSize: Typography.display, fontWeight: Typography.heavy, color: Colors.textPrimary, letterSpacing: -0.5 },
  headerSub: { fontSize: Typography.small, color: Colors.textSecondary, marginTop: 2 },
  uploadBtn: {
    backgroundColor: Colors.primary,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: BorderRadius.full,
  },
  uploadBtnText: { fontSize: Typography.small, fontWeight: Typography.bold, color: '#000' },

  statsBar: {
    flexDirection: 'row',
    backgroundColor: Colors.surfaceElevated,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
    paddingVertical: 16,
  },
  statItem: { flex: 1, alignItems: 'center' },
  statNum: { fontSize: Typography.titleLg, fontWeight: Typography.heavy, color: Colors.textPrimary },
  statLbl: { fontSize: Typography.caption, color: Colors.textSecondary, marginTop: 2 },
  statDivider: { width: 1, backgroundColor: Colors.border },

  listContent: { padding: Spacing.lg },
  videoCard: {
    flexDirection: 'row',
    backgroundColor: Colors.surfaceElevated,
    borderRadius: BorderRadius.lg,
    borderWidth: 1,
    borderColor: Colors.border,
    marginBottom: Spacing.md,
    overflow: 'hidden',
  },
  thumbnail: { width: 96, height: 96 },
  videoInfo: { flex: 1, padding: 12 },
  videoTitle: { fontSize: Typography.body, fontWeight: Typography.semibold, color: Colors.textPrimary, marginBottom: 4 },
  videoMeta: { fontSize: Typography.caption, color: Colors.textSecondary, marginBottom: 2 },
  videoCategory: { fontSize: Typography.caption, color: Colors.primary, marginBottom: 6 },
  videoFooter: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  videoViews: { fontSize: Typography.caption, color: Colors.textTertiary },
  videoActions: { paddingVertical: 12, paddingRight: 12, justifyContent: 'space-between', gap: 8 },
  actionBtn: {
    width: 36,
    height: 36,
    borderRadius: 8,
    backgroundColor: Colors.card,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: Colors.border,
  },
  deleteBtn: { backgroundColor: 'rgba(248, 113, 113, 0.1)', borderColor: 'rgba(248, 113, 113, 0.3)' },
  actionBtnText: { fontSize: 16 },

  emptyContainer: { alignItems: 'center', paddingTop: 60, paddingHorizontal: Spacing.xxxl },
  emptyEmoji: { fontSize: 56, marginBottom: 16 },
  emptyTitle: { fontSize: Typography.titleLg, fontWeight: Typography.bold, color: Colors.textPrimary, marginBottom: 8 },
  emptySub: { fontSize: Typography.body, color: Colors.textSecondary, textAlign: 'center', lineHeight: 22 },
});
