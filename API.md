# PokéAPI

O app usa a [PokéAPI](https://pokeapi.co/docs/v2) para buscar os dados dos Pokémon. Ela é pública e gratuita, não precisa de chave nem de cadastro, e o app não depende de servidor próprio.

Base: `https://pokeapi.co/api/v2`
Arquivo do cliente: `src/api.js`

## Requisições

| Função | Requisição | Uso no app |
|---|---|---|
| `fetchAll()` | `GET /pokemon?limit=1025` | Lista completa na abertura (id e nome) |
| `fetchTypeIds(tipo)` | `GET /type/{tipo}` | Filtro por tipo (fogo, água etc.) |
| `fetchDetail(id)` | `GET /pokemon/{id}` e `GET /pokemon-species/{id}` | Tela de detalhes: tipos, altura, peso, habilidade, status e descrição |

## Imagens

As figuras vêm do repositório de sprites da PokéAPI no GitHub:

`https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/{id}.png`

## Detalhes importantes

- **Lista:** o limite de 1025 cobre os Pokémon de número 1 a 1025 da Pokédex nacional. As formas alternativas ficam de fora.
- **Cache:** tipos e detalhes ficam guardados em memória, então cada consulta é feita uma vez por sessão.
- **Idioma:** a descrição vem em inglês, porque a PokéAPI não tem esse texto em português. O resto da interface está em português.
- **Erros:** se a resposta não for bem-sucedida, a função lança o erro `PokéAPI {status}` e o app mostra a mensagem de falha.
- **Limites:** não há chave nem cota fixa, mas a PokéAPI pede que os apps usem cache e evitem excesso de requisições.
- **Internet:** o app precisa de conexão para carregar a lista e as imagens.
