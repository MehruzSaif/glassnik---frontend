import React from 'react';
import {
  View,
  Text,
  Image,
  TouchableOpacity,
  StyleSheet,
  Dimensions,
} from 'react-native';
import { Colors, Typography, BorderRadius, Spacing } from '../theme';
import { Video } from '../store/videoStore';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const CARD_WIDTH = (SCREEN_WIDTH - 3 * 2) / 2; // 2-column grid

// ─── Grid Thumbnail Card (Explore) ───────────────────────────────────────────
interface VideoGridCardProps {
  video: Video;
  onPress: () => void;
  index?: number;
}

export const VideoGridCard: React.FC<VideoGridCardProps> = ({ video, onPress, index = 0 }) => {
  const isLarge = index % 5 === 0; // Every 5th card is larger

  return (
    <TouchableOpacity
      style={[styles.gridCard, isLarge && styles.gridCardLarge]}
      onPress={onPress}
      activeOpacity={0.85}
    >
      <Image
        source={{
          uri: video.thumbnail || `https://picsum.photos/seed/${video.id}/400/600`,
        }}
        style={[styles.gridImage, isLarge && styles.gridImageLarge]}
        resizeMode="cover"
      />

      {/* Overlay */}
      <View style={styles.gridOverlay} />

      {/* Category Badge */}
      {video.category && (
        <View style={styles.gridCategoryBadge}>
          <Text style={styles.gridCategoryText}>{getCategoryIcon(video.category)}</Text>
        </View>
      )}

      {/* Bottom Info */}
      <View style={styles.gridBottom}>
        <Text style={styles.gridPlace} numberOfLines={1}>
          {video.place || video.title}
        </Text>
        <Text style={styles.gridLocation} numberOfLines={1}>
          {video.location}
        </Text>
      </View>

      {/* Views indicator */}
      {video.views && (
        <View style={styles.gridViews}>
          <Text style={styles.gridViewsText}>● {formatViews(video.views)}</Text>
        </View>
      )}
    </TouchableOpacity>
  );
};

// ─── List Card (Nearby) ───────────────────────────────────────────────────────
interface VideoListCardProps {
  video: Video;
  onPress: () => void;
}

export const VideoListCard: React.FC<VideoListCardProps> = ({ video, onPress }) => (
  <TouchableOpacity style={styles.listCard} onPress={onPress} activeOpacity={0.85}>
    <Image
      source={{ uri: video.thumbnail || `https://picsum.photos/seed/${video.id}/400/300` }}
      style={styles.listImage}
      resizeMode="cover"
    />

    {/* Overlay */}
    <View style={styles.listOverlay} />

    {/* Views */}
    <View style={styles.listViews}>
      <Text style={styles.listViewsText}>● {formatViews(video.views || 0)}</Text>
    </View>

    {/* Bottom Info */}
    <View style={styles.listBottom}>
      <View style={styles.listCategoryRow}>
        <Text style={styles.listCategory}>{video.category}</Text>
        <Text style={styles.listDot}> · </Text>
        <Text style={styles.listTitle}>{video.place || video.title}</Text>
      </View>
      <Text style={styles.listLocation}>{video.location}</Text>

      {/* Videographer */}
      {video.videographer && (
        <View style={styles.listVideographerRow}>
          <Image
            source={{ uri: video.videographer.avatarUrl || 'https://picsum.photos/seed/av/50/50' }}
            style={styles.listAvatar}
          />
          <Text style={styles.listVideographerName}>{video.videographer.displayName}</Text>
        </View>
      )}
    </View>
  </TouchableOpacity>
);

// ─── Trending Card ────────────────────────────────────────────────────────────
interface VideoTrendingCardProps {
  video: Video;
  onPress: () => void;
  rank?: number;
}

export const VideoTrendingCard: React.FC<VideoTrendingCardProps> = ({ video, onPress, rank }) => (
  <TouchableOpacity style={styles.trendingCard} onPress={onPress} activeOpacity={0.85}>
    <Image
      source={{ uri: video.thumbnail || `https://picsum.photos/seed/${video.id}/400/600` }}
      style={styles.trendingImage}
      resizeMode="cover"
    />

    <View style={styles.trendingOverlay} />

    {/* Rank */}
    {rank && (
      <View style={styles.trendingRank}>
        <Text style={styles.trendingRankText}># {rank}</Text>
      </View>
    )}

    {/* Views */}
    <View style={styles.trendingViews}>
      <Text style={styles.trendingViewsText}>🔥 {formatViews(video.views || 0)}</Text>
    </View>

    <View style={styles.trendingBottom}>
      <Text style={styles.trendingTitle} numberOfLines={2}>{video.place || video.title}</Text>
      <Text style={styles.trendingLocation}>{video.location}</Text>
    </View>
  </TouchableOpacity>
);

