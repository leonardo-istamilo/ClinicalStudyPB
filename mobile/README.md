# ClinicalStudyPB — Aplicativo do participante

Aplicativo Expo/React Native do perfil `PARTICIPANTE`, integrado à API real na Release 2. Usa contas e dados fictícios. Web profissional e mobile compartilham a API, com experiências e armazenamento de sessão próprios. [Guia principal](../README.md) · [Contrato backend](../backend/README.md#referência-da-api)

## Estrutura e stack

- `src/app/index.tsx` é o login. `src/app/(participant)/` contém o layout e as abas Meus Estudos e Minhas Visitas.
- `src/auth/` mantém sessão, controle de perfil e guarda de rotas. `src/services/` contém configuração, armazenamento e clientes HTTP. `src/types/` descreve contratos.
- `src/components/` contém componentes de listas, ações e estados. A identificação Expo é **ClinicalStudyPB**, slug e scheme `clinicalstudypb`.
- `src/mocks/` e `mockAuth.ts` preservam fixtures e contexto de desenvolvimento/testes. A navegação autenticada consome respostas da API.

O [lockfile](package-lock.json) fixa Expo 58.0.16, Expo Router 58.0.24, SecureStore 58.0.3, React Native 0.88.0, React 19.3.0, React Native Web 0.21.4, TypeScript 6.0.3 e Jest 30.5.2. Use Node 24 com patch ≥24.3 e npm, além de Expo Go compatível com SDK 58. Para emulador, configure Android Studio, SDK/Platform Tools, AVD e ADB.

## Instalação e URL da API

Inicie o banco e a API pelo [guia principal](../README.md#4-instalação-e-execução-local). Em `mobile/`:

```powershell
Copy-Item .env.example .env.local
npm ci
npm start
```

No Linux use `cp .env.example .env.local`. Configure `EXPO_PUBLIC_API_URL` no `.env.local` ou no processo antes de iniciar Metro. O default é `http://localhost:8080`. O valor vai para o bundle, então use apenas URL pública de configuração.

| Cliente | URL de API dev |
|---|---|
| Expo Web (`npm run web`) | `http://localhost:8080`. Origem Expo Web normalmente `http://localhost:8081`, configure CORS conforme a origem real. |
| Android Emulator (`npm run android`) | `http://10.0.2.2:8080`. Abra o AVD antes de iniciar a execução. |
| Expo Go no telefone por LAN | `http://IP_DO_COMPUTADOR:8080`. Conecte computador e aparelho à mesma rede, permita as portas da API/Metro no firewall e abra o QR de `npm start -- --lan`. |
| Expo Go com `adb reverse` | `http://127.0.0.1:8080` em dev, ou `http://127.0.0.1:18080` na topologia de QA. |

Reinicie Metro após alterar a URL. Se necessário, `npm start -- --clear` limpa o cache. Em erro de rede, confira qual máquina é referida pela URL e se a porta da API está acessível ao cliente. O Swagger local ajuda a confirmar que a API iniciou.

## Sessão, proteção e fluxos

`POST /api/auth/login` valida e-mail/senha e `GET /api/auth/me` verifica o JWT e o perfil. O app só abre o portal com perfil participante. O [armazenamento](src/services/authStorage.ts) guarda token, tipo Bearer e expiração via SecureStore no nativo, ou `sessionStorage` no Expo Web. Na restauração, tokens expirados/inválidos são descartados e a API confirma a identidade. Logout limpa o armazenamento e substitui a rota protegida. Um 401 autenticado invalida a sessão. Falhas de rede/armazenamento, credenciais inválidas (401), acesso negado (403), ausência (404), conflito (409) e validações (400/422) têm feedback na entrada ou no contexto da ação.

| RF | Tela e comportamento | API |
|---|---|---|
| RF17 | **Meus Estudos** exibe as inclusões da conta, inclusive situação de retirada. Sem vínculo com uma inclusão, a lista fica vazia. | `GET /api/me/studies` |
| RF18 | **Minhas Visitas** organiza próximas e histórico, com situações, atualização ao retornar à aba e estados carregando, vazio, erro e nova tentativa. Visita que já passou pode permanecer no histórico com solicitação pendente visível. | `GET /api/me/visits` |
| RF19 | Em visita agendada futura, confirme presença ou solicite outro horário. A tela mostra confirmação, pedido pendente e decisão. Ao voltar à aba, o app consulta a agenda atualizada. | `POST /api/me/visits/{id}/confirmation`, `POST /api/me/visits/{id}/reschedule-requests`, `GET /api/me/reschedule-requests` |
| RF20 | Na tela de estudos, solicite retirada e acompanhe o pedido. Após rejeição, pode reenviar se ainda estiver ativo. Após efetivação, visitas realizadas permanecem no histórico e visitas ainda agendadas são canceladas. | `POST /api/participant/studies/{studyId}/withdrawal-requests`, `GET /api/participant/studies/{studyId}/withdrawal-requests/me` |

A conta fictícia do seed começa sem vínculo. Prepare o estudo, inclua um candidato e associe a conta pelo PUT do backend com credencial de coordenador do estudo. Depois crie visita futura caso queira exercitar RF18/RF19. [Roteiro de demonstração e payload](../README.md#5-demonstração-reproduzível)

## Android e ADB

Com cabo, habilite depuração USB, autorize o computador e confira `adb devices`. Para Wi-Fi, habilite depuração sem fio e use `adb pair IP:PORTA_DE_PAREAMENTO` e `adb connect IP:PORTA_DE_CONEXAO`. Use o serial mostrado por `adb devices` quando houver mais de um dispositivo.

```powershell
adb -s SERIAL reverse tcp:8081 tcp:8081
adb -s SERIAL reverse tcp:18080 tcp:18080
$env:EXPO_PUBLIC_API_URL='http://127.0.0.1:18080'
$env:NODE_OPTIONS='--dns-result-order=ipv4first'
npm start -- --localhost
```

Para dev com API em 8080, troque 18080 por 8080 nas duas pontas do redirecionamento e na URL. Abra `exp://127.0.0.1:8081` no Expo Go. Em Linux use `export` para as variáveis. Verifique login, estudos/visitas do participante, confirmação, reagendamento com decisão web, retirada com rejeição/reenvio e efetivação, histórico, relogin e troca de contas. Para a automação Android, use o [executor E2E web](../web/README.md#8-comandos-e-testes) com `QA_ANDROID=1`, `QA_ANDROID_SERIAL`, `QA_ADB` e `QA_ANDROID_TIME_ZONE` conforme o [roteiro R21](../docs/qa/r2-final/README.md#reprodução-e-fechamento). Mantenha o telefone desbloqueado e use apenas uma leitura UIAutomator por vez.

## Testes e evidências

```powershell
npm run test:ci -- --runInBand
npm run lint
npx --no-install tsc --noEmit
```

`npm test` inicia Jest em modo watch. O modo CI usa Jest com cobertura. Componentes/telas, armazenamento, sessão e API são testados com fixtures/mocks. A integração real é exercitada nas rodadas Playwright/ADB. A R21 registrou **98 testes em 14 suítes**, lint e tipos aprovados, além de **4 cenários e 24 verificações** no Galaxy A54 com Android 16, Expo Go 58.0.5 e API/PostgreSQL reais. A rodada usou ADB por Wi-Fi e portas redirecionadas. [Relatório R21](../docs/qa/r2-final/README.md) · [Resumo Android](../docs/qa/r2-final/android-summary.json) · [Capturas por RF](../releases/release2/evidencias-sprint4.md)

A validação integrada cobre o Android nas condições registradas. APK assinado e validação equivalente em dispositivo iOS ficam fora da evidência disponível. A [Task #3705](../docs/qa/sprint2-pendencias-2026-11-12/README.md) registra o Android demonstrativo antigo. [R16/R17](../docs/qa/README.md#registro-das-rodadas-e-fontes) preservam a integração Expo Web e suas correções. [R19/R20](../releases/release2/relatorio-qualidade-release2.md) registram os ensaios anteriores em emulador e dispositivo físico.
