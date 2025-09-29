//AsyncStorage: React Native’s persistent key-value storage
import AsyncStorage from '@react-native-async-storage/async-storage';
import type { Article } from '../types/news';

//prefix for all cache keys → keeps your stored data organized and avoids conflicts with other AsyncStorage items.
const PREFIX = 'news:top-headlines:';

export type CachedPage = {
  page: number;
  timestamp: number; // ms when it was cached (used later for expiry logic, e.g., refresh after 10 min).
  totalResults: number;
  articles: Article[];
};

//Generates a unique key string for each page.
//Example: pageKey(2) → "news:top-headlines:page:2".
const pageKey = (page: number) => `${PREFIX}page:${page}`;

export async function getCachedPage(page: number): Promise<CachedPage | null> {
  try {
    const raw = await AsyncStorage.getItem(pageKey(page));
    return raw ? (JSON.parse(raw) as CachedPage) : null;
  } catch (e) {
    return null;
  }
}

//It’s Promise<...> because the function is async
export async function setCachedPage(value: CachedPage): Promise<void> {
  try {
    await AsyncStorage.setItem(pageKey(value.page), JSON.stringify(value));
  } catch {}
}

export async function clearAllCachedPages(): Promise<void> {
  try {
    const keys = await AsyncStorage.getAllKeys();
    const pageKeys = keys.filter(k => k.startsWith(PREFIX));
    if (pageKeys.length) await AsyncStorage.multiRemove(pageKeys);
  } catch {}
}
