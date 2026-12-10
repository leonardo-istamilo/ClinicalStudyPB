# ClinicalStudyPB — Módulo Mobile (Portal do Participante)

Aplicativo mobile do sistema **ClinicalStudyPB**, desenvolvido para permitir que participantes de estudos clínicos acompanhem seus estudos e suas visitas por meio de uma interface simples, organizada e intuitiva.

O módulo utiliza **React Native, Expo, Expo Router e TypeScript**.

O aplicativo possui autenticação contra a API, proteção da área do participante e telas de estudos e visitas. **Estado verificado em 03/12/2026:** no Android/iOS, a sessão usa Expo SecureStore; no Expo Web, usa `sessionStorage`, que não oferece a mesma proteção do armazenamento nativo. Meus Estudos e Minhas Visitas consultam as APIs do participante com o token da sessão. Ver [Release 2](../releases/release2/README.md).

Na [rodada R17](../docs/qa/sprint4-mobile-pr89-correcao-2026-12-03/README.md), foram corrigidos o encerramento de sessão após 401, a atualização de visitas ao retornar à aba e a apresentação de solicitações no histórico. Os resultados anteriores e as três reprovações estão preservados na [R16](../docs/qa/sprint4-mobile-pr89-2026-12-03/README.md).

## Estado consolidado — Release 2 / Sprint 4

O portal integra RF17/RF18 (estudos e visitas), RF19 (confirmação e reagendamento) e RF20 (retirada voluntária, rejeição e reenvio). R21 registrou 98 testes Jest e quatro cenários Android físico aprovados no Galaxy A54 com Expo Go. Isso não comprova iOS nem APK de produção assinado. Configure a URL alcançável da API e use dados fictícios.

Fonte: [QA R21 de 10/12/2026](../docs/qa/r2-final/README.md). As seções anteriores à rodada R21 mantêm valor histórico; o aceite final depende da CI do commit definitivo.

## Sumário

