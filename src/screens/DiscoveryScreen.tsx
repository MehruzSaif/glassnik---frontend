import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  FlatList,
  TouchableOpacity,
  Image,
  Dimensions,
  RefreshControl,
  Platform,
  StatusBar,
  TextInput,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Colors, Typography, BorderRadius, Spacing, Layout } from '../theme';
import { mockVideos, mockVideographers, CATEGORIES } from '../services/api';
import { VideoGridCard, VideoListCard, VideoTrendingCard, getCategoryIcon } from '../components/VideoCards';
import { CategoryChip, SearchBar } from '../components/ui';
import { Video } from '../store/videoStore';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

// ─── Sub-tab button ───────────────────────────────────────────────────────────
const SubTab: React.FC<{ label: string; active: boolean; onPress: () => void }> = ({ label, active, onPress }) => (
  <TouchableOpacity style={[styles.subTab, active && styles.subTabActive]} onPress={onPress} activeOpacity={0.7}>
    <Text style={[styles.subTabText, active && styles.subTabTextActive]}>{label}</Text>
  </TouchableOpacity>
);

// ─── Explore Tab ──────────────────────────────────────────────────────────────
const ExploreTab: React.FC<{ onVideoPress: (video: Video) => void }> = ({ onVideoPress }) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState('all');

  const filteredVideos = mockVideos.filter((v) => {
    const matchSearch =
      !searchQuery ||
      v.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (v.location || '').toLowerCase().includes(searchQuery.toLowerCase());
    const matchCategory =
      activeCategory === 'all' ||
      (v.category || '').toLowerCase().includes(
        CATEGORIES.find((c) => c.id === activeCategory)?.label.toLowerCase() || ''
      );
    return matchSearch && matchCategory;
  });

  return (
    <ScrollView style={styles.tabContent} showsVerticalScrollIndicator={false}>
      {/* Search */}
      <View style={styles.searchContainer}>
        <SearchBar
          value={searchQuery}
          onChangeText={setSearchQuery}
          placeholder="Search location or videos..."
        />
      </View>

      {/* Category Filters */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.categoryScroll}
        contentContainerStyle={styles.categoryScrollContent}
      >
        {CATEGORIES.map((cat) => (
          <CategoryChip
            key={cat.id}
            label={cat.label === 'All' ? 'All' : cat.label}
            icon={cat.id === 'all' ? undefined : cat.icon}
            active={activeCategory === cat.id}
            onPress={() => setActiveCategory(cat.id)}
          />
        ))}
      </ScrollView>

      {/* Trending Now label */}
      {!searchQuery && (
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Trending now</Text>
        </View>
      )}

      {/* Grid */}
      <View style={styles.gridContainer}>
        {filteredVideos.map((video, index) => (
          <VideoGridCard
            key={video.id}
            video={video as Video}
            index={index}
            onPress={() => onVideoPress(video as Video)}
          />
        ))}
      </View>

      <View style={{ height: 100 }} />
    </ScrollView>
  );
};

// ─── Trending Tab ─────────────────────────────────────────────────────────────
const TrendingTab: React.FC<{ onVideoPress: (video: Video) => void }> = ({ onVideoPress }) => {
  const sorted = [...mockVideos].sort((a, b) => (b.views || 0) - (a.views || 0));

  return (
    <ScrollView style={styles.tabContent} showsVerticalScrollIndicator={false}>
      {/* Top Banner */}
      <View style={styles.trendingBanner}>
        <Text style={styles.trendingBannerEmoji}>🔥</Text>
        <View>
          <Text style={styles.trendingBannerTitle}>Top Trending</Text>
          <Text style={styles.trendingBannerSub}>Most viewed Eye-POV experiences this week</Text>
        </View>
      </View>

      {/* Horizontal Scroll - Top picks */}
      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>🏆 Top Picks</Text>
      </View>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.horizontalScroll}>
        {sorted.slice(0, 5).map((video, idx) => (
          <VideoTrendingCard
            key={video.id}
            video={video as Video}
            rank={idx + 1}
            onPress={() => onVideoPress(video as Video)}
          />
        ))}
      </ScrollView>

      {/* Full list */}
      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>All Trending</Text>
        <Text style={styles.sectionCount}>{sorted.length} videos</Text>
      </View>

      {sorted.map((video) => (
        <VideoListCard
          key={video.id}
          video={video as Video}
          onPress={() => onVideoPress(video as Video)}
        />
      ))}

      <View style={{ height: 100 }} />
    </ScrollView>
  );
};

// ─── Nearby Tab ───────────────────────────────────────────────────────────────
const NearbyTab: React.FC<{ onVideoPress: (video: Video) => void }> = ({ onVideoPress }) => {
  const [filter, setFilter] = useState<'Nearby' | 'Global'>('Nearby');

  return (
    <ScrollView style={styles.tabContent} showsVerticalScrollIndicator={false}>
      {/* Location pill + toggle */}
      <View style={styles.nearbyHeader}>
        <View style={styles.locationPill}>
          <Text style={styles.locationCheck}>✅</Text>
          <Text style={styles.locationText}>Bangkok, Thailand</Text>
          <TouchableOpacity style={styles.nearbyBadge}>
            <Text style={styles.nearbyBadgeText}>Nearby ›</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Nearby / Global toggle */}
      <View style={styles.nearbyToggle}>
        {(['Nearby', 'Global'] as const).map((f) => (
          <TouchableOpacity
            key={f}
            style={[styles.toggleChip, filter === f && styles.toggleChipActive]}
            onPress={() => setFilter(f)}
          >
            <Text style={[styles.toggleChipText, filter === f && styles.toggleChipTextActive]}>{f}</Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Video list */}
      {mockVideos
        .filter((v) => filter === 'Global' || (v.location || '').includes('Bangkok'))
        .map((video) => (
          <VideoListCard
            key={video.id}
            video={video as Video}
            onPress={() => onVideoPress(video as Video)}
          />
        ))}

      <View style={{ height: 100 }} />
    </ScrollView>
  );
};

// ─── Videographers Tab ────────────────────────────────────────────────────────
const VideographersTab: React.FC = () => {
  const [search, setSearch] = useState('');
  const router = useRouter();

  const filtered = mockVideographers.filter(
    (v) =>
      !search ||
      v.displayName.toLowerCase().includes(search.toLowerCase()) ||
      v.username.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <View style={styles.tabContent}>
      {/* Search */}
      <View style={styles.searchContainer}>
        <SearchBar
          value={search}
          onChangeText={setSearch}
          placeholder="Search videographers..."
        />
      </View>

      {/* Recent label */}
      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>Recent</Text>
        <TouchableOpacity>
          <Text style={styles.seeAllText}>See all</Text>
        </TouchableOpacity>
      </View>

      <FlatList
        data={filtered}
        keyExtractor={(item) => String(item.id)}
        scrollEnabled={false}
        renderItem={({ item }) => (
          <TouchableOpacity style={styles.videographerRow} activeOpacity={0.75}>
            <Image source={{ uri: item.avatarUrl }} style={styles.videographerAvatar} />
            <View style={styles.videographerInfo}>
              <Text style={styles.videographerDisplayName}>{item.displayName}</Text>
              <Text style={styles.videographerMeta}>
                {item.username} · {item.isFollowing ? 'Following' : ''} {item.videoCount} videos
              </Text>
            </View>
            <TouchableOpacity
              style={[styles.followBtn, item.isFollowing && styles.followBtnActive]}
              activeOpacity={0.8}
            >
              <Text style={[styles.followBtnText, item.isFollowing && styles.followBtnTextActive]}>
                {item.isFollowing ? 'Following' : 'Follow'}
              </Text>
            </TouchableOpacity>
          </TouchableOpacity>
        )}
      />

      <View style={{ height: 100 }} />
    </View>
  );
};

// ─── Global Attractions Tab ───────────────────────────────────────────────────
const GlobalTab: React.FC<{ onVideoPress: (video: Video) => void }> = ({ onVideoPress }) => {
  const destinations = [
    { city: 'Bangkok', country: 'Thailand', emoji: '🇹🇭', lat: 13.75, lng: 100.5, videoCount: 42 },
    { city: 'Tokyo', country: 'Japan', emoji: '🇯🇵', lat: 35.68, lng: 139.69, videoCount: 38 },
    { city: 'Rome', country: 'Italy', emoji: '🇮🇹', lat: 41.89, lng: 12.49, videoCount: 29 },
    { city: 'Paris', country: 'France', emoji: '🇫🇷', lat: 48.86, lng: 2.35, videoCount: 51 },
    { city: 'New York', country: 'USA', emoji: '🇺🇸', lat: 40.71, lng: -74.01, videoCount: 67 },
    { city: 'Hat Yai', country: 'Thailand', emoji: '🇹🇭', lat: 7.01, lng: 100.47, videoCount: 8 },
  ];

  return (
    <ScrollView style={styles.tabContent} showsVerticalScrollIndicator={false}>
      {/* Map Placeholder */}
      <View style={styles.mapPlaceholder}>
        <Text style={styles.mapEmoji}>🌍</Text>
        <Text style={styles.mapTitle}>Global Experiences</Text>
        <Text style={styles.mapSubtitle}>Locations curated based on your viewing history</Text>

        {/* Destination pins visual */}
        <View style={styles.mapPinsContainer}>
          {destinations.map((dest, idx) => (
            <TouchableOpacity key={idx} style={[styles.mapPin, { left: `${((dest.lng + 180) / 360) * 100}%` as any, top: `${((90 - dest.lat) / 180) * 100}%` as any }]}>
              <Text style={styles.mapPinEmoji}>{dest.emoji}</Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      {/* Destination cards */}
      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>✈️ Top Destinations</Text>
      </View>

      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.horizontalScroll}>
        {destinations.map((dest, idx) => (
          <TouchableOpacity key={idx} style={styles.destCard} activeOpacity={0.8}>
            <Image
              source={{ uri: `https://picsum.photos/seed/${dest.city}${idx}/200/280` }}
              style={styles.destImage}
            />
            <View style={styles.destOverlay} />
            <View style={styles.destInfo}>
              <Text style={styles.destEmoji}>{dest.emoji}</Text>
              <Text style={styles.destCity}>{dest.city}</Text>
              <Text style={styles.destCountry}>{dest.country}</Text>
              <Text style={styles.destCount}>{dest.videoCount} videos</Text>
            </View>
          </TouchableOpacity>
        ))}
      </ScrollView>

      {/* Featured video from global */}
      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>🎯 Featured</Text>
      </View>

      {mockVideos.slice(0, 3).map((video) => (
        <VideoListCard key={video.id} video={video as Video} onPress={() => onVideoPress(video as Video)} />
      ))}

      <View style={{ height: 100 }} />
    </ScrollView>
  );
};

// ─── Main Discovery Screen ────────────────────────────────────────────────────
export default function DiscoveryScreen() {
  const [activeTab, setActiveTab] = useState<'Explore' | 'Trending' | 'Nearby' | 'Videographers' | 'Global'>(
    'Explore'
  );
  const router = useRouter();

  const handleVideoPress = (video: Video) => {
    // Navigate to viewer with the selected video
    router.push('/');
  };

  const tabs = ['Explore', 'Trending', 'Nearby', 'Videographers', 'Global'] as const;

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor={Colors.background} />

      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.headerTitle}>Discovery</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            <View style={styles.subTabRow}>
              {tabs.map((tab) => (
                <SubTab
                  key={tab}
                  label={tab}
                  active={activeTab === tab}
                  onPress={() => setActiveTab(tab)}
                />
              ))}
            </View>
          </ScrollView>
        </View>
      </View>

      {/* Content */}
      {activeTab === 'Explore' && <ExploreTab onVideoPress={handleVideoPress} />}
      {activeTab === 'Trending' && <TrendingTab onVideoPress={handleVideoPress} />}
      {activeTab === 'Nearby' && <NearbyTab onVideoPress={handleVideoPress} />}
      {activeTab === 'Videographers' && <VideographersTab />}
      {activeTab === 'Global' && <GlobalTab onVideoPress={handleVideoPress} />}
    </View>
  );
}

// ─── Styles ───────────────────────────────────────────────────────────────────
const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },

  // Header
  header: {
    paddingTop: Platform.OS === 'ios' ? 54 : (StatusBar.currentHeight || 0) + 8,
    paddingHorizontal: Spacing.lg,
    paddingBottom: 0,
    backgroundColor: Colors.background,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  headerTitle: {
    fontSize: Typography.display,
    fontWeight: Typography.heavy,
    color: Colors.textPrimary,
    marginBottom: 12,
    letterSpacing: -0.5,
  },
  subTabRow: { flexDirection: 'row', marginBottom: -1 },
  subTab: {
    paddingHorizontal: 4,
    paddingVertical: 10,
    marginRight: 20,
    borderBottomWidth: 2,
    borderBottomColor: 'transparent',
  },
  subTabActive: { borderBottomColor: Colors.primary },
  subTabText: { fontSize: Typography.body, fontWeight: Typography.medium, color: Colors.textTertiary },
  subTabTextActive: { color: Colors.primary, fontWeight: Typography.semibold },

  // Tab content
  tabContent: { flex: 1 },

  // Section
  sectionHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: Spacing.lg, paddingVertical: 14 },
  sectionTitle: { fontSize: Typography.subtitle, fontWeight: Typography.bold, color: Colors.textPrimary },
  sectionCount: { fontSize: Typography.caption, color: Colors.textTertiary },
  seeAllText: { fontSize: Typography.small, color: Colors.primary },

  // Search
  searchContainer: { paddingHorizontal: Spacing.lg, paddingTop: Spacing.lg, paddingBottom: 8 },

  // Categories
  categoryScroll: { flexGrow: 0 },
  categoryScrollContent: { paddingHorizontal: Spacing.lg, paddingVertical: Spacing.md },

  // Grid
  gridContainer: { flexDirection: 'row', flexWrap: 'wrap', paddingHorizontal: 1 },

  // Trending
  trendingBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    margin: Spacing.lg,
    padding: Spacing.lg,
    backgroundColor: Colors.surfaceElevated,
    borderRadius: BorderRadius.lg,
    borderWidth: 1,
    borderColor: Colors.border,
    gap: 12,
  },
  trendingBannerEmoji: { fontSize: 36 },
  trendingBannerTitle: { fontSize: Typography.title, fontWeight: Typography.bold, color: Colors.textPrimary },
  trendingBannerSub: { fontSize: Typography.small, color: Colors.textSecondary, marginTop: 2 },
  horizontalScroll: { paddingLeft: Spacing.lg, paddingRight: 8, paddingBottom: 4 },

  // Nearby
  nearbyHeader: { padding: Spacing.lg },
  locationPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surfaceElevated,
    borderRadius: BorderRadius.full,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderWidth: 1,
    borderColor: Colors.border,
    gap: 8,
  },
  locationCheck: { fontSize: 16 },
  locationText: { flex: 1, fontSize: Typography.body, fontWeight: Typography.medium, color: Colors.textPrimary },
  nearbyBadge: { backgroundColor: Colors.primaryMuted, paddingHorizontal: 10, paddingVertical: 4, borderRadius: BorderRadius.full },
  nearbyBadgeText: { fontSize: Typography.caption, color: Colors.primary, fontWeight: Typography.semibold },
  nearbyToggle: { flexDirection: 'row', paddingHorizontal: Spacing.lg, marginBottom: Spacing.md, gap: 8 },
  toggleChip: {
    paddingHorizontal: 18,
    paddingVertical: 8,
    borderRadius: BorderRadius.full,
    backgroundColor: Colors.chipBg,
    borderWidth: 1,
    borderColor: Colors.chipBorder,
  },
  toggleChipActive: { backgroundColor: Colors.primary },
  toggleChipText: { fontSize: Typography.small, color: Colors.textSecondary, fontWeight: Typography.medium },
  toggleChipTextActive: { color: '#000', fontWeight: Typography.bold },

  // Videographers
  videographerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.lg,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  videographerAvatar: { width: 44, height: 44, borderRadius: 22, marginRight: 12, borderWidth: 1.5, borderColor: Colors.border },
  videographerInfo: { flex: 1 },
  videographerDisplayName: { fontSize: Typography.body, fontWeight: Typography.semibold, color: Colors.textPrimary },
  videographerMeta: { fontSize: Typography.caption, color: Colors.textSecondary, marginTop: 2 },
  followBtn: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: BorderRadius.full,
    borderWidth: 1.5,
    borderColor: Colors.primary,
  },
  followBtnActive: { backgroundColor: Colors.primaryMuted },
  followBtnText: { fontSize: Typography.small, color: Colors.primary, fontWeight: Typography.semibold },
  followBtnTextActive: { color: Colors.primary },

  // Global
  mapPlaceholder: {
    margin: Spacing.lg,
    height: 200,
    backgroundColor: '#0D1B2A',
    borderRadius: BorderRadius.xl,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: Colors.border,
    position: 'relative',
  },
  mapEmoji: { fontSize: 36, marginBottom: 8 },
  mapTitle: { fontSize: Typography.title, fontWeight: Typography.bold, color: Colors.textPrimary, marginBottom: 4 },
  mapSubtitle: { fontSize: Typography.small, color: Colors.textSecondary, textAlign: 'center', paddingHorizontal: 20 },
  mapPinsContainer: { position: 'absolute', inset: 0 as any },
  mapPin: { position: 'absolute' },
  mapPinEmoji: { fontSize: 22 },
  destCard: {
    width: 130,
    height: 180,
    borderRadius: BorderRadius.lg,
    overflow: 'hidden',
    marginRight: Spacing.md,
  },
  destImage: { width: '100%', height: '100%' },
  destOverlay: { ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(0,0,0,0.45)' },
  destInfo: { position: 'absolute', bottom: 0, left: 0, right: 0, padding: 12 },
  destEmoji: { fontSize: 18, marginBottom: 2 },
  destCity: { fontSize: Typography.subtitle, fontWeight: Typography.bold, color: Colors.textPrimary },
  destCountry: { fontSize: Typography.caption, color: Colors.textSecondary },
  destCount: { fontSize: 10, color: Colors.primary, marginTop: 2 },
});