// ─── Helpers ──────────────────────────────────────────────────────────────────
export const formatViews = (views: number): string => {
  if (views >= 1000) return `${(views / 1000).toFixed(1)}K`;
  return String(views);
};

export const getCategoryIcon = (category: string): string => {
  const map: Record<string, string> = {
    'Street Scenes': '🏙️',
    'Food & Markets': '🍜',
    'Nature & Adventure': '🏔️',
    'Historic Sites': '🏛️',
    'Beaches & Islands': '🏖️',
    'Temples': '🛕',
    'Camping': '⛺',
    'Events': '🎪',
  };
  return map[category] || '📍';
};

// ─── Styles ───────────────────────────────────────────────────────────────────
const styles = StyleSheet.create({
  // Grid Card
  gridCard: {
    width: CARD_WIDTH,
    height: CARD_WIDTH * 1.4,
    borderRadius: BorderRadius.sm,
    overflow: 'hidden',
    margin: 1,
  },
  gridCardLarge: {
    width: SCREEN_WIDTH - 2,
    height: (SCREEN_WIDTH - 2) * 0.55,
  },
  gridImage: {
    width: '100%',
    height: '100%',
  },
  gridImageLarge: {
    width: '100%',
    height: '100%',
  },
  gridOverlay: {
    ...StyleSheet.absoluteFillObject,
    background: 'transparent',
    backgroundImage: 'linear-gradient(to bottom, transparent 50%, rgba(0,0,0,0.8) 100%)',
    backgroundColor: 'transparent',
  },
  gridCategoryBadge: {
    position: 'absolute',
    top: 8,
    right: 8,
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: 'rgba(0,0,0,0.6)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  gridCategoryText: { fontSize: 14 },
  gridBottom: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    padding: Spacing.sm,
    paddingBottom: 10,
  },
  gridPlace: {
    fontSize: Typography.caption,
    fontWeight: Typography.semibold,
    color: Colors.textPrimary,
  },
  gridLocation: {
    fontSize: 10,
    color: Colors.textSecondary,
    marginTop: 1,
  },
  gridViews: {
    position: 'absolute',
    top: 8,
    left: 8,
  },
  gridViewsText: {
    fontSize: 10,
    color: Colors.primary,
    fontWeight: Typography.semibold,
  },

  // List Card
  listCard: {
    borderRadius: BorderRadius.md,
    overflow: 'hidden',
    marginHorizontal: Spacing.lg,
    marginBottom: Spacing.md,
    height: 200,
  },
  listImage: { width: '100%', height: '100%' },
  listOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.35)',
  },
  listViews: {
    position: 'absolute',
    top: 12,
    right: 12,
    backgroundColor: 'rgba(0,0,0,0.6)',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: BorderRadius.full,
  },
  listViewsText: { fontSize: 11, color: Colors.primary, fontWeight: Typography.semibold },
  listBottom: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    padding: Spacing.md,
  },
  listCategoryRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 2 },
  listCategory: { fontSize: 11, color: Colors.primary, fontWeight: Typography.medium },
  listDot: { color: Colors.textSecondary, fontSize: 11 },
  listTitle: { fontSize: 11, color: Colors.textSecondary, flex: 1 },
  listLocation: {
    fontSize: Typography.subtitle,
    fontWeight: Typography.bold,
    color: Colors.textPrimary,
    marginBottom: 8,
  },
  listVideographerRow: { flexDirection: 'row', alignItems: 'center' },
  listAvatar: { width: 18, height: 18, borderRadius: 9, marginRight: 5 },
  listVideographerName: { fontSize: 11, color: Colors.textSecondary },

  // Trending Card
  trendingCard: {
    width: 160,
    height: 240,
    borderRadius: BorderRadius.md,
    overflow: 'hidden',
    marginRight: Spacing.md,
  },
  trendingImage: { width: '100%', height: '100%' },
  trendingOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.3)',
  },
  trendingRank: {
    position: 'absolute',
    top: 10,
    left: 10,
    backgroundColor: Colors.primary,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: BorderRadius.full,
  },
  trendingRankText: { fontSize: 11, color: '#000', fontWeight: Typography.bold },
  trendingViews: {
    position: 'absolute',
    top: 10,
    right: 10,
    backgroundColor: 'rgba(0,0,0,0.7)',
    paddingHorizontal: 7,
    paddingVertical: 3,
    borderRadius: BorderRadius.full,
  },
  trendingViewsText: { fontSize: 10, color: Colors.textPrimary, fontWeight: Typography.medium },
  trendingBottom: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    padding: 12,
  },
  trendingTitle: { fontSize: Typography.small, fontWeight: Typography.bold, color: Colors.textPrimary, marginBottom: 2 },
  trendingLocation: { fontSize: 10, color: Colors.textSecondary },
});
