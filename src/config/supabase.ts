import { createClient } from '@supabase/supabase-js';
import * as SecureStore from 'expo-secure-store';
import { ENV } from './env';

const ExpoSecureStorage = {
  getItem: async (key: string) => {
    try {
      return await SecureStore.getItemAsync(key);
    } catch (e) {
      console.error('[SecureStore] Error reading:', e);
      return null;
    }
  },
  setItem: async (key: string, value: string) => {
    try {
      await SecureStore.setItemAsync(key, value);
    } catch (e) {
      console.error('[SecureStore] Error saving:', e);
    }
  },
  removeItem: async (key: string) => {
    try {
      await SecureStore.deleteItemAsync(key);
    } catch (e) {
      console.error('[SecureStore] Error removing:', e);
    }
  },
};

export const supabase = createClient(ENV.SUPABASE_URL, ENV.SUPABASE_ANON_KEY, {
  auth: {
    storage: ExpoSecureStorage,
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: false,
  },
});

export const TABLES = {
  PERFILES: 'perfiles',
  PLANES_MOVILES: 'planes_moviles',
  CONTRATACIONES: 'contrataciones',
  MENSAJES_CHAT: 'mensajes_chat',
} as const;

export const STORAGE_BUCKETS = {
  PLANES_IMAGENES: 'planes-imagenes',
} as const;