import AsyncStorage from '@react-native-async-storage/async-storage';

const KEY = 'pokedex:favs';

export async function loadFavs() {
  try { return new Set(JSON.parse((await AsyncStorage.getItem(KEY)) || '[]')); }
  catch { return new Set(); }
}

export async function saveFavs(set) {
  try { await AsyncStorage.setItem(KEY, JSON.stringify([...set])); } catch {}
}
