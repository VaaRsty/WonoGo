import 'react-native-url-polyfill/auto';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://dwfoyiatpnnsxtexwbjc.supabase.co';
const supabaseAnonKey = 'sb_publishable_VeQ0RxfYndg3AVRhOKFeCQ_MMmYcrLW';

// Fallback in-memory storage to prevent crash on web or unbuilt environments
const customStorage = {
  getItem: async (key) => {
    try {
      return await AsyncStorage.getItem(key);
    } catch (e) {
      console.warn("[supabase] AsyncStorage.getItem failed, using memory fallback:", e.message);
      if (!global.supabaseMemoryStorage) global.supabaseMemoryStorage = {};
      return global.supabaseMemoryStorage[key] || null;
    }
  },
  setItem: async (key, value) => {
    try {
      await AsyncStorage.setItem(key, value);
    } catch (e) {
      console.warn("[supabase] AsyncStorage.setItem failed, using memory fallback:", e.message);
      if (!global.supabaseMemoryStorage) global.supabaseMemoryStorage = {};
      global.supabaseMemoryStorage[key] = value;
    }
  },
  removeItem: async (key) => {
    try {
      await AsyncStorage.removeItem(key);
    } catch (e) {
      console.warn("[supabase] AsyncStorage.removeItem failed, using memory fallback:", e.message);
      if (global.supabaseMemoryStorage) {
        delete global.supabaseMemoryStorage[key];
      }
    }
  },
};

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    storage: customStorage,
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: false,
  },
});

export default supabase;