1. [Tecnologias Utilizadas](#tecnologias-utilizadas)
2. [Funcionalidades Implementadas](#funcionalidades-implementadas)
3. [Estrutura do Projeto](#estrutura-do-projeto)
4. [Pré-requisitos](#pré-requisitos)
5. [Instalação e Execução](#instalação-e-execução)
6. [Configuração da API](#configuração-da-api)
7. [Contrato de autenticação](#contrato-de-autenticação)
8. [Sessão e logout](#sessão-e-logout)
9. [Testes Automatizados](#testes-automatizados)
10. [Testes Manuais](#testes-manuais)
11. [Padronização Visual](#padronização-visual)
12. [Integração com o Backend](#integração-com-o-backend)
13. [Entregas Realizadas](#entregas-realizadas)
14. [Limitações e Próximos Passos](#limitações-e-próximos-passos)

---

## Tecnologias Utilizadas

O módulo mobile utiliza as seguintes tecnologias:

| Tecnologia | Versão / Finalidade |
|---|---|
| React Native | 0.88.0 — Desenvolvimento da interface mobile |
| React | 19.3.0 — Construção de componentes |
| Expo | SDK 58 — Ambiente de desenvolvimento e execução |
| Expo Router | Navegação baseada em arquivos |
| Expo SecureStore | Armazenamento protegido da sessão em Android/iOS |
| TypeScript | Tipagem estática e organização do código |
| Jest | Execução dos testes automatizados |
| React Native Testing Library | 14.1.0 — Testes de componentes e interações |

O aplicativo também pode ser executado no navegador durante o desenvolvimento utilizando o **Expo Web**.

---

## Funcionalidades Implementadas

### 1. Login do participante

A tela inicial disponibiliza um formulário de autenticação com campos de e-mail e senha.

**Funcionalidades disponíveis:**

- Validação de preenchimento obrigatório.
- Validação do formato do e-mail.
- Autenticação por `POST /api/auth/login` e confirmação da sessão restaurada por `GET /api/auth/me`.
- Tratamento de credenciais inválidas, erros HTTP e falhas de rede.
- Indicador de carregamento durante a tentativa de login.
- Bloqueio de novas tentativas enquanto a autenticação está em processamento.
- Navegação para **Meus Estudos** após autenticação bem-sucedida.
- Proteção das rotas do participante e logout que remove a sessão.

Os serviços e o estado de sessão estão em:

- `src/services/authApi.ts`
- `src/services/authStorage.ts`
- `src/auth/AuthContext.tsx`

### 2. Meus Estudos

Tela responsável por apresentar os estudos clínicos associados ao participante.

**Funcionalidades disponíveis:**

- Consulta autenticada a `GET /api/me/studies`, restrita pelo backend ao participante do token.
- Exibição de título, objetivo, status e período retornados pelo backend.
- Indicação de participação encerrada quando `withdrawn=true`.
- Solicitação de retirada voluntária com confirmação, justificativa opcional e atualização da situação após processamento pela equipe.
- Componente reutilizável para representação dos estudos.
- Tratamento de carregamento, lista vazia e erros HTTP/rede.
- Opção de tentar novamente em situações de erro.
- Navegação entre as telas do participante.
- Saída da conta para retornar ao login.

**Arquivos principais:**

- `src/app/(participant)/studies.tsx`
- `src/services/participantApi.ts`
- `src/components/StudyCard.tsx`
- `src/components/StudyList.tsx`
- `src/types/study.ts`

O endpoint retorna uma lista vazia quando o participante não possui vínculos. Os status `PLANEJAMENTO`, `RECRUTAMENTO`, `EXECUCAO` e `ENCERRADO` são apresentados em português; a API não retorna responsável pelo estudo.

### 3. Minhas Visitas

Tela destinada ao acompanhamento das visitas previstas e do histórico de visitas do participante.

**Funcionalidades disponíveis:**

- Consulta autenticada a `GET /api/me/visits`, que retorna `upcoming` e `history` já separados.
- Exibição do nome da visita, data/horário local, estudo e situação.
- Apresentação dos status `AGENDADA`, `REALIZADA`, `AUSENTE` e `CANCELADA` em português.
- Organização visual das visitas em cartões.
- Estados de carregamento, listas sem itens, lista completamente vazia e erros HTTP/rede.
- Opção de tentar novamente após falha.
- Navegação por abas.
- Consulta atualizada a cada foco da aba, descartando respostas da consulta anterior após sair da tela.
- Confirmação de presença e solicitação de reagendamento das próximas visitas elegíveis.
- Situação do reagendamento nas próximas visitas e no histórico; o histórico não disponibiliza ações de confirmação ou novo pedido.

**Arquivos principais:**

- `src/app/(participant)/visits.tsx`
- `src/services/participantApi.ts`
- `src/components/VisitCard.tsx`
- `src/components/VisitList.tsx`
- `src/types/visit.ts`

O endpoint identifica o participante pelo token; o mobile consulta todas as visitas sem enviar identificadores de usuário ou filtros de estudo.

### 4. Estados de interface

O módulo possui um componente reutilizável para apresentar diferentes estados das telas.

Arquivo:

`src/components/ScreenState.tsx`

Os estados implementados incluem:

- **Carregamento:** informa que uma operação está em andamento.
- **Vazio:** informa que não existem dados disponíveis.
- **Erro:** apresenta uma mensagem de falha e permite nova tentativa.
- **Sucesso:** apresenta o conteúdo carregado.

Nas telas de estudos e visitas, os estados podem ser simulados durante o desenvolvimento para facilitar a validação da interface.

---

## Estrutura do Projeto

A estrutura principal do módulo mobile está organizada da seguinte forma:

```text
mobile/
├── __tests__/
│   ├── LoginScreen.test.tsx
│   ├── StudyComponents.test.tsx
│   ├── VisitComponents.test.tsx
│   └── ScreenState.test.tsx
│
├── src/
│   ├── app/
│   │   ├── _layout.tsx
│   │   ├── index.tsx
│   │   └── (participant)/
│   │       ├── _layout.tsx
│   │       ├── studies.tsx
│   │       └── visits.tsx
│   │
│   ├── auth/
│   │   ├── AuthContext.tsx
│   │   └── ParticipantRouteGuard.tsx
│   │
│   ├── components/
│   │   ├── ScreenState.tsx
│   │   ├── StudyCard.tsx
│   │   ├── StudyList.tsx
│   │   ├── VisitCard.tsx
│   │   └── VisitList.tsx
│   │
│   ├── mocks/
│   │   ├── studies.ts
│   │   └── visits.ts
│   │
│   ├── services/
│   │   ├── apiClient.ts
│   │   ├── apiErrors.ts
│   │   ├── authApi.ts
│   │   ├── authStorage.ts
│   │   └── mockAuth.ts
│   │
│   ├── types/
│   │   ├── study.ts
│   │   └── visit.ts
│   │
│   └── theme.ts
│
├── package.json
├── tsconfig.json
└── README.md
```

### Organização dos diretórios

| Diretório | Responsabilidade |
|---|---|
| `src/app` | Rotas e telas do aplicativo |
| `src/app/(participant)` | Telas e navegação da área do participante |
| `src/components` | Componentes visuais reutilizáveis |
| `src/mocks` | Dados simulados para desenvolvimento |
| `src/services` | Serviços e regras de comunicação/autenticação |
| `src/types` | Definições de tipos TypeScript |
| `__tests__` | Testes automatizados |

O projeto utiliza o **Expo Router**, no qual os arquivos dentro de `src/app` representam as rotas da aplicação.

---

## Pré-requisitos

Antes de executar o projeto, é necessário possuir:

- Node.js instalado, preferencialmente em uma versão LTS compatível com o Expo SDK utilizado.
- npm instalado.
- Git para gerenciamento do repositório.
- Um editor de código, como Visual Studio Code.

Para execução em dispositivos móveis, também é necessário configurar um ambiente compatível com Android ou iOS.

**Observação:** dependendo da versão do Expo e do React Native, o uso do Expo Go pode estar sujeito à compatibilidade do SDK. Quando necessário, utilize um development build ou emulador configurado.

---

## Instalação e Execução

### 1. Acessar o diretório mobile

A partir da raiz do repositório:

```bash
cd mobile
```

### 2. Instalar as dependências

```bash
npm install
```

### 3. Iniciar o Expo

```bash
npx expo start
```

O terminal apresentará as opções disponíveis para execução do aplicativo.

### 4. Executar no navegador

Para iniciar diretamente a versão web:

```bash
npx expo start --web
```

Abra o endereço informado no terminal. Normalmente, a aplicação estará disponível em:

`http://localhost:8081`

### 5. Verificar o TypeScript

Para identificar erros de tipagem sem gerar arquivos:

```bash
npx tsc --noEmit
```

---

## Configuração da API

A URL da API é definida pela variável pública do Expo:

```text
EXPO_PUBLIC_API_URL
```

Crie `mobile/.env.local` a partir do modelo:

```powershell
cd mobile
Copy-Item .env.example .env.local
```

Exemplo para o Expo Web:

```text
EXPO_PUBLIC_API_URL=http://localhost:8080
```

Em um celular físico, `localhost` aponta para o próprio celular e não para a máquina que executa o backend. Use o endereço IP alcançável da máquina na rede local:

```text
EXPO_PUBLIC_API_URL=http://192.168.1.10:8080
```

Substitua `192.168.1.10` pelo IP local da máquina. Reinicie o Expo depois de alterar a variável.

O backend local aceita a origem web `http://localhost:8081` em `CORS_ORIGINS`. Esse ajuste atende o Expo Web da configuração atual; aplicações nativas não dependem do CORS do navegador. Para outros ambientes, registre a origem cliente em `CORS_ORIGINS` e configure `EXPO_PUBLIC_API_URL` com a URL pública ou alcançável da API.

---

## Contrato de autenticação

Os tipos preparados para a integração estão em `src/types/auth.ts`. O contrato real documentado no Swagger é:

### Login

`POST /api/auth/login`

Corpo:

```json
{
  "email": "participante@clinicalstudypb.local",
  "password": "Senha@123"
}
```

Resposta `200`:

```json
{
  "token": "<jwt>",
  "type": "Bearer",
  "expiresAt": "2026-12-01T20:00:00Z",
  "user": {
    "id": "<uuid>",
    "name": "Demo PARTICIPANTE",
    "email": "participante@clinicalstudypb.local",
    "role": "PARTICIPANTE",
    "active": true,
    "createdAt": "2026-12-01T16:00:00Z"
  }
}
```

Para requisições autenticadas, envie:

```text
Authorization: Bearer <jwt>
```

`GET /api/auth/me` confirma o usuário associado ao token. Os endpoints base são registrados em `src/services/apiConfig.ts`:

- `POST /api/auth/login`
- `GET /api/auth/me`

O cliente HTTP e o serviço de autenticação estão implementados em `src/services/apiClient.ts` e `src/services/authApi.ts`. O usuário participante acima é criado pelo `DataSeeder` quando `SEED_ENABLED=true` e `SEED_PASSWORD` corresponde à senha usada no login.

---

## Sessão e logout

No Android e iOS, o token e sua validade são persistidos com `expo-secure-store`. Na inicialização, o app verifica a validade local e consulta `GET /api/auth/me`; token expirado ou rejeitado é removido. A expiração também é monitorada enquanto o app está aberto.

Durante o uso, uma resposta 401 a uma requisição com o token da sessão invalida o contexto, solicita a remoção da sessão persistida e faz o guard retornar ao login. Uma resposta atrasada de outro token ou uma tentativa de login sem Bearer não encerra a sessão atual. Respostas 401 simultâneas disparam uma única limpeza; se o armazenamento falhar, a área protegida continua fechada e o app informa o erro.

No Expo Web, a sessão usa `sessionStorage`, pois SecureStore não oferece armazenamento equivalente no navegador. Esse fallback é limitado à aba e **não tem a mesma proteção do armazenamento nativo**; não use tokens web em ambientes compartilhados ou de produção.

Todas as telas do grupo `(participant)` exigem sessão de usuário ativo com perfil `PARTICIPANTE`. **Sair da conta** remove a sessão persistida e retorna ao login; tentar voltar para uma rota protegida sem sessão redireciona novamente.

Para o ambiente local, use a conta fictícia criada pelo backend:

| Campo | Valor local padrão |
|---|---|
| E-mail | `participante@clinicalstudypb.local` |
| Senha | Valor de `SEED_PASSWORD` (`Senha@123` por padrão) |

---

## Testes Automatizados

O módulo utiliza **Jest** e **React Native Testing Library** para verificar componentes, estados visuais e comportamentos do login.

### Arquivos de testes

| Arquivo | Objetivo |
|---|---|
| `LoginScreen.test.tsx` | Validar campos vazios, login e erro via API mockada, persistência de sessão e logout |
| `AuthApi.test.ts` | Validar chamadas reais do serviço de autenticação usando `fetch` mockado |
| `ParticipantApi.test.ts` | Validar consultas de estudos e visitas, token Bearer, listas vazias e erro 401 |
| `ParticipantStudies.integration.test.tsx` | Validar tela integrada ao cliente HTTP: resposta autenticada, lista vazia, 401, ausência de token, 503 e retry |
| `ParticipantVisits.integration.test.tsx` | Validar tela integrada ao cliente HTTP: upcoming/history, status, vazio, autenticação, erro 503 e retry |
| `AuthenticatedVisits.regression.test.tsx` | Revalidar 401 e remoção da área protegida, tokens antigos, limpeza concorrente/com falha, foco da aba e situação no histórico sem ações |
| `ApiConfig.test.ts` | Validar URL base e rotas da API |
| `AuthStorage.test.ts` | Validar persistência e remoção pelo SecureStore |
| `AuthContext.test.tsx` | Validar restauração, expiração, login e logout da sessão |
| `ParticipantRouteGuard.test.tsx` | Validar bloqueio de rotas sem sessão e após logout |
| `StudyComponents.test.tsx` | Validar componentes e estados de carregamento, vazio, sucesso, erro e retry dos estudos |
| `VisitComponents.test.tsx` | Validar cards, próximos agendamentos, histórico, status, loading, vazio e retry |
| `ScreenState.test.tsx` | Verificar estados de interface e interações |

### Executar testes

Para executar os testes pelo script do projeto:

```bash
npm test
```

Para executar os testes com cobertura, no modo de integração contínua:

```bash
npm run test:ci
```

Para executar apenas os testes de cliente HTTP/autenticação:

```bash
npx jest AuthApi.test.ts ApiConfig.test.ts AuthStorage.test.ts AuthStorageWeb.test.ts AuthContext.test.tsx ParticipantRouteGuard.test.tsx --runInBand --ci
```

Para executar apenas os testes da tela de login:

```bash
npx jest LoginScreen.test.tsx --runInBand --ci
```

Para executar apenas os testes de Meus Estudos:

```bash
npx jest ParticipantApi.test.ts ParticipantStudies.integration.test.tsx StudyComponents.test.tsx --runInBand --ci
```

Para executar apenas os testes de Minhas Visitas:

```bash
npx jest ParticipantApi.test.ts ParticipantVisits.integration.test.tsx VisitComponents.test.tsx ApiConfig.test.ts --runInBand --ci
```

### Histórico das execuções locais

| Rodada | Versão | Resultado mobile | Cobertura de linhas | Evidência |
|---|---|---|---|---|
| R16 — 03/12/2026 | Commit `9afa688`, antes das correções | 87 testes existentes aprovados, 13 suítes; **3 regressões adicionais reprovadas** | 89,52% | [Relatório e falhas originais](../docs/qa/sprint4-mobile-pr89-2026-12-03/README.md) |
| R17 — 03/12/2026 | Mesmo commit-base com correções locais identificadas no relatório | **97 aprovados, 14 suítes**, zero falhas/ignorados; inclui 10 testes novos de regressão | **90,66%** | [Relatório, logs e capturas](../docs/qa/sprint4-mobile-pr89-correcao-2026-12-03/README.md) |

Na R17, instruções ficaram em 88,97%, ramificações em 85,92% e funções em 93,80%. Comando: `npm run test:ci -- --runInBand`. Lint, TypeScript e exportação de bundles Android/iOS/Web também passaram. Foram aprovados **13 registros de verificações no Chromium com API/PostgreSQL reais**, sem intervenção no aviso de desenvolvimento do Expo. Execução em dispositivo nativo permanece pendente.

#### Registro anterior preservado do README

A tabela abaixo é o registro que antecedia a revisão do PR #89; não representa a execução mais recente e não possui rodada/data individualizada neste README.

| Indicador | Resultado |
|---|---|
| Suítes de teste | 13 aprovadas |
| Testes automatizados | 66 aprovados |
| Cobertura de linhas | 87,89% |
| Cobertura de instruções | 86,40% |
| Cobertura de ramificações | 78,60% |
| Cobertura de funções | 97,14% |

Comando: `npm run test:ci`. Os testes de integração de Meus Estudos e Minhas Visitas percorrem as telas, serviços e cliente HTTP do app, simulando as respostas de rede com `fetch`; não dependem da API ou do banco em execução e não substituem a validação manual contra o backend.

O teste da tela de login percorre o `AuthProvider` e o serviço de autenticação com `fetch` controlado, cobrindo login bem-sucedido, credenciais inválidas, campos vazios, falha de rede e logout. Isso não substitui a validação manual contra a API em execução.

---

## Testes Manuais

Para validar manualmente o fluxo real no Expo Web, inicie o banco e o backend, configure `EXPO_PUBLIC_API_URL=http://localhost:8080` em `mobile/.env.local`, reinicie o Expo e abra o endereço local do app. Os testes automatizados usam `fetch` mockado e não substituem esta conferência contra a API.

### Cenários a conferir

Os resultados abaixo incluem exercício automatizado pelo navegador com API real na R17. Estados de falha/vazio indicados como Jest usam rede simulada. Isso não registra uma sessão manual em dispositivo.

| Teste | Resultado esperado | Status |
|---|---|---|
| Abrir `/studies` sem sessão | Redirecionar ao login sem exibir a área do participante | Aprovado no Chromium/API real — R17 |
| Login com credenciais incorretas | Permanecer no login e exibir erro | Aprovado no Chromium/API real — R17 |
| Login participante válido | Abrir Meus Estudos | Aprovado no Chromium/API real — R17 |
| Meus Estudos com API disponível | Exibir os vínculos do participante, status, período e objetivo retornados pela API | Aprovado em Jest e Chromium/API real — R17 |
| Meus Estudos sem vínculos ou com API indisponível | Exibir estado vazio ou erro com opção de tentar novamente | Vazio aprovado com API real; falha/retry em Jest — R17 |
| Minhas Visitas com agendamentos | Exibir próximas visitas, histórico, data/horário e situações da API | Aprovado no Chromium/API real — R17 |
| Minhas Visitas vazia ou API indisponível | Exibir estado vazio ou erro com opção de tentar novamente | Aprovado em Jest — R17 |
| Atualizar app com sessão válida | Consultar `/api/auth/me` e restaurar a sessão | Aprovado no Chromium/API real — R17 |
| Sair e usar voltar no navegador | Permanecer fora das rotas do participante | Aprovado no Chromium/API real — R17 |
| API devolve 401 durante o uso | Remover sessão e retornar ao login | Aprovado em Jest e Chromium/API real — R17 |
| Equipe processa reagendamento | Atualizar situação e data ao retornar à aba | Aprovado em Jest e Chromium/API real — R17 |
| Horário original vence com solicitação pendente | Mostrar solicitação no histórico, sem ações | Aprovado em Jest e Chromium/API real — R17 |

Para repetir o exercício com API real, consulte os pré-requisitos e o roteiro `scripts/qa-participant-web.cjs` no [relatório R17](../docs/qa/sprint4-mobile-pr89-correcao-2026-12-03/README.md).

---

## Padronização Visual

O aplicativo utiliza uma definição centralizada de cores para manter consistência visual entre as telas.

Arquivo responsável:

`src/theme.ts`

O tema contempla cores para elementos principais, fundos, bordas, textos secundários e situações de erro.

Os componentes de estudos, visitas e estados de interface seguem essa padronização, facilitando a manutenção do estilo visual.

A navegação da área do participante utiliza abas, permitindo alternar entre **Meus Estudos** e **Minhas Visitas**.

---

## Integração com o Backend

A arquitetura atual foi organizada para permitir a substituição gradual dos dados simulados por informações obtidas da API.

### Situação atual

| Funcionalidade | Implementação atual | Integração real |
|---|---|---|
| Cliente HTTP | `apiRequest` com URL de ambiente, Bearer e erros tipados | Implementado; chamado pelos serviços mobile |
| Serviço de login | `login` chama `POST /api/auth/login` e retorna `LoginResponse`; `getCurrentUser` chama `GET /api/auth/me` | Implementado e coberto com `fetch` mockado |
| Login e sessão | API real, SecureStore nativo e guard de rotas | Implementado; Expo Web usa `sessionStorage` |
| Estudos do participante | `getMyStudies` consulta `GET /api/me/studies` com Bearer | Implementado; loading, vazio e erro com retry cobertos |
| Próximas visitas | `getMyVisits` consulta `GET /api/me/visits` com Bearer e atualiza por foco | Implementado; ações, carregamento, vazio e erro com retry cobertos |
| Histórico de visitas | `history` associado às solicitações de `GET /api/me/reschedule-requests` | Implementado; mantém situação do pedido e não disponibiliza ações |
| Estados da interface | Implementados | Reutilizáveis na integração |
| Testes de componentes | Implementados | Podem ser ampliados |

### Contrato de campos

Foi preparada uma documentação de referência para os campos e estados esperados nas telas do participante.

Arquivo localizado na documentação do repositório:

`docs/prototipos/mobile-participantes/contrato-api-participante.md`

Essa documentação auxilia o alinhamento entre frontend e backend.

Os campos documentados ainda dependem de validação definitiva pela equipe, e o contrato não deve ser considerado uma especificação final da API até sua aprovação.

---

## Entregas Realizadas

O desenvolvimento inicial do módulo mobile contemplou as seguintes tasks:

| Task | Descrição | Situação |
|---|---|---|
| #3701 | Alinhamento visual e documentação de campos e estados | Implementação/documentação preparada; aprovação pendente |
| #3702 | Listagem visual dos estudos do participante | Implementada |
| #3703 | Próximas visitas e histórico | Integração real atual substitui a implementação inicial com mocks |
| #3704 | Testes automatizados dos componentes e estados | Implementada |
| #3696 | Login com validações e tratamento de erros | Login integrado à API e à sessão protegida |
| #3694 | Contrato de login e URL da API por ambiente | Documentados; Swagger/CORS/DataSeeder conferidos na R16 e R17 |
| #3695 | Cliente HTTP e serviço de autenticação | Implementados; erros e login real exercitados |
| #3697 | Token protegido, rotas e logout | Implementados; 401 em uso corrigido na R17; execução nativa pendente |
| #3698 | Testes do login real | Aprovados com rede simulada; exercício com API real registrado separadamente |
| #3858 | Integrar Meus Estudos à API | Implementada com `GET /api/me/studies` |
| #3859 | Criar testes de integração mobile de estudos | Implementada; cobre sucesso, lista vazia, autenticação e falhas |
| #3864 | Integrar Minhas Visitas à API | Implementada com `GET /api/me/visits` |
| #3865 | Criar testes da tela de visitas mobile | Implementada; cobre próximas visitas, histórico, status, falhas e autenticação |
| #4188 | Confirmar presença e solicitar reagendamento | Implementada; atualização por foco e situação no histórico revalidadas na R17 |
| #4196 | Solicitar retirada voluntária | Implementada; solicitação, processamento e atualização exercitados com API real |

As entregas foram desenvolvidas de forma incremental, com separação entre telas, componentes, tipos, serviços de API e testes.

---

## Limitações e Próximos Passos

O aplicativo ainda está em desenvolvimento e não deve ser tratado como uma solução pronta para produção.

As principais pendências são:

- A R17 não tinha dispositivo conectado; a R21 exercitou quatro cenários Android físico. Ampliar a validação de sessão e ações para outros dispositivos e iOS.
- Ampliar a validação para dispositivos físicos e outras versões de Android/iOS. O QA #3705 usou telas/sessão demonstrativas e não comprova os fluxos integrados atuais.
- Manter a revalidação com API real e novas massas fictícias após mudanças nos contratos.

As evidências da R16 e da R17 distinguem testes com rede simulada, exercício real no navegador e validação nativa pendente; não substituem aprovação no dispositivo nem atualização dos cartões do planejamento.

---

## Considerações Finais

O módulo mobile do ClinicalStudyPB possui uma base funcional para o **Portal do Participante**, incluindo autenticação real, sessão protegida, listagem de estudos e visitas integrada à API, componentes reutilizáveis e testes automatizados.

A separação entre interface, serviços, tipos e dados permite evoluir as próximas telas sem exigir a reconstrução da interface já desenvolvida.

O objetivo das próximas etapas é validar manualmente os fluxos em emulador/dispositivo com o backend em execução.

## QA nativo — task 3705

As telas foram exercitadas em Android 15/API 35 (Pixel 5 virtual), incluindo listas fictícias, carregamento, vazio, erro/retry, navegação entre abas e saída. O estado de carregamento de visitas e os ícones das abas foram corrigidos; os defeitos estão nas Issues #65 e #66. [Registro, capturas e instruções para repetir](../docs/qa/sprint2-pendencias-2026-11-12/README.md).

O roteiro histórico `scripts/qa-participant-android.py` usa Python padrão e ADB, mas seus dados de login e suas expectativas ainda correspondem à versão demonstrativa. Ele deve ser atualizado antes de validar a integração atual; suas capturas e `android-results.json` anteriores continuam no registro do QA #3705.