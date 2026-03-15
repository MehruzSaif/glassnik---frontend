import { create } from 'zustand';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { authApi, userApi, saveTokens, clearTokens } from '../services/api';

interface User {
  id: number;
  email: string;
  username: string | null;
  displayName: string | null;
  avatarUrl?: string | null;
  status?: string | null;
}

interface AuthState {
  user: User | null;
  accessToken: string | null;
  refreshToken: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;
  capabilities: string[];

  // Actions
  login: (email: string, password: string) => Promise<void>;
  register: (data: { email: string; password: string; username?: string; displayName?: string }) => Promise<void>;
  logout: () => Promise<void>;
  loadStoredAuth: () => Promise<void>;
  updateUser: (user: Partial<User>) => void;
  clearError: () => void;
  setCapabilities: (caps: string[]) => void;
}

const ACCESS_TOKEN_KEY = 'glassnik_access_token';
const REFRESH_TOKEN_KEY = 'glassnik_refresh_token';
const USER_KEY = 'glassnik_user';

export const useAuthStore = create<AuthState>((set, get) => ({
  user: null,
  accessToken: null,
  refreshToken: null,
  isAuthenticated: false,
  isLoading: false,
  error: null,
  capabilities: [],

  login: async (email, password) => {
    set({ isLoading: true, error: null });
    try {
      const data = await authApi.login({ email, password });
      const { user, accessToken, refreshToken } = data;

      await saveTokens(accessToken, refreshToken);
      await AsyncStorage.setItem(USER_KEY, JSON.stringify(user));

      set({
        user,
        accessToken,
        refreshToken,
        isAuthenticated: true,
        isLoading: false,
        error: null,
      });
    } catch (err: any) {
      const message = err.response?.data?.message || 'Login failed. Please check your credentials.';
      set({ error: message, isLoading: false });
      throw err;
    }
  },

  register: async (data) => {
    set({ isLoading: true, error: null });
    try {
      const response = await authApi.register(data);
      const { user, accessToken, refreshToken } = response;

      await saveTokens(accessToken, refreshToken);
      await AsyncStorage.setItem(USER_KEY, JSON.stringify(user));

      set({
        user,
        accessToken,
        refreshToken,
        isAuthenticated: true,
        isLoading: false,
        error: null,
      });
    } catch (err: any) {
      const message = err.response?.data?.message || 'Registration failed. Please try again.';
      set({ error: message, isLoading: false });
      throw err;
    }
  },

  logout: async () => {
    const { refreshToken } = get();
    try {
      if (refreshToken) {
        await authApi.logout(refreshToken);
      }
    } catch {
      // silent fail - still logout locally
    } finally {
      await clearTokens();
      await AsyncStorage.removeItem(USER_KEY);
      set({
        user: null,
        accessToken: null,
        refreshToken: null,
        isAuthenticated: false,
        capabilities: [],
      });
    }
  },

  loadStoredAuth: async () => {
    try {
      const [token, refresh, userJson] = await Promise.all([
        AsyncStorage.getItem(ACCESS_TOKEN_KEY),
        AsyncStorage.getItem(REFRESH_TOKEN_KEY),
        AsyncStorage.getItem(USER_KEY),
      ]);

      if (token && userJson) {
        const user = JSON.parse(userJson);
        set({
          user,
          accessToken: token,
          refreshToken: refresh,
          isAuthenticated: true,
        });
      }
    } catch {
      // ignore
    }
  },

  updateUser: (updatedUser) => {
    const { user } = get();
    if (user) {
      const newUser = { ...user, ...updatedUser };
      set({ user: newUser });
      AsyncStorage.setItem(USER_KEY, JSON.stringify(newUser));
    }
  },

  clearError: () => set({ error: null }),

  setCapabilities: (caps) => set({ capabilities: caps }),
}));
