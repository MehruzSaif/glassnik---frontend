import axios, { AxiosInstance, AxiosError } from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import Constants from 'expo-constants';

// ─── Config ──────────────────────────────────────────────────────────────────
const expoExtra = (Constants.expoConfig?.extra || Constants.manifest?.extra) as Record<string, any> | undefined;
export const API_BASE_URL =
  expoExtra?.backendUrl ||
  'http://localhost:3000';

// When running on a physical device, use your machine's LAN IP:
// e.g. 'http://192.168.1.100:3000'
// If you use Android emulator, you can also use 'http://10.0.2.2:3000'
// For production, replace with the hosted backend URL.

// ─── Token Storage Keys ───────────────────────────────────────────────────────
const ACCESS_TOKEN_KEY = 'glassnik_access_token';
const REFRESH_TOKEN_KEY = 'glassnik_refresh_token';

// ─── Axios Instance ───────────────────────────────────────────────────────────
const api: AxiosInstance = axios.create({
  baseURL: API_BASE_URL,
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor - attach access token
api.interceptors.request.use(
  async (config) => {
    const token = await AsyncStorage.getItem(ACCESS_TOKEN_KEY);
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error),
);

// Response interceptor - handle 401 with refresh
api.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const originalRequest: any = error.config;

    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;
      try {
        const refreshToken = await AsyncStorage.getItem(REFRESH_TOKEN_KEY);
        if (!refreshToken) throw new Error('No refresh token');

        const response = await axios.post(`${API_BASE_URL}/auth/refresh`, {
          refreshToken,
        });

        const { accessToken, refreshToken: newRefresh } = response.data;
        await AsyncStorage.setItem(ACCESS_TOKEN_KEY, accessToken);
        await AsyncStorage.setItem(REFRESH_TOKEN_KEY, newRefresh);

        originalRequest.headers.Authorization = `Bearer ${accessToken}`;
        return api(originalRequest);
      } catch {
        await clearTokens();
        throw error;
      }
    }
    return Promise.reject(error);
  },
);

// ─── Token Helpers ────────────────────────────────────────────────────────────
export const saveTokens = async (accessToken: string, refreshToken: string) => {
  await AsyncStorage.setItem(ACCESS_TOKEN_KEY, accessToken);
  await AsyncStorage.setItem(REFRESH_TOKEN_KEY, refreshToken);
};

export const clearTokens = async () => {
  await AsyncStorage.removeItem(ACCESS_TOKEN_KEY);
  await AsyncStorage.removeItem(REFRESH_TOKEN_KEY);
};

export const getAccessToken = () => AsyncStorage.getItem(ACCESS_TOKEN_KEY);

// ─── Auth APIs ────────────────────────────────────────────────────────────────
export const authApi = {
  register: async (data: {
    email: string;
    password: string;
    username?: string;
    displayName?: string;
  }) => {
    const res = await api.post('/auth/register', data);
    return res.data;
  },

  login: async (data: { email: string; password: string }) => {
    const res = await api.post('/auth/login', data);
    return res.data;
  },

  logout: async (refreshToken: string) => {
    const res = await api.post('/auth/logout', { refreshToken });
    return res.data;
  },

  refresh: async (refreshToken: string) => {
    const res = await api.post('/auth/refresh', { refreshToken });
    return res.data;
  },
};

// ─── User APIs ────────────────────────────────────────────────────────────────
export const userApi = {
  getMe: async () => {
    const res = await api.get('/users/me');
    return res.data;
  },

  updateMe: async (data: { displayName?: string; avatarUrl?: string }) => {
    const res = await api.patch('/users/me', data);
    return res.data;
  },

  getProfile: async (id: number) => {
    const res = await api.get(`/users/${id}`);
    return res.data;
  },

  getCapabilities: async (userId: number) => {
    const res = await api.get(`/users/${userId}/capabilities`);
    return res.data;
  },

  getMyCapabilities: async () => {
    const res = await api.get('/me/capabilities');
    return res.data;
  },
};

// ─── Video APIs ───────────────────────────────────────────────────────────────
export const videoApi = {
  getMyVideos: async () => {
    const res = await api.get('/videos');
    return res.data;
  },

  getVideo: async (id: number) => {
    const res = await api.get(`/videos/${id}`);
    return res.data;
  },

  createVideo: async (data: { title: string; description?: string; place?: string; location?: string; category?: string }) => {
    const res = await api.post('/videos', data);
    return res.data;
  },

  updateVideo: async (id: number, data: any) => {
    const res = await api.patch(`/videos/${id}`, data);
    return res.data;
  },

  deleteVideo: async (id: number) => {
    const res = await api.delete(`/videos/${id}`);
    return res.data;
  },

  uploadDirect: async (formData: FormData) => {
    const res = await api.post('/videos/upload', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return res.data;
  },
};

// ─── Mobile Feed APIs ─────────────────────────────────────────────────────────
export const mobileApi = {
  getFeed: async (cursor?: string, limit = 20) => {
    const params: any = { limit };
    if (cursor) params.cursor = cursor;
    const res = await api.get('/mobile/feed', { params });
    return res.data;
  },
};

// ─── Live APIs ────────────────────────────────────────────────────────────────
export const liveApi = {
  getPublicLive: async (liveId: number) => {
    const res = await api.get(`/live/${liveId}`);
    return res.data;
  },

  startLive: async () => {
    const res = await api.post('/live/start');
    return res.data;
  },
};

// ─── Capabilities APIs ────────────────────────────────────────────────────────
export const capabilitiesApi = {
  list: async () => {
    const res = await api.get('/capabilities');
    return res.data;
  },
};

// ─── Applications APIs ────────────────────────────────────────────────────────
export const applicationsApi = {
  apply: async (data: { capabilityCode: string; notes?: string }) => {
    const res = await api.post('/applications', data);
    return res.data;
  },

  getMyApplications: async () => {
    const res = await api.get('/applications');
    return res.data;
  },
};

// ─── Subscriptions APIs ───────────────────────────────────────────────────────
export const subscriptionsApi = {
  getCurrent: async () => {
    const res = await api.get('/subscriptions/current');
    return res.data;
  },

  create: async (planCode: string) => {
    const res = await api.post('/subscriptions', { planCode });
    return res.data;
  },

  cancel: async () => {
    const res = await api.post('/subscriptions/cancel');
    return res.data;
  },
};

// ─── Mock Data (for development when backend is not running) ──────────────────
export const mockVideos = [
  {
    id: 1,
    title: 'Tuk Tuk Ride @ Khao San Road',
    description: 'Night market vibes through Bangkok streets',
    place: 'Khao San Road',
    location: 'Bangkok, Thailand',
    category: 'Street Scenes',
    views: 2100,
    thumbnail: 'https://picsum.photos/seed/bkk1/400/600',
    videographer: { id: 1, username: 'wanderlens_th', displayName: 'Wander Lens', avatarUrl: 'https://picsum.photos/seed/user1/100/100' },
    duration: 45,
    status: 'READY',
  },
  {
    id: 2,
    title: 'Street Food @ Yaowarat',
    description: 'Sizzling street food in Chinatown',
    place: 'Yaowarat Chinatown',
    location: 'Bangkok, Thailand',
    category: 'Food & Markets',
    views: 2300,
    thumbnail: 'https://picsum.photos/seed/bkk2/400/600',
    videographer: { id: 2, username: 'foodpov_asia', displayName: 'Food POV Asia', avatarUrl: 'https://picsum.photos/seed/user2/100/100' },
    duration: 60,
    status: 'READY',
  },
  {
    id: 3,
    title: 'Temple Walk @ Wat Pho',
    description: 'Serene morning at the Temple of the Reclining Buddha',
    place: 'Wat Pho',
    location: 'Bangkok, Thailand',
    category: 'Historic Sites',
    views: 1800,
    thumbnail: 'https://picsum.photos/seed/bkk3/400/600',
    videographer: { id: 3, username: 'temple_explorer', displayName: 'Temple Explorer', avatarUrl: 'https://picsum.photos/seed/user3/100/100' },
    duration: 90,
    status: 'READY',
  },
  {
    id: 4,
    title: 'Chatuchak Weekend Market',
    description: 'Getting lost in the worlds largest weekend market',
    place: 'Chatuchak Market',
    location: 'Bangkok, Thailand',
    category: 'Food & Markets',
    views: 3200,
    thumbnail: 'https://picsum.photos/seed/bkk4/400/600',
    videographer: { id: 4, username: 'market_maven', displayName: 'Market Maven', avatarUrl: 'https://picsum.photos/seed/user4/100/100' },
    duration: 120,
    status: 'READY',
  },
  {
    id: 5,
    title: 'Doi Inthanon Sunrise Hike',
    description: "Breathtaking sunrise at Thailand's highest peak",
    place: 'Doi Inthanon',
    location: 'Chiang Mai, Thailand',
    category: 'Nature & Adventure',
    views: 1500,
    thumbnail: 'https://picsum.photos/seed/cm1/400/600',
    videographer: { id: 5, username: 'peak_pov', displayName: 'Peak POV', avatarUrl: 'https://picsum.photos/seed/user5/100/100' },
    duration: 75,
    status: 'READY',
  },
  {
    id: 6,
    title: 'Hat Yai Night Market',
    description: 'Electric atmosphere at Hat Yai Central Market',
    place: 'Hat Yai Central Market',
    location: 'Hat Yai, Thailand',
    category: 'Food & Markets',
    views: 900,
    thumbnail: 'https://picsum.photos/seed/hy1/400/600',
    videographer: { id: 6, username: 'southern_vibes', displayName: 'Southern Vibes', avatarUrl: 'https://picsum.photos/seed/user6/100/100' },
    duration: 50,
    status: 'READY',
  },
  {
    id: 7,
    title: 'Phi Phi Island Snorkeling',
    description: 'Crystal clear waters and vibrant coral reefs',
    place: 'Phi Phi Islands',
    location: 'Krabi, Thailand',
    category: 'Beaches & Islands',
    views: 4100,
    thumbnail: 'https://picsum.photos/seed/phi1/400/600',
    videographer: { id: 7, username: 'island_lens', displayName: 'Island Lens', avatarUrl: 'https://picsum.photos/seed/user7/100/100' },
    duration: 85,
    status: 'READY',
  },
  {
    id: 8,
    title: 'Floating Market Experience',
    description: 'A morning on the water at Damnoen Saduak',
    place: 'Damnoen Saduak',
    location: 'Ratchaburi, Thailand',
    category: 'Street Scenes',
    views: 2700,
    thumbnail: 'https://picsum.photos/seed/dm1/400/600',
    videographer: { id: 1, username: 'wanderlens_th', displayName: 'Wander Lens', avatarUrl: 'https://picsum.photos/seed/user1/100/100' },
    duration: 55,
    status: 'READY',
  },
];

export const mockVideographers = [
  { id: 1, username: 'wanderlens_th', displayName: 'Wander Lens', avatarUrl: 'https://picsum.photos/seed/user1/100/100', followers: 12400, videoCount: 34, bio: 'Thailand street photography & POV adventures', isFollowing: false },
  { id: 2, username: 'foodpov_asia', displayName: 'Food POV Asia', avatarUrl: 'https://picsum.photos/seed/user2/100/100', followers: 8900, videoCount: 67, bio: 'Eating my way through Southeast Asia', isFollowing: true },
  { id: 3, username: 'temple_explorer', displayName: 'Temple Explorer', avatarUrl: 'https://picsum.photos/seed/user3/100/100', followers: 5600, videoCount: 29, bio: 'Ancient temples & sacred spaces', isFollowing: false },
  { id: 4, username: 'market_maven', displayName: 'Market Maven', avatarUrl: 'https://picsum.photos/seed/user4/100/100', followers: 21000, videoCount: 112, bio: 'Markets around the world', isFollowing: true },
  { id: 5, username: 'peak_pov', displayName: 'Peak POV', avatarUrl: 'https://picsum.photos/seed/user5/100/100', followers: 9300, videoCount: 45, bio: 'Mountain hikes & nature escapes', isFollowing: false },
  { id: 6, username: 'southern_vibes', displayName: 'Southern Vibes', avatarUrl: 'https://picsum.photos/seed/user6/100/100', followers: 3200, videoCount: 18, bio: 'Southern Thailand hidden gems', isFollowing: false },
  { id: 7, username: 'island_lens', displayName: 'Island Lens', avatarUrl: 'https://picsum.photos/seed/user7/100/100', followers: 34500, videoCount: 89, bio: 'Island hopping across Asia', isFollowing: true },
];

export const mockGlobalAttractions = [
  { id: 1, place: 'Wat Pho Temple', location: 'Bangkok, Thailand', lat: 13.7465, lng: 100.4930, category: 'Historic Sites', videoCount: 14 },
  { id: 2, place: 'Colosseum', location: 'Rome, Italy', lat: 41.8902, lng: 12.4922, category: 'Historic Sites', videoCount: 38 },
  { id: 3, place: 'Eiffel Tower', location: 'Paris, France', lat: 48.8584, lng: 2.2945, category: 'Street Scenes', videoCount: 52 },
  { id: 4, place: 'Shibuya Crossing', location: 'Tokyo, Japan', lat: 35.6598, lng: 139.7004, category: 'Street Scenes', videoCount: 29 },
  { id: 5, place: 'Central Park', location: 'New York, USA', lat: 40.7851, lng: -73.9683, category: 'Nature & Adventure', videoCount: 21 },
  { id: 6, place: 'Hat Yai Night Market', location: 'Hat Yai, Thailand', lat: 7.0084, lng: 100.4749, category: 'Food & Markets', videoCount: 8 },
];

export const CATEGORIES = [
  { id: 'all', label: 'All', icon: '🌍' },
  { id: 'street', label: 'Street Scenes', icon: '🏙️' },
  { id: 'food', label: 'Food & Markets', icon: '🍜' },
  { id: 'nature', label: 'Nature & Adventure', icon: '🏔️' },
  { id: 'historic', label: 'Historic Sites', icon: '🏛️' },
  { id: 'beach', label: 'Beaches & Islands', icon: '🏖️' },
  { id: 'temples', label: 'Temples', icon: '🛕' },
  { id: 'camping', label: 'Camping', icon: '⛺' },
];

export const LOCATION_FILTERS = [
  { id: 'nearby', label: 'Explore Nearby Regions' },
  { id: 'discover', label: 'Discover New Countries' },
  { id: 'global', label: 'Global Highlights' },
];

export const DESTINATION_FILTERS = [
  { id: 'popular', label: 'Popular Cities' },
  { id: 'trending', label: 'Trending Spots' },
  { id: 'surprise', label: 'Surprise Me' },
];

export default api;
