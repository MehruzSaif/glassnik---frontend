import { create } from 'zustand';
import { mobileApi, mockVideos } from '../services/api';

export interface Video {
  id: number;
  title: string;
  description?: string;
  place?: string;
  location?: string;
  category?: string;
  views?: number;
  thumbnail?: string;
  videographer?: {
    id: number;
    username: string;
    displayName: string;
    avatarUrl?: string;
  };
  duration?: number;
  status?: string;
  gcsPath?: string;
  publicUrl?: string;
  createdAt?: string;
}

interface VideoState {
  feedVideos: Video[];
  currentVideoIndex: number;
  isLoading: boolean;
  hasMore: boolean;
  cursor: string | null;

  // Actions
  loadFeed: (reset?: boolean) => Promise<void>;
  nextVideo: () => void;
  previousVideo: () => void;
  setCurrentIndex: (index: number) => void;
}

export const useVideoStore = create<VideoState>((set, get) => ({
  feedVideos: [],
  currentVideoIndex: 0,
  isLoading: false,
  hasMore: true,
  cursor: null,

  loadFeed: async (reset = false) => {
    const { isLoading, cursor, feedVideos } = get();
    if (isLoading) return;

    set({ isLoading: true });

    try {
      const currentCursor = reset ? undefined : cursor;
      const response = await mobileApi.getFeed(currentCursor);

      const newVideos = response.data || [];
      set({
        feedVideos: reset ? newVideos : [...feedVideos, ...newVideos],
        hasMore: response.hasMore,
        cursor: response.nextCursor,
        isLoading: false,
        currentVideoIndex: reset ? 0 : get().currentVideoIndex,
      });
    } catch (err) {
      // Fallback to mock data for development
      console.log('Using mock video data (backend not connected)');
      set({
        feedVideos: mockVideos as Video[],
        hasMore: false,
        cursor: null,
        isLoading: false,
      });
    }
  },

  nextVideo: () => {
    const { currentVideoIndex, feedVideos, hasMore } = get();
    if (currentVideoIndex < feedVideos.length - 1) {
      set({ currentVideoIndex: currentVideoIndex + 1 });
    } else if (hasMore) {
      get().loadFeed();
    }
  },

  previousVideo: () => {
    const { currentVideoIndex } = get();
    if (currentVideoIndex > 0) {
      set({ currentVideoIndex: currentVideoIndex - 1 });
    }
  },

  setCurrentIndex: (index) => set({ currentVideoIndex: index }),
}));
