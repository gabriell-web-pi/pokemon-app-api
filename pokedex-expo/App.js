import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator, FlatList, Pressable, ScrollView,
  StatusBar, StyleSheet, Text, TextInput, View, useWindowDimensions,
} from 'react-native';
import { SafeAreaProvider, SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { fetchAll, fetchTypeIds } from './src/api';
import { loadFavs, saveFavs } from './src/storage';
import { TYPE_COLOR, TYPE_PT, colors } from './src/theme';
import PokemonCard from './src/components/PokemonCard';
import DetailModal from './src/components/DetailModal';

const GAP = 12;

export default function App() {
  return (
    <SafeAreaProvider>
      <Main />
    </SafeAreaProvider>
  );
}

function Main() {
  const { width } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const [all, setAll] = useState([]);
  const [status, setStatus] = useState('loading'); // loading | ok | error
  const [query, setQuery] = useState('');
  const [type, setType] = useState(null);
  const [typeIds, setTypeIds] = useState(null);
  const [onlyFavs, setOnlyFavs] = useState(false);
  const [favs, setFavs] = useState(new Set());
  const [selected, setSelected] = useState(null);

  const load = useCallback(async () => {
    setStatus('loading');
    try { setAll(await fetchAll()); setStatus('ok'); } catch { setStatus('error'); }
  }, []);

  useEffect(() => { load(); loadFavs().then(setFavs); }, [load]);

  useEffect(() => {
    setTypeIds(null);
    if (!type) return;
    let alive = true;
    fetchTypeIds(type)
      .then((s) => alive && setTypeIds(s))
      .catch(() => alive && setTypeIds(new Set()));
    return () => { alive = false; };
  }, [type]);

  const toggleFav = useCallback((id) => {
    setFavs((prev) => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      saveFavs(next);
      return next;
    });
  }, []);

  const typeLoading = !!type && !typeIds;

  const data = useMemo(() => {
    const q = query.trim().toLowerCase().replace('#', '');
    return all.filter((p) =>
      (!typeIds || typeIds.has(p.id)) &&
      (!onlyFavs || favs.has(p.id)) &&
      (!q || p.name.includes(q) || String(p.id) === q.replace(/^0+/, '')));
  }, [all, typeIds, onlyFavs, favs, query]);

  const ids = useMemo(() => data.map((p) => p.id), [data]);
  const maxWidth = Math.min(width, 1100);
  const cols = Math.max(2, Math.floor((maxWidth - 16) / 160));
  const size = (maxWidth - 16 * 2 - GAP * (cols - 1)) / cols;

  return (
    <SafeAreaView style={styles.root} edges={['top', 'left', 'right']}>
      <StatusBar barStyle="light-content" />
      <View style={styles.header}>
        <View style={styles.bar}>
          <View style={styles.lens} />
          <Text style={styles.h1}>Pokédex</Text>
          <Pressable
            onPress={() => setOnlyFavs((v) => !v)}
            style={[styles.favBtn, onlyFavs && styles.favOn]}
            accessibilityState={{ selected: onlyFavs }}
          >
            <Text style={[styles.favText, onlyFavs && { color: colors.redDark }]}>♥ Favoritos</Text>
          </Pressable>
        </View>
        <TextInput
          value={query}
          onChangeText={setQuery}
          placeholder="Buscar por nome ou número"
          placeholderTextColor="#666"
          style={styles.search}
          autoCorrect={false}
          autoCapitalize="none"
        />
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 6 }}>
          {Object.keys(TYPE_PT).map((t) => (
            <Pressable key={t} onPress={() => setType(type === t ? null : t)} style={[styles.chip, type === t && styles.chipOn]}>
              <View style={[styles.dot, { backgroundColor: TYPE_COLOR[t] }]} />
              <Text style={[styles.chipText, type === t && { color: '#111' }]}>{TYPE_PT[t]}</Text>
            </Pressable>
          ))}
        </ScrollView>
      </View>

      <View style={styles.body}>
      {(status === 'loading' || (status === 'ok' && typeLoading)) && <ActivityIndicator color={colors.lcd} size="large" style={{ marginTop: 60 }} />}
      {status === 'error' && (
        <View style={styles.center}>
          <Text style={styles.mute}>Não foi possível carregar a PokéAPI. Verifique sua conexão.</Text>
          <Pressable onPress={load} style={styles.retry}><Text style={{ color: '#fff' }}>Tentar de novo</Text></Pressable>
        </View>
      )}
      {status === 'ok' && !typeLoading && (
        <FlatList
          key={cols}
          data={data}
          numColumns={cols}
          keyExtractor={(p) => String(p.id)}
          style={{ alignSelf: 'center', width: maxWidth }}
          contentContainerStyle={{ padding: 16, paddingBottom: 16 + insets.bottom, gap: GAP }}
          columnWrapperStyle={{ gap: GAP }}
          initialNumToRender={18}
          windowSize={7}
          ListHeaderComponent={<Text style={styles.mute}>{data.length} Pokémon</Text>}
          ListEmptyComponent={<Text style={[styles.mute, { textAlign: 'center', marginTop: 40 }]}>Nenhum Pokémon encontrado. Tente outro nome, número ou tipo.</Text>}
          renderItem={({ item }) => <PokemonCard item={item} size={size} fav={favs.has(item.id)} onPress={setSelected} />}
        />
      )}

      <DetailModal
        id={selected}
        ids={ids}
        fav={selected != null && favs.has(selected)}
        onToggleFav={toggleFav}
        onChange={setSelected}
        onClose={() => setSelected(null)}
      />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.red },
  body: { flex: 1, backgroundColor: colors.ink },
  header: { backgroundColor: colors.red, borderBottomColor: colors.redDark, borderBottomWidth: 4, padding: 12, gap: 10 },
  bar: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  lens: { width: 32, height: 32, borderRadius: 16, backgroundColor: '#2a8fd1', borderWidth: 3, borderColor: '#fff' },
  h1: { flex: 1, color: '#fff', fontSize: 24, fontWeight: '700' },
  favBtn: { backgroundColor: '#0003', borderColor: '#fff6', borderWidth: 2, borderRadius: 10, paddingVertical: 6, paddingHorizontal: 12 },
  favOn: { backgroundColor: '#fff' },
  favText: { color: '#fff', fontWeight: '600' },
  search: { backgroundColor: '#fff', borderRadius: 10, paddingHorizontal: 14, paddingVertical: 10, color: '#111' },
  chip: { flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: '#0003', borderRadius: 99, paddingVertical: 5, paddingHorizontal: 12 },
  chipOn: { backgroundColor: '#fff' },
  chipText: { color: '#fff', fontSize: 13 },
  dot: { width: 10, height: 10, borderRadius: 5 },
  mute: { color: colors.mute, fontSize: 14, marginBottom: 4 },
  center: { alignItems: 'center', marginTop: 60, padding: 20 },
  retry: { backgroundColor: colors.red, borderRadius: 10, paddingVertical: 10, paddingHorizontal: 18, marginTop: 12 },
});
