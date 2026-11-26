# Pokédex — Expo (iOS, Android e Web)

App em React Native + Expo que consome a [PokéAPI](https://pokeapi.co/docs/v2) (sem chave).

## Como criar o projeto
    npx create-expo-app@latest pokedex --template blank
    cd pokedex
    npx expo install @react-native-async-storage/async-storage

Depois copie para dentro da pasta `pokedex`, substituindo o que existir:
- `App.js`
- a pasta `src/`

(Se o template criado usar `App.tsx` ou `app/`, apague esses arquivos e deixe o `App.js` como ponto de entrada,
ou renomeie para `.tsx` e ajuste os imports.)

## Rodar
    npx expo start          # QR code: abra no app Expo Go (Android/iOS)
    npx expo start --web    # navegador (precisa de react-native-web e react-dom: npx expo install react-dom react-native-web)

## Gerar build / publicar
    npm i -g eas-cli
    eas build -p android    # .aab/.apk
    eas build -p ios
    npx expo export -p web  # pasta dist/ para Netlify, Vercel, etc.

## Estrutura
- `App.js` — tela principal: busca, filtro por tipo, favoritos, grade responsiva
- `src/api.js` — chamadas à PokéAPI com cache em memória
- `src/storage.js` — favoritos persistidos com AsyncStorage
- `src/theme.js` — cores, tipos e traduções
- `src/components/` — `PokemonCard` e `DetailModal`
