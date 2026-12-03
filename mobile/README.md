# ClinicalStudyPB — Módulo Mobile (Portal do Participante)

Aplicativo mobile do sistema **ClinicalStudyPB**, desenvolvido para permitir que participantes de estudos clínicos acompanhem seus estudos e suas visitas por meio de uma interface simples, organizada e intuitiva.

O módulo utiliza **React Native, Expo, Expo Router e TypeScript**.

Atualmente, o aplicativo possui telas de autenticação, listagem de estudos e acompanhamento de visitas. **Estado verificado em 23/11/2026:** a implementação ainda utiliza dados e autenticação simulados, apesar de o backend já possuir `GET /api/me/studies` e `GET /api/me/visits`. As Tasks de autenticação/integração mobile e QA foram transferidas da Sprint 3 para a Sprint 4. Ver [Release 2](../releases/release2/README.md).

## Sumário

1. [Tecnologias Utilizadas](#tecnologias-utilizadas)
2. [Funcionalidades Implementadas](#funcionalidades-implementadas)
3. [Estrutura do Projeto](#estrutura-do-projeto)
4. [Pré-requisitos](#pré-requisitos)
5. [Instalação e Execução](#instalação-e-execução)
6. [Configuração da API](#configuração-da-api)
7. [Contrato de autenticação](#contrato-de-autenticação)
8. [Autenticação de Demonstração](#autenticação-de-demonstração)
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
- Tratamento de credenciais inválidas.
- Simulação de falhas de conexão.
- Indicador de carregamento durante a tentativa de login.
- Bloqueio de novas tentativas enquanto a autenticação está em processamento.
- Navegação para a tela **Meus Estudos** após autenticação simulada bem-sucedida.

A lógica demonstrativa está implementada no arquivo:

`src/services/mockAuth.ts`

**Importante:** o login ainda não realiza autenticação contra o backend. O serviço atual é utilizado exclusivamente para desenvolvimento e testes.

### 2. Meus Estudos

Tela responsável por apresentar os estudos clínicos associados ao participante.

**Funcionalidades disponíveis:**

- Listagem de estudos utilizando dados simulados.
- Exibição de informações resumidas dos estudos.
- Apresentação de título, status, responsável e período.
- Componente reutilizável para representação dos estudos.
- Tratamento de estados de carregamento, lista vazia e erro.
- Opção de tentar novamente em situações de erro.
- Navegação entre as telas do participante.
- Ação demonstrativa de saída para retornar ao login.

**Arquivos principais:**

- `src/app/(participant)/studies.tsx`
- `src/components/StudyCard.tsx`
- `src/components/StudyList.tsx`
- `src/types/study.ts`
- `src/mocks/studies.ts`

Os dados apresentados ainda não são consultados em uma API real.

### 3. Minhas Visitas

Tela destinada ao acompanhamento das visitas previstas e do histórico de visitas do participante.

**Funcionalidades disponíveis:**

- Visualização das próximas visitas.
- Consulta ao histórico de visitas.
- Exibição de informações como nome, data e status.
- Organização visual das visitas em cartões.
- Tratamento de lista vazia e falhas simuladas.
- Opção de tentar novamente em situações de erro.
- Navegação por abas.

**Arquivos principais:**

- `src/app/(participant)/visits.tsx`
- `src/components/VisitCard.tsx`
- `src/components/VisitList.tsx`
- `src/types/visit.ts`
- `src/mocks/visits.ts`

Os dados de visitas são simulados e serão substituídos por dados provenientes do backend em uma etapa posterior.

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

Exemplo para o Expo Web ou para o emulador Android:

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

O cliente HTTP e o serviço de autenticação estão implementados em `src/services/apiClient.ts` e `src/services/authApi.ts`. A tela de login ainda usa `mockAuth.ts` até a integração da interface nas próximas tasks. O usuário participante acima é criado pelo `DataSeeder` quando `SEED_ENABLED=true` e `SEED_PASSWORD` corresponde à senha usada no login.

---

## Autenticação de Demonstração

Enquanto a autenticação real não está integrada ao backend, o aplicativo utiliza um serviço de login simulado.

### Credenciais válidas

| Campo | Valor |
|---|---|
| E-mail | `participante@exemplo.com` |
| Senha | `senha123` |

Ao informar as credenciais corretas, o usuário é encaminhado para a tela **Meus Estudos**.

### Simulação de falhas

| Cenário | E-mail | Senha |
|---|---|---|
| Credenciais inválidas | `errado@exemplo.com` | `senhaerrada` |
| Falha de rede | `rede@exemplo.com` | `senha123` |

O e-mail `rede@exemplo.com` é utilizado para simular uma falha de comunicação.

**Atenção:** essas credenciais são fictícias e não devem ser utilizadas como mecanismo de autenticação em produção. O fluxo demonstrativo não representa uma sessão autenticada real.

---

## Testes Automatizados

O módulo utiliza **Jest** e **React Native Testing Library** para verificar componentes, estados visuais e comportamentos do login.

### Arquivos de testes

| Arquivo | Objetivo |
|---|---|
| `LoginScreen.test.tsx` | Validar campos, mensagens de erro e navegação após login |
| `AuthApi.test.ts` | Validar chamadas reais do serviço de autenticação usando `fetch` mockado |
| `ApiConfig.test.ts` | Validar URL base e rotas da API |
| `StudyComponents.test.tsx` | Testar componentes relacionados aos estudos |
| `VisitComponents.test.tsx` | Testar componentes relacionados às visitas |
| `ScreenState.test.tsx` | Verificar estados de interface e interações |

### Executar testes

Para executar os testes pelo script do projeto:

```bash
npm test
```

Para executar os testes com cobertura, no modo de integração contínua:

```bash
npm run test:ci -- --runInBand
```

Para executar apenas os testes de cliente HTTP/autenticação:

```bash
npx jest AuthApi.test.ts ApiConfig.test.ts --runInBand --ci
```

Para executar apenas os testes da tela de login demonstrativa:

```bash
npx jest LoginScreen.test.tsx --runInBand
```

### Resultado da execução local mais recente

| Indicador | Resultado |
|---|---|
| Suítes de teste | 6 aprovadas |
| Testes automatizados | 32 aprovados |
| Cobertura de linhas | 89,91% |
| Cobertura de instruções | 87,2% |
| Cobertura de ramificações | 76,47% |
| Cobertura de funções | 90,9% |

Comando: `npm run test:ci -- --runInBand`. Os testes de autenticação usam `fetch` mockado e não dependem de a API ou o banco estarem ativos. Os resultados podem mudar após novas alterações.

O teste do serviço HTTP substitui `fetch` por respostas controladas; ele verifica o contrato e o tratamento de erros sem depender de backend ou rede. Isso não substitui a validação manual contra a API em execução.

---

## Testes Manuais

Além dos testes automatizados, foram realizados testes manuais no Expo Web.

### Cenários validados

| Teste | Resultado esperado | Status |
|---|---|---|
| Campos de login vazios | Exibir mensagem de campos obrigatórios | Aprovado |
| E-mail com formato inválido | Exibir mensagem de e-mail inválido | Aprovado |
| Credenciais incorretas | Impedir acesso e informar o erro | Aprovado |
| Falha de rede simulada | Exibir mensagem de conexão | Aprovado |
| Login com credenciais corretas | Navegar para Meus Estudos | Aprovado |
| Senha não informada | Impedir envio e informar campo obrigatório | Aprovado |

Os seis cenários foram executados com sucesso no navegador durante o desenvolvimento.

Os testes manuais devem ser repetidos sempre que houver alterações no fluxo de autenticação.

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
| Tela de login | Serviço de autenticação simulado | Pendente de conexão com o serviço real |
| Estudos do participante | Dados mockados | Pendente |
| Próximas visitas | Dados mockados | Pendente |
| Histórico de visitas | Dados mockados | Pendente |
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
| #3702 | Listagem dos estudos do participante | Implementada com dados simulados |
| #3703 | Próximas visitas e histórico | Implementada com dados simulados |
| #3704 | Testes automatizados dos componentes e estados | Implementada |
| #3696 | Login com validações e tratamento de erros | Implementada com autenticação simulada |

As entregas foram desenvolvidas de forma incremental, com separação entre telas, componentes, tipos, dados simulados e testes.

---

## Limitações e Próximos Passos

O aplicativo ainda está em desenvolvimento e não deve ser tratado como uma solução pronta para produção.

As principais pendências são:

- Integrar o login aos serviços reais de autenticação.
- Implementar o gerenciamento de sessão e a proteção das rotas autenticadas.
- Substituir os dados simulados de estudos por informações retornadas pela API.
- Substituir os dados simulados de visitas por informações retornadas pela API.
- Validar definitivamente o contrato de dados com a equipe de backend.
- Ampliar os testes dos serviços e das integrações.
- Ampliar a validação para dispositivos físicos e outras versões de Android/iOS; as duas telas foram verificadas no Android 15 emulado no QA #3705.
- Testar login e consulta `/api/auth/me` contra a API e banco em execução.

As tasks **#3694, #3695, #3697 e #3698** foram identificadas para continuidade das funcionalidades dependentes do backend, conforme o planejamento da equipe.

---

## Considerações Finais

O módulo mobile do ClinicalStudyPB possui uma base funcional para o **Portal do Participante**, incluindo autenticação demonstrativa, listagem de estudos, acompanhamento de visitas, componentes reutilizáveis e testes automatizados.

A separação entre interface, serviços, tipos e dados simulados permite que as próximas etapas avancem para a integração real com o backend sem exigir a reconstrução das telas já desenvolvidas.

O objetivo da Sprint 4 é transformar os fluxos demonstrativos em funcionalidades integradas: cliente HTTP, login/token real, `Meus Estudos` e `Minhas Visitas` consumindo os endpoints existentes, com validação em emulador/dispositivo e testes de isolamento. O backend disponível não significa que a integração mobile já esteja concluída.

## QA nativo — task 3705

As telas foram exercitadas em Android 15/API 35 (Pixel 5 virtual), incluindo listas fictícias, carregamento, vazio, erro/retry, navegação entre abas e saída. O estado de carregamento de visitas e os ícones das abas foram corrigidos; os defeitos estão nas Issues #65 e #66. [Registro, capturas e instruções para repetir](../docs/qa/sprint2-pendencias-2026-11-12/README.md).

O roteiro `scripts/qa-participant-android.py` usa Python padrão e ADB para testar o app aberto no Expo Go. Execute da raiz: `python mobile/scripts/qa-participant-android.py --output docs/qa/nova-execucao`, com o login visível no emulador. Ele grava capturas nativas e `android-results.json`.
