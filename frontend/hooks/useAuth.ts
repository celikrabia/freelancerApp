'use client';

import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface User {
  id: number;
  email: string;
  full_name: string;
  user_type: 'client' | 'freelancer' | 'admin';
  location?: string;
  bio?: string;
  is_verified?: boolean;
  is_admin?: boolean;
  created_at?: string;
}

interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (userData: RegisterData) => Promise<void>;
  logout: () => void;
  updateUser: (userData: Partial<User>) => void;
}

interface RegisterData {
  email: string;
  password: string;
  full_name: string;
  user_type: 'client' | 'freelancer';
  location?: string;
  bio?: string;
}

const useAuth = create<AuthState>()(
  persist(
    (set, get) => ({
      user: null,
      token: null,
      isAuthenticated: false,
      isLoading: false,

      login: async (email: string, password: string) => {
        set({ isLoading: true });
        try {
          console.log('Attempting login for:', email);
          
          const formData = new FormData();
          formData.append('username', email);
          formData.append('password', password);
          
          const response = await fetch(`http://127.0.0.1:8001/api/v1/auth/login`, {
            method: 'POST',
            body: formData,
          });

          console.log('Login response status:', response.status);

          if (!response.ok) {
            const errorData = await response.json().catch(() => ({}));
            console.error('Login error response:', errorData);
            throw new Error(errorData.detail || `Login failed: ${response.status}`);
          }

          const data = await response.json();
          console.log('Login success:', data);
          
          // Token'ı localStorage'a kaydet
          localStorage.setItem('token', data.access_token);
          
          set({
            user: data.user,
            token: data.access_token,
            isAuthenticated: true,
            isLoading: false,
          });
        } catch (error) {
          console.error('Login error:', error);
          set({ isLoading: false });
          throw error;
        }
      },

      register: async (userData: RegisterData) => {
        set({ isLoading: true });
        try {
          console.log('Sending registration data:', userData);
          
          const response = await fetch(`http://127.0.0.1:8001/api/v1/auth/register`, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify(userData),
          });

          console.log('Response status:', response.status);
          console.log('Response headers:', response.headers);

          if (!response.ok) {
            const errorData = await response.json().catch(() => ({}));
            console.error('Registration error response:', errorData);
            throw new Error(errorData.detail || `Registration failed: ${response.status}`);
          }

          const data = await response.json();
          console.log('Registration success:', data);
          
          // Registration başarılı ama otomatik login yapmıyoruz
          set({ isLoading: false });
        } catch (error) {
          console.error('Registration error:', error);
          set({ isLoading: false });
          throw error;
        }
      },

      logout: () => {
        // Token'ı localStorage'dan sil
        localStorage.removeItem('token');
        
        set({
          user: null,
          token: null,
          isAuthenticated: false,
          isLoading: false,
        });
      },

      updateUser: (userData: Partial<User>) => {
        const currentUser = get().user;
        if (currentUser) {
          set({
            user: { ...currentUser, ...userData },
          });
        }
      },
    }),
    {
      name: 'auth-storage',
      partialize: (state) => ({
        user: state.user,
        token: state.token,
        isAuthenticated: state.isAuthenticated,
      }),
    }
  )
);

export default useAuth; 