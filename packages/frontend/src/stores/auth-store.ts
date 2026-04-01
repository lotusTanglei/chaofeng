import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { authAPI } from '@/lib/api';

interface User {
  id: string;
  email: string;
  name: string;
  image?: string;
  hasApiKey?: boolean;
  apiProvider?: string;
  apiUrl?: string;
  apiModel?: string;
  createdAt: string;
  updatedAt: string;
}

interface AuthState {
  user: User | null;
  token: string | null;
  isLoading: boolean;
  error: string | null;

  // Actions
  setUser: (user: User | null) => void;
  setToken: (token: string | null) => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
  clearAuth: () => void;

  // Async actions
  login: (email: string) => Promise<void>;
  register: (email: string, name: string) => Promise<void>;
  logout: () => Promise<void>;
  checkAuth: () => Promise<boolean>;
  updateApiKey: (apiKey: string, apiProvider: string, apiUrl?: string, apiModel?: string) => Promise<void>;
  deleteApiKey: () => Promise<void>;
  updateProfile: (data: { name?: string; image?: string }) => Promise<void>;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      user: null,
      token: null,
      isLoading: false,
      error: null,

      setUser: (user) => set({ user }),
      setToken: (token) => {
        set({ token });
        // 同时更新localStorage
        if (typeof window !== 'undefined') {
          if (token) {
            localStorage.setItem('token', token);
          } else {
            localStorage.removeItem('token');
          }
        }
      },
      setLoading: (isLoading) => set({ isLoading }),
      setError: (error) => set({ error }),
      clearAuth: () => {
        set({ user: null, token: null, error: null });
        if (typeof window !== 'undefined') {
          localStorage.removeItem('token');
        }
      },

      login: async (email) => {
        try {
          set({ isLoading: true, error: null });
          const { user, token } = await authAPI.login(email);

          set({
            user,
            token,
            isLoading: false,
          });

          // 保存token到localStorage
          if (typeof window !== 'undefined') {
            localStorage.setItem('token', token);
          }
        } catch (error: any) {
          set({
            error: error.message || '登录失败',
            isLoading: false,
          });
          throw error;
        }
      },

      register: async (email, name) => {
        try {
          set({ isLoading: true, error: null });
          const { user, token } = await authAPI.register(email, name);

          set({
            user,
            token,
            isLoading: false,
          });

          // 保存token到localStorage
          if (typeof window !== 'undefined') {
            localStorage.setItem('token', token);
          }
        } catch (error: any) {
          set({
            error: error.message || '注册失败',
            isLoading: false,
          });
          throw error;
        }
      },

      logout: async () => {
        try {
          await authAPI.logout();
        } catch (error) {
          console.error('登出API调用失败:', error);
        } finally {
          get().clearAuth();
        }
      },

      checkAuth: async () => {
        const token = get().token;
        if (!token) {
          get().clearAuth();
          return false;
        }
        try {
          set({ isLoading: true });
          const user = await authAPI.getCurrentUser();
          set({ user, isLoading: false });
          return true;
        } catch (error) {
          get().clearAuth();
          set({ isLoading: false });
          return false;
        }
      },

      updateApiKey: async (apiKey, apiProvider, apiUrl, apiModel) => {
        try {
          set({ isLoading: true, error: null });
          await authAPI.setApiKey(apiKey, apiProvider, apiUrl, apiModel);

          // 更新用户状态
          const currentUser = get().user;
          if (currentUser) {
            set({
              user: {
                ...currentUser,
                hasApiKey: true,
                apiProvider,
                apiUrl,
                apiModel,
              },
              isLoading: false,
            });
          }
        } catch (error: any) {
          set({
            error: error.message || 'API Key配置失败',
            isLoading: false,
          });
          throw error;
        }
      },

      deleteApiKey: async () => {
        try {
          set({ isLoading: true });
          await authAPI.deleteApiKey();

          // 更新用户状态
          const currentUser = get().user;
          if (currentUser) {
            set({
              user: {
                ...currentUser,
                hasApiKey: false,
                apiProvider: undefined,
              },
              isLoading: false,
            });
          }
        } catch (error: any) {
          set({
            error: error.message || 'API Key删除失败',
            isLoading: false,
          });
          throw error;
        }
      },

      updateProfile: async (data) => {
        try {
          set({ isLoading: true, error: null });
          const { user } = await authAPI.updateProfile(data);
          set({ user, isLoading: false });
        } catch (error: any) {
          set({
            error: error.message || '资料更新失败',
            isLoading: false,
          });
          throw error;
        }
      },
    }),
    {
      name: 'auth-storage',
      partialize: (state) => ({
        user: state.user,
        token: state.token,
      }),
      // 防止token在存储时被意外修改
      merge: (persistedState, currentState) => {
        const typedPersistedState = persistedState as Partial<AuthState>;
        return {
          ...currentState,
          user: typedPersistedState.user || null,
          token: typedPersistedState.token || null,
        };
      },
    }
  )
);
