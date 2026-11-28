import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Image, Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaProvider, useSafeAreaInsets } from 'react-native-safe-area-context';
import { artwork, fetchDetail, nice, pad } from '../api';
import TcgCards from './TcgCards';
import { STAT_PT, TYPE_COLOR, TYPE_PT, colors } from '../theme';

export default function DetailModal(props) {
  return (
    <Modal visible={props.id != null} animationType="slide" onRequestClose={props.onClose} transparent statusBarTranslucent>
      <SafeAreaProvider>
        <Sheet {...props} />
      </SafeAreaProvider>
    </Modal>
  );
}

function Sheet({ id, ids, fav, onToggleFav, onChange, onClose }) {
  const insets = useSafeAreaInsets();
  const [data, setData] = useState(null);
  const [error, setError] = useState(false);

  useEffect(() => {
    if (id == null) return;
    let alive = true;
    setData(null); setError(false);
    fetchDetail(id).then((d) => alive && setData(d)).catch(() => alive && setError(true));
    return () => { alive = false; };
  }, [id]);

  const idx = ids.indexOf(id);
  const prev = idx > 0 ? ids[idx - 1] : null;
  const next = idx >= 0 && idx < ids.length - 1 ? ids[idx + 1] : null;

  return (
    <View style={styles.backdrop}>
        <View style={styles.sheet}>
          <View style={[styles.top, { paddingTop: 14 + insets.top }]}>
            <View>
              <Text style={styles.small}>{id != null ? pad(id) : ''}</Text>
              <Text style={styles.title}>{data ? nice(data.name) : '…'}</Text>
            </View>
            <View style={styles.row}>
              <Pressable style={styles.ib} onPress={() => onToggleFav(id)} accessibilityLabel="Favoritar">
                <Text style={styles.ibText}>{fav ? '♥' : '♡'}</Text>
              </Pressable>
              <Pressable style={styles.ib} onPress={onClose} accessibilityLabel="Fechar">
                <Text style={styles.ibText}>✕</Text>
              </Pressable>
            </View>
          </View>

          {error ? (
            <Text style={styles.msg}>Erro ao carregar os detalhes. Verifique sua conexão.</Text>
          ) : !data ? (
            <ActivityIndicator color={colors.lcd} style={{ margin: 40 }} />
          ) : (
            <ScrollView contentContainerStyle={{ padding: 14, paddingBottom: 14 + insets.bottom }}>
              <View style={styles.screen}>
                <Image source={{ uri: artwork(data.id) }} style={styles.art} resizeMode="contain" />
              </View>
              <View style={styles.types}>
                {data.types.map((t) => (
                  <Text key={t.type.name} style={[styles.tag, { backgroundColor: TYPE_COLOR[t.type.name] }]}>
                    {TYPE_PT[t.type.name]}
                  </Text>
                ))}
              </View>
              {!!data.flavor && <Text style={styles.flavor}>{data.flavor}</Text>}
              <View style={styles.facts}>
                <Fact value={`${(data.height / 10).toFixed(1)} m`} label="Altura" />
                <Fact value={`${(data.weight / 10).toFixed(1)} kg`} label="Peso" />
                <Fact value={nice(data.abilities[0].ability.name)} label="Habilidade" />
              </View>
              {data.stats.map((s) => (
                <View key={s.stat.name} style={styles.stat}>
                  <Text style={styles.statName}>{STAT_PT[s.stat.name]}</Text>
                  <Text style={styles.statVal}>{s.base_stat}</Text>
                  <View style={styles.bg}><View style={[styles.fg, { width: `${Math.min(100, s.base_stat / 1.8)}%` }]} /></View>
                </View>
              ))}
              <TcgCards key={data.id} dex={data.id} />
              <View style={styles.nav}>
                <Pressable disabled={prev == null} onPress={() => onChange(prev)} style={[styles.navBtn, prev == null && styles.off]}>
                  <Text style={styles.navText}>‹ Anterior</Text>
                </Pressable>
                <Pressable disabled={next == null} onPress={() => onChange(next)} style={[styles.navBtn, next == null && styles.off]}>
                  <Text style={styles.navText}>Próximo ›</Text>
                </Pressable>
              </View>
            </ScrollView>
          )}
        </View>
    </View>
  );
}

const Fact = ({ value, label }) => (
  <View style={styles.fact}>
    <Text style={styles.factVal} numberOfLines={1}>{value}</Text>
    <Text style={styles.factLabel}>{label}</Text>
  </View>
);

const styles = StyleSheet.create({
  backdrop: { flex: 1, backgroundColor: '#000a', justifyContent: 'center', alignItems: 'center' },
  sheet: { flex: 1, width: '100%', maxWidth: 520, backgroundColor: colors.panel, overflow: 'hidden' },
  top: { backgroundColor: colors.red, padding: 14, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  small: { color: '#ffe', fontSize: 12 },
  title: { color: '#fff', fontSize: 22, fontWeight: '700', textTransform: 'capitalize' },
  row: { flexDirection: 'row', gap: 8 },
  ib: { backgroundColor: '#0003', width: 40, height: 40, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  ibText: { color: '#fff', fontSize: 18 },
  msg: { color: colors.mute, textAlign: 'center', margin: 40 },
  screen: { backgroundColor: '#0b1f1a', borderColor: '#000', borderWidth: 3, borderRadius: 12, padding: 10, alignItems: 'center' },
  art: { width: 220, height: 220 },
  types: { flexDirection: 'row', justifyContent: 'center', gap: 8, marginVertical: 12 },
  tag: { color: '#111', fontWeight: '700', borderRadius: 99, paddingVertical: 3, paddingHorizontal: 14, overflow: 'hidden' },
  flavor: { color: colors.lcd, backgroundColor: '#0b1f1a', borderRadius: 10, padding: 12, lineHeight: 21, marginBottom: 14 },
  facts: { flexDirection: 'row', gap: 8, marginBottom: 14 },
  fact: { flex: 1, backgroundColor: colors.panel2, borderRadius: 10, padding: 8, alignItems: 'center' },
  factVal: { color: colors.text, fontWeight: '700', textTransform: 'capitalize' },
  factLabel: { color: colors.mute, fontSize: 12 },
  stat: { flexDirection: 'row', alignItems: 'center', gap: 8, marginVertical: 5 },
  statName: { width: 90, color: colors.text, fontSize: 13 },
  statVal: { width: 32, color: colors.text, fontWeight: '700' },
  bg: { flex: 1, height: 8, backgroundColor: colors.ink, borderRadius: 9, overflow: 'hidden' },
  fg: { height: '100%', backgroundColor: colors.lcd, borderRadius: 9 },
  nav: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 18 },
  navBtn: { backgroundColor: colors.panel2, borderRadius: 10, paddingVertical: 10, paddingHorizontal: 16 },
  navText: { color: colors.text },
  off: { opacity: 0.3 },
});