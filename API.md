# APIs do projeto

O app usa duas APIs públicas e gratuitas. As duas funcionam **sem chave** e sem servidor próprio.

| API | Para que serve | Arquivo |
|---|---|---|
| [PokéAPI](https://pokeapi.co/docs/v2) | Lista, tipos e detalhes dos Pokémon | `src/api.js` |
| [Pokémon TCG API](https://docs.pokemontcg.io) | Cartas de cada Pokémon | `src/tcg.js` |

---

## 1. PokéAPI

Base: `https://pokeapi.co/api/v2`

| Função | Requisição | Uso no app |
|---|---|---|
| `fetchAll()` | `GET /pokemon?limit=1025` | Lista completa na abertura (id e nome) |
| `fetchTypeIds(tipo)` | `GET /type/{tipo}` | Filtro por tipo (fogo, água etc.) |
| `fetchDetail(id)` | `GET /pokemon/{id}` e `GET /pokemon-species/{id}` | Tela de detalhes: tipos, altura, peso, habilidade, status e descrição |

Imagens, vindas do repositório de sprites da PokéAPI no GitHub:

`https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/{id}.png`

Detalhes:
- **Lista:** o limite de 1025 cobre os Pokémon de número 1 a 1025 da Pokédex nacional. As formas alternativas ficam de fora.
- **Cache:** tipos e detalhes ficam em memória, então cada consulta é feita uma vez por sessão.
- **Idioma:** a descrição vem em inglês, porque a PokéAPI não tem esse texto em português. O resto da interface está em português.
- **Erros:** se a resposta não for bem-sucedida, a função lança o erro `PokéAPI {status}` e o app mostra a mensagem de falha.
- **Limites:** não há cota fixa, mas a PokéAPI pede que os apps usem cache e evitem excesso de requisições.

---

## 2. Pokémon TCG API

Base: `https://api.pokemontcg.io/v2`

| Função | Requisição | Uso no app |
|---|---|---|
| `fetchCards(dex)` | `GET /cards?q=nationalPokedexNumbers:{dex}&orderBy=-set.releaseDate&pageSize=30&select=id,name,number,rarity,images,set` | Seção "Cartas do Pokémon TCG" no detalhe (`src/components/TcgCards.js`) |

Como funciona:
- O número usado na busca é o mesmo número do Pokémon na Pokédex nacional.
- Traz até 30 cartas, das mais recentes para as mais antigas. O parâmetro `select` reduz o tamanho da resposta.
- Cada carta usa `images.small` na faixa e `images.large` na visualização ampliada.
- A consulta só acontece quando o usuário toca em "Ver cartas", para economizar a cota diária.
- Há cache em memória e limite de espera de 20 segundos.

Limites (sem chave): **1.000 requisições por dia e 30 por minuto**.

Erros tratados no app:

| Situação | O que o usuário vê |
|---|---|
| Resposta 429 (limite atingido) | "Limite de consultas da API de cartas atingido. Tente de novo mais tarde." |
| Outro erro, lentidão ou API fora do ar | "Não foi possível carregar as cartas..." com botão "Tentar de novo" |
| Pokémon sem cartas | "Nenhuma carta encontrada para este Pokémon." |

---

## Aviso sobre marcas

Nomes, imagens e cartas de Pokémon pertencem à Nintendo, Creatures e Game Freak. Para publicar nas lojas (Apple e Google), há risco de recusa por uso de marca. Na web, o risco é menor.