import React, { useState } from 'react';
import { ActivityIndicator, Image, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { fetchCards } from '../tcg';
import { colors } from '../theme';

// Cartas do Pokémon TCG. Só consulta a API quando o usuário toca no botão (poupa a cota diária).
export default function TcgCards({ dex }) {
  const [state, setState] = useState('idle'); // idle | loading | ok | error | rate
  const [result, setResult] = useState(null);
  const [sel, setSel] = useState(null);

  const load = async () => {
    setState('loading');
    try {
      setResult(await fetchCards(dex));
      setState('ok');
    } catch (e) {
      setState(e && e.message === 'rate' ? 'rate' : 'error');
    }
  };

  const open = result && result.cards.find((c) => c.id === sel);

  return (
    <View style={styles.box}>
      <Text style={styles.title}>Cartas do Pokémon TCG</Text>

      {state === 'idle' && (
        <Pressable onPress={load} style={styles.btn} accessibilityRole="button">
          <Text style={styles.btnText}>Ver cartas</Text>
        </Pressable>
      )}

      {state === 'loading' && <ActivityIndicator color={colors.lcd} style={{ margin: 20 }} />}

      {(state === 'error' || state === 'rate') && (
        <View>
          <Text style={styles.msg}>
            {state === 'rate'
              ? 'Limite de consultas da API de cartas atingido. Tente de novo mais tarde.'
              : 'Não foi possível carregar as cartas. A API pode estar lenta ou fora do ar.'}
          </Text>
          <Pressable onPress={load} style={styles.btn}><Text style={styles.btnText}>Tentar de novo</Text></Pressable>
        </View>
      )}

      {state === 'ok' && result.cards.length === 0 && (
        <Text style={styles.msg}>Nenhuma carta encontrada para este Pokémon.</Text>
      )}

      {state === 'ok' && result.cards.length > 0 && (
        <>
          <Text style={styles.count}>
            {result.total > result.cards.length
              ? `Mostrando ${result.cards.length} de ${result.total} cartas (as mais recentes)`
              : `${result.total} ${result.total === 1 ? 'carta' : 'cartas'}`}
          </Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 10 }}>
            {result.cards.map((c) => (
              <Pressable
                key={c.id}
                onPress={() => setSel(sel === c.id ? null : c.id)}
                style={[styles.card, sel === c.id && styles.cardOn]}
                accessibilityLabel={`${c.name}, ${c.set?.name || ''}`}
              >
                <Image source={{ uri: c.images?.small }} style={styles.thumb} resizeMode="contain" />
                <Text style={styles.setName} numberOfLines={1}>{c.set?.name}</Text>
              </Pressable>
            ))}
          </ScrollView>

          {open && (
            <View style={styles.preview}>
              <Image source={{ uri: open.images?.large || open.images?.small }} style={styles.large} resizeMode="contain" />
              <Text style={styles.caption}>
                {open.name} · {open.set?.name} · #{open.number}
                {open.rarity ? ` · ${open.rarity}` : ''}
              </Text>
            </View>
          )}
          <Text style={styles.credit}>Dados: pokemontcg.io</Text>
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  box: { marginTop: 18 },
  title: { color: colors.text, fontWeight: '700', fontSize: 16, marginBottom: 8 },
  btn: { backgroundColor: colors.panel2, borderRadius: 10, paddingVertical: 10, paddingHorizontal: 16, alignSelf: 'flex-start' },
  btnText: { color: colors.text },
  msg: { color: colors.mute, marginBottom: 10 },
  count: { color: colors.mute, fontSize: 12, marginBottom: 8 },
  card: { width: 110, alignItems: 'center', borderRadius: 8, borderWidth: 2, borderColor: 'transparent', padding: 2 },
  cardOn: { borderColor: colors.lcd },
  thumb: { width: 106, height: 148 },
  setName: { color: colors.mute, fontSize: 11, marginTop: 2, width: 106, textAlign: 'center' },
  preview: { marginTop: 12, alignItems: 'center' },
  large: { width: 245, height: 342 },
  caption: { color: colors.text, fontSize: 13, marginTop: 6, textAlign: 'center' },
  credit: { color: colors.mute, fontSize: 11, marginTop: 10 },
});