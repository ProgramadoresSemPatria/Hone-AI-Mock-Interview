# Hone Mobile

App nativo (Expo, TypeScript) que embrulha o PWA "Hone - AI Mock Interview" em uma WebView.
O user agent inclui `HoneApp/<versão>` para o web app esconder a UI de instalação do PWA.

## Rodar localmente

```bash
npm install
npx expo start
```

Funciona no Expo Go (não há módulos nativos além do SDK).

## Build com EAS

```bash
npx eas-cli login
npx eas-cli init            # gera o projectId (ou defina EAS_PROJECT_ID)
npx eas-cli build -p android --profile preview   # APK interno
npx eas-cli build -p android --profile production
npx eas-cli build -p ios --profile production
```

## Submissão

```bash
npx eas-cli submit -p android --profile production   # requer secrets/play-service-account.json
npx eas-cli submit -p ios --profile production
```

O diretório `secrets/` e arquivos de credenciais são ignorados pelo git.

## Variáveis de ambiente

- `EXPO_PUBLIC_WEB_URL`: URL inicial da WebView (padrão: produção).
- `EAS_PROJECT_ID`: id do projeto EAS (alternativa ao `eas init`).

## Atenção

O bundle id / package (`com.borderlesscoding.hone`) é permanente após o primeiro upload nas lojas.
