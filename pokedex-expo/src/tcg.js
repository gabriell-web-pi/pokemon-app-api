
const API = 'https://api.pokemontcg.io/v2';

const cache = {};

export async function fetchCards(dex) {
  if (cache[dex]) return cache[dex];

  const params = new URLSearchParams({
    q: `nationalPokedexNumbers:${dex}`,
    orderBy: '-set.releaseDate',
    pageSize: '30',
    select: 'id,name,number,rarity,images,set',
  });

  // a API é gratuita e às vezes lenta: limita a espera
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 20000);
  try {
    const res = await fetch(`${API}/cards?${params.toString()}`, { signal: ctrl.signal });
    if (res.status === 429) throw new Error('rate');
    if (!res.ok) throw new Error(`TCG ${res.status}`);
    const json = await res.json();
    cache[dex] = { cards: json.data || [], total: json.totalCount ?? (json.data || []).length };
    return cache[dex];
  } finally {
    clearTimeout(timer);
  }
}