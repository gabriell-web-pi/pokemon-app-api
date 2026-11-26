// Cliente da PokéAPI (https://pokeapi.co/docs/v2) com cache em memória
const API = 'https://pokeapi.co/api/v2';

export const artwork = (id) =>
  `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/${id}.png`;

export const idFromUrl = (url) => Number(url.split('/').filter(Boolean).pop());
export const pad = (n) => '#' + String(n).padStart(4, '0');
export const nice = (s) => s.replace(/-/g, ' ');

async function get(path) {
  const res = await fetch(`${API}${path}`);
  if (!res.ok) throw new Error(`PokéAPI ${res.status}`);
  return res.json();
}

const typeCache = {};
const detailCache = {};

export async function fetchAll() {
  const data = await get('/pokemon?limit=1025');
  return data.results.map((p) => ({ id: idFromUrl(p.url), name: p.name }));
}

export async function fetchTypeIds(type) {
  if (!typeCache[type]) {
    const data = await get(`/type/${type}`);
    typeCache[type] = new Set(data.pokemon.map((p) => idFromUrl(p.pokemon.url)));
  }
  return typeCache[type];
}

export async function fetchDetail(id) {
  if (!detailCache[id]) {
    const [pokemon, species] = await Promise.all([get(`/pokemon/${id}`), get(`/pokemon-species/${id}`)]);
    const flavor = species.flavor_text_entries.find((f) => f.language.name === 'en');
    detailCache[id] = { ...pokemon, flavor: flavor ? flavor.flavor_text.replace(/[\n\f]/g, ' ') : '' };
  }
  return detailCache[id];
}
