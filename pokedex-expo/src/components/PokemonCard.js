import React, { memo } from 'react';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { artwork, nice, pad } from '../api';
import { colors } from '../theme';

function PokemonCard({ item, size, fav, onPress }) {
  return (
    <Pressable
      onPress={() => onPress(item.id)}
      accessibilityRole="button"
      accessibilityLabel={`${nice(item.name)}, ${pad(item.id)}`}
      style={({ pressed }) => [styles.card, { width: size }, pressed && styles.pressed]}
    >
      {fav && <Text style={styles.heart}>♥</Text>}
      <Image source={{ uri: artwork(item.id) }} style={{ width: size - 24, height: size - 24 }} resizeMode="contain" />
      <Text style={styles.num}>{pad(item.id)}</Text>
      <Text style={styles.name} numberOfLines={1}>{nice(item.name)}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: { backgroundColor: colors.panel, borderColor: colors.panel2, borderWidth: 2, borderRadius: 14, padding: 10, alignItems: 'center' },
  pressed: { borderColor: colors.lcd, transform: [{ scale: 0.97 }] },
  heart: { position: 'absolute', top: 6, right: 9, color: colors.red, fontSize: 16, zIndex: 1 },
  num: { color: colors.mute, fontSize: 12, marginTop: 4 },
  name: { color: colors.text, fontWeight: '700', fontSize: 15, textTransform: 'capitalize' },
});

export default memo(PokemonCard);
