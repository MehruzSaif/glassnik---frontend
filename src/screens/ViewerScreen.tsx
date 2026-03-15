import React, { useRef, useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Dimensions,
  TouchableOpacity,
  Image,
  Share,
  PanResponder,
  Animated,
  ScrollView,
  Modal,
  FlatList,
} from 'react-native';
import { useVideoStore } from '../store/videoStore';
import { Colors, Typography, BorderRadius, Spacing } from '../theme';
import { mockVideos, CATEGORIES } from '../services/api';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

// ─── Category Change Modal ────────────────────────────────────────────────────
const CategoryModal: React.FC<{
  visible: boolean;
  onClose: () => void;
  selectedCategory: string;
  onSelectCategory: (cat: string) => void;
}> = ({ visible, onClose, selectedCategory, onSelectCategory }) => {
  const locationFilters = ['Explore Nearby Regions', 'Discover New Countries', 'Global Highlights'];
  const destinationFilters = ['Popular Cities', 'Trending Spots', 'Surprise Me'];
  const visibleCategories = CATEGORIES.slice(0, 5);

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <TouchableOpacity style={styles.modalBackdrop} activeOpacity={1} onPress={onClose}>
        <TouchableOpacity activeOpacity={1} style={styles.categoryModal}>
          {/* Categories */}
          <Text style={styles.categorySection}>Categories</Text>
          {visibleCategories.map((cat) => (
            <TouchableOpacity
              key={cat.id}
              style={styles.categoryRow}
              onPress={() => { onSelectCategory(cat.label); onClose(); }}
            >
              <Text style={styles.categoryRowIcon}>{cat.icon}</Text>
              <Text style={[styles.categoryRowText, selectedCategory === cat.label && styles.categoryRowActive]}>
                {cat.label}
              </Text>
            </TouchableOpacity>
          ))}
          <TouchableOpacity style={styles.seeMore}>
            <Text style={styles.seeMoreText}>See more ›</Text>
          </TouchableOpacity>

          <View style={styles.categoryDivider} />

          {/* Location */}
          <Text style={styles.categorySection}>Location</Text>
          {locationFilters.map((loc) => (
            <TouchableOpacity key={loc} style={styles.categoryRow} onPress={() => { onSelectCategory(loc); onClose(); }}>
              <Text style={styles.categoryRowText}>{loc}</Text>
            </TouchableOpacity>
          ))}

          <View style={styles.categoryDivider} />

          {/* Destination */}
          <Text style={styles.categorySection}>Destination</Text>
          {destinationFilters.map((dest) => (
            <TouchableOpacity key={dest} style={styles.categoryRow} onPress={() => { onSelectCategory(dest); onClose(); }}>
              <Text style={styles.categoryRowText}>{dest}</Text>
            </TouchableOpacity>
          ))}
        </TouchableOpacity>
      </TouchableOpacity>
    </Modal>
  );
};

// ─── Main Viewer Screen ───────────────────────────────────────────────────────
export default function ViewerScreen() {
  const { feedVideos, currentVideoIndex, nextVideo, previousVideo, loadFeed } = useVideoStore();
  const [showCategoryModal, setShowCategoryModal] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState('All');
  const translateY = useRef(new Animated.Value(0)).current;
  const [isTransitioning, setIsTransitioning] = useState(false);

  useEffect(() => {
    if (feedVideos.length === 0) {
      loadFeed();
    }
  }, []);

  const currentVideo = feedVideos[currentVideoIndex] || mockVideos[0];

  const handleTap = () => {
    if (isTransitioning) return;
    setIsTransitioning(true);
    Animated.sequence([
      Animated.timing(translateY, { toValue: -30, duration: 150, useNativeDriver: true }),
      Animated.timing(translateY, { toValue: 0, duration: 150, useNativeDriver: true }),
    ]).start(() => {
      nextVideo();
      setIsTransitioning(false);
    });
  };

  const handleSwipeDown = () => {
    if (isTransitioning) return;
    setIsTransitioning(true);
    Animated.sequence([
      Animated.timing(translateY, { toValue: 30, duration: 150, useNativeDriver: true }),
      Animated.timing(translateY, { toValue: 0, duration: 150, useNativeDriver: true }),
    ]).start(() => {
      previousVideo();
      setIsTransitioning(false);
    });
  };

  const panResponder = PanResponder.create({
    onStartShouldSetPanResponder: () => true,
    onMoveShouldSetPanResponder: (_, gestureState) => Math.abs(gestureState.dy) > 10,
    onPanResponderRelease: (_, gestureState) => {
      if (gestureState.dy < -50) {
        handleTap();
      } else if (gestureState.dy > 50) {
        handleSwipeDown();
      }
    },
  });

  const handleShare = async () => {
    try {
      await Share.share({
        message: `Watch "${currentVideo?.title}" on Glassnik – ${currentVideo?.place}, ${currentVideo?.location}`,
        title: 'Share Eye-POV Video',
      });
    } catch {}
  };

  if (!currentVideo) {
    return (
      <View style={styles.container}>
        <Text style={{ color: Colors.textSecondary }}>Loading...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Full Screen Video / Thumbnail */}
      <Animated.View
        style={[styles.videoContainer, { transform: [{ translateY }] }]}
        {...panResponder.panHandlers}
      >
        <TouchableOpacity activeOpacity={0.95} onPress={handleTap} style={StyleSheet.absoluteFill}>
          <Image
            source={{
              uri: (currentVideo as any).thumbnail ||
                `https://picsum.photos/seed/vid${currentVideo.id}/500/900`,
            }}
            style={styles.videoImage}
            resizeMode="cover"
          />

          {/* Cinematic gradient overlays */}
          <View style={styles.topGradient} />
          <View style={styles.bottomGradient} />
        </TouchableOpacity>
      </Animated.View>

      {/* Top-Left: Videographer Info */}
      {(currentVideo as any).videographer && (
        <View style={styles.videographerInfo}>
          <Image
            source={{ uri: (currentVideo as any).videographer?.avatarUrl || 'https://picsum.photos/seed/av1/60/60' }}
            style={styles.videographerAvatar}
          />
          <View>
            <Text style={styles.videographerName}>
              {(currentVideo as any).videographer?.displayName || 'Unknown'}
            </Text>
            <Text style={styles.videographerUsername}>
              @{(currentVideo as any).videographer?.username || 'unknown'}
            </Text>
          </View>
        </View>
      )}

      {/* Top-Right: Category Button (= three dots / menu icon) */}
      <TouchableOpacity style={styles.menuButton} onPress={() => setShowCategoryModal(true)}>
        <View style={styles.menuDot} />
        <View style={styles.menuDot} />
        <View style={styles.menuDot} />
      </TouchableOpacity>

      {/* Bottom Center: Place + Location metadata */}
      <View style={styles.metadataContainer}>
        <Text style={styles.placeName}>{(currentVideo as any).place || currentVideo.title}</Text>
        <Text style={styles.locationName}>{(currentVideo as any).location || ''}</Text>
        {(currentVideo as any).category && (
          <Text style={styles.categoryLabel}>{(currentVideo as any).category}</Text>
        )}
      </View>

      {/* Bottom Right: Share Button */}
      <TouchableOpacity style={styles.shareButton} onPress={handleShare}>
        <Text style={styles.shareIcon}>↗</Text>
      </TouchableOpacity>

      {/* Swipe hint indicator */}
      <View style={styles.swipeIndicator}>
        <View style={styles.swipeHint} />
      </View>

      {/* Video progress dots */}
      <View style={styles.progressDots}>
        {feedVideos.slice(Math.max(0, currentVideoIndex - 2), currentVideoIndex + 3).map((_, idx) => {
          const actualIdx = Math.max(0, currentVideoIndex - 2) + idx;
          return (
            <View
              key={actualIdx}
              style={[
                styles.progressDot,
                actualIdx === currentVideoIndex && styles.progressDotActive,
              ]}
            />
          );
        })}
      </View>

      {/* Category Modal */}
      <CategoryModal
        visible={showCategoryModal}
        onClose={() => setShowCategoryModal(false)}
        selectedCategory={selectedCategory}
        onSelectCategory={setSelectedCategory}
      />
    </View>
  );
}

// ─── Styles ───────────────────────────────────────────────────────────────────
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000',
  },
  videoContainer: {
    ...StyleSheet.absoluteFillObject,
  },
  videoImage: {
    width: SCREEN_WIDTH,
    height: SCREEN_HEIGHT,
  },
  topGradient: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 200,
    backgroundColor: 'rgba(0,0,0,0.5)',
  },
  bottomGradient: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: 300,
    backgroundColor: 'rgba(0,0,0,0.6)',
  },

  // Videographer info - top left
  videographerInfo: {
    position: 'absolute',
    top: 60,
    left: 16,
    flexDirection: 'row',
    alignItems: 'center',
  },
  videographerAvatar: {
    width: 36,
    height: 36,
    borderRadius: 18,
    borderWidth: 1.5,
    borderColor: Colors.primary,
    marginRight: 8,
  },
  videographerName: {
    fontSize: Typography.small,
    fontWeight: Typography.semibold,
    color: Colors.textPrimary,
  },
  videographerUsername: {
    fontSize: 11,
    color: Colors.textSecondary,
  },

  // Menu button - top right (category change)
  menuButton: {
    position: 'absolute',
    top: 60,
    right: 16,
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(0, 212, 204, 0.25)',
    borderWidth: 1,
    borderColor: Colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 3,
  },
  menuDot: {
    width: 4,
    height: 4,
    borderRadius: 2,
    backgroundColor: Colors.primary,
  },

  // Bottom metadata
  metadataContainer: {
    position: 'absolute',
    bottom: 100,
    left: 16,
    right: 80,
  },
  placeName: {
    fontSize: Typography.titleLg,
    fontWeight: Typography.bold,
    color: Colors.textPrimary,
    marginBottom: 2,
    textShadowColor: 'rgba(0,0,0,0.8)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 4,
  },
  locationName: {
    fontSize: Typography.body,
    color: Colors.textSecondary,
    marginBottom: 4,
  },
  categoryLabel: {
    fontSize: Typography.caption,
    color: Colors.primary,
    fontWeight: Typography.medium,
    letterSpacing: 0.5,
    textTransform: 'uppercase',
  },

  // Share button - bottom right
  shareButton: {
    position: 'absolute',
    bottom: 100,
    right: 16,
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(255,255,255,0.15)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.3)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  shareIcon: {
    fontSize: 18,
    color: Colors.textPrimary,
    fontWeight: Typography.bold,
  },

  // Swipe indicators
  swipeIndicator: {
    position: 'absolute',
    bottom: 80,
    left: 0,
    right: 0,
    alignItems: 'center',
  },
  swipeHint: {
    width: 32,
    height: 3,
    borderRadius: 2,
    backgroundColor: 'rgba(255,255,255,0.3)',
  },

  // Progress dots
  progressDots: {
    position: 'absolute',
    right: 8,
    top: '45%',
    alignItems: 'center',
    gap: 5,
  },
  progressDot: {
    width: 3,
    height: 16,
    borderRadius: 2,
    backgroundColor: 'rgba(255,255,255,0.25)',
    marginVertical: 2,
  },
  progressDotActive: {
    backgroundColor: Colors.primary,
    width: 3,
    height: 24,
  },

  // Modal
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.7)',
    justifyContent: 'center',
    alignItems: 'flex-end',
    paddingRight: 16,
    paddingTop: 60,
  },
  categoryModal: {
    backgroundColor: '#1A1A2E',
    borderRadius: BorderRadius.lg,
    padding: Spacing.lg,
    width: 220,
    borderWidth: 1,
    borderColor: 'rgba(0,212,204,0.2)',
  },
  categorySection: {
    fontSize: Typography.caption,
    fontWeight: Typography.semibold,
    color: Colors.textTertiary,
    letterSpacing: 0.8,
    textTransform: 'uppercase',
    marginBottom: 8,
    marginTop: 4,
  },
  categoryRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 9,
  },
  categoryRowIcon: { fontSize: 15, marginRight: 10, width: 20 },
  categoryRowText: { fontSize: Typography.body, color: Colors.textSecondary },
  categoryRowActive: { color: Colors.primary, fontWeight: Typography.semibold },
  seeMore: { paddingVertical: 6 },
  seeMoreText: { fontSize: Typography.small, color: Colors.primary },
  categoryDivider: { height: 1, backgroundColor: Colors.border, marginVertical: 10 },
});
