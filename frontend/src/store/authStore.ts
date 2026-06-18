import { create } from 'zustand';

interface User {
  id: string;
  username: string;
  name: string;
  email: string;
  role: string;
}

interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  login: (user: User, token: string) => void;
  logout: () => void;
}

const storedUser = localStorage.getItem('ckb_user');
const storedToken = localStorage.getItem('ckb_token');

export const useAuthStore = create<AuthState>((set) => ({
  user: storedUser ? JSON.parse(storedUser) : null,
  token: storedToken,
  isAuthenticated: !!storedToken,

  login: (user, token) => {
    localStorage.setItem('ckb_user', JSON.stringify(user));
    localStorage.setItem('ckb_token', token);
    set({ user, token, isAuthenticated: true });
  },

  logout: () => {
    localStorage.removeItem('ckb_user');
    localStorage.removeItem('ckb_token');
    set({ user: null, token: null, isAuthenticated: false });
  },
}));
