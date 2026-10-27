# ClinicalStudyPB — Frontend Web

Interface web do **ClinicalStudyPB**, sistema acadêmico de gestão de estudos clínicos desenvolvido na disciplina de **Engenharia de Software II da UEPB**. O frontend oferece autenticação, gerenciamento de usuários e telas de estudos clínicos, com uma interface responsiva e integração parcial à API REST do projeto.

> **Estado da Sprint 1 — 26/10/2026:** autenticação e gerenciamento de usuários **integrados à API Spring Boot/PostgreSQL**; interface de estudos **implementada com dados fictícios em memória**, aguardando integração com a API. Os dados utilizados para demonstrações são fictícios.

## 1. Tecnologias

| Tecnologia | Utilização |
| --- | --- |
| **React 19** | Construção da interface por componentes |
| **TypeScript 5.9** | Tipagem dos dados e das funcionalidades |
| **Vite 8** | Ambiente de desenvolvimento e build |
| **Tailwind CSS 4** | Estilização e responsividade |
| **React Router 7** | Navegação e proteção de rotas |
| **Context API** | Estado de autenticação, usuários e estudos |
| **Fetch API** | Requisições HTTP ao backend |
| **Node.js `node:test`** | Testes automatizados das regras e contratos |

As dependências e versões efetivamente instaladas são determinadas por [`package.json`](package.json) e `package-lock.json`.

## 2. Funcionalidades e situação atual

| Módulo | Funcionalidades | Persistência |
| --- | --- | --- |
| **Autenticação (RF02)** | Login com e-mail e senha, verificação de sessão via `/api/auth/me`, JWT e logout local | **API real** para login e consulta de sessão |
| **Usuários (RF01)** | Listagem paginada, consulta individual, cadastro, edição, validações, busca e filtro na página atual | **API real / PostgreSQL** |
| **Controle de acesso (RF03)** | Rotas protegidas, menus por perfil e tratamento dos erros HTTP 401/403 | **Frontend + autorização no backend** |
| **Estudos (RF04)** | Listagem, cadastro, edição, filtros e validações de formulários | **Simulada em memória**; integração HTTP pendente |
| **Interface** | Layout compartilhado, mensagens de feedback, estados de carregamento e navegação responsiva | — |

**Atenção:** a tela de estudos ainda **não grava dados no PostgreSQL**. Alterações feitas nessa tela são perdidas ao recarregar a aplicação. O backend possui operações para estudos, mas conectá-las ao frontend é uma etapa separada.

### Perfis de acesso

Os perfis atualmente previstos são `ADMIN`, `PESQUISADOR`, `COORDENADOR` e `PARTICIPANTE`.

| Perfil | Gerenciar usuários | Consultar estudos | Criar/editar estudos no backend |
| --- | :---: | :---: | :---: |
| `ADMIN` | Sim | Sim | Sim |
| `PESQUISADOR` | Não | Sim | Sim |
| `COORDENADOR` | Não | Sim | **Não** |
| `PARTICIPANTE` | Não | Não | Não |

**Pendência conhecida:** no frontend da Sprint 1, as rotas de criação e edição de estudos ainda compartilham a permissão de consulta (`routePermissions.studies`). Portanto, um coordenador pode abrir esses formulários, embora o backend não autorize as operações de escrita. Essa regra deve ser alinhada durante a integração de estudos. Ocultar menus e proteger rotas no React **não substitui** a autorização do Spring Security.

## 3. Organização do código

```text
web/
├── public/                      # Arquivos públicos
├── src/
│   ├── app/
│   │   └── Routes.tsx           # Definição das rotas e proteções
│   ├── features/
│   │   ├── auth/
│   │   │   ├── components/       # ProtectedRoute e painéis de teste DEV
│   │   │   ├── context/          # AuthContext e AuthProvider
│   │   │   ├── data/             # Perfis fictícios para desenvolvimento
│   │   │   ├── hooks/            # Tratamento dos erros da API
│   │   │   ├── pages/            # Login e página 403
│   │   │   ├── services/         # Requisições de autenticação
│   │   │   ├── access.ts         # Matriz de permissões e menus
│   │   │   └── types.ts
│   │   ├── users/
│   │   │   ├── components/       # Identificação visual de perfil/status
│   │   │   ├── context/          # Estado e operações de usuários
│   │   │   ├── data/             # Usuários fictícios para testes DEV
│   │   │   ├── pages/            # Listagem e cadastro/edição
│   │   │   ├── services/         # Chamadas à API de usuários
│   │   │   ├── validation/       # Regras dos formulários
│   │   │   └── types.ts
│   │   └── studies/
│   │       ├── components/       # Componentes e formulário de estudos
│   │       ├── context/          # Estado local em memória
│   │       ├── data/             # Estudos fictícios
│   │       ├── pages/            # Listagem e cadastro/edição
│   │       ├── validation/       # Regras de validação
│   │       └── types.ts
│   ├── shared/
│   │   ├── api/                  # Cliente HTTP e tratamento de respostas
│   │   └── components/           # AppLayout, Brand e FeedbackMessage
│   ├── App.tsx                   # AuthProvider e RouterProvider
│   ├── main.tsx                  # Inicialização do React
│   └── index.css                # Estilos globais / Tailwind
├── tests/                        # Testes com node:test
├── .env.example                  # Exemplo da variável da API
├── package.json
└── vite.config.ts
```

A organização segue o princípio de **separação por funcionalidade** (*feature-based*). Cada módulo reúne páginas, estado, serviços e validações correspondentes. Recursos reutilizáveis ficam em `shared/`.

## 4. Pré-requisitos

- **Node.js 22** ou versão mais recente compatível com as dependências do projeto, com `npm` disponível.
- **Java 21**, Maven e **Docker Desktop** para executar a API e o PostgreSQL localmente.
- Código do monorepo ClinicalStudyPB, contendo `web/`, `backend/` e `docker-compose.yml` na raiz.

> Se o backend já estiver disponível em outro endereço, não é necessário iniciá-lo na mesma máquina; basta configurar a URL correta no frontend e permitir a origem do navegador no CORS da API.

## 5. Como executar localmente

Os comandos abaixo partem da **raiz do repositório**, exceto quando indicado. Use terminais separados para banco, backend e frontend.

### 5.1. Iniciar o banco de dados

Na raiz do ClinicalStudyPB:

```bash
docker compose up -d db
docker compose ps
```

A configuração atual do Compose expõe o PostgreSQL em **`localhost:5433`**; a porta interna do contêiner é `5432`.

### 5.2. Iniciar o backend

Em outro terminal:

```bash
cd backend
mvn clean package
mvn spring-boot:run
```

O backend requer **Java 21 também no Maven** (confira com `mvn -version`). Por padrão, a API fica em **`http://localhost:8080`** e o Swagger em **`http://localhost:8080/swagger-ui.html`**.

Confirme nos logs que o Spring Boot iniciou, que o PostgreSQL conectou e que o Flyway executou/validou as migrações.

### 5.3. Configurar e iniciar o frontend

Em um terceiro terminal, partindo da raiz:

```bash
cd web
npm ci
```

Crie `web/.env.local` a partir do modelo:

```powershell
# PowerShell (Windows), dentro de web/
Copy-Item .env.example .env.local
```

Ou, no Git Bash:

```bash
cp .env.example .env.local
```

Confirme o conteúdo de `web/.env.local`:

```dotenv
VITE_API_BASE_URL=http://localhost:8080
```

Inicie o Vite:

```bash
npm run dev
```

Abra o endereço exibido pelo Vite, normalmente **`http://localhost:5173/login`**.

> `web/.env.local` é ignorado pelo Git pelo padrão `*.local`. Variáveis `VITE_` são disponibilizadas ao navegador: **nunca coloque nelas senha, segredo JWT ou token de sessão**. Reinicie o Vite depois de alterar o arquivo.

## 6. Rotas do frontend

| Rota | Página | Regra atual |
| --- | --- | --- |
| `/login` | Login | Pública |
| `/403` | Acesso negado | Pública |
| `/users` | Listagem de usuários | `ADMIN` |
| `/users/new` | Cadastro de usuário | `ADMIN` |
| `/users/:userId/edit` | Edição de usuário | `ADMIN` |
| `/studies` | Listagem de estudos | `ADMIN`, `COORDENADOR`, `PESQUISADOR` |
| `/studies/new` | Cadastro demonstrativo de estudos | Mesma permissão de consulta **(a ajustar)** |
| `/studies/:studyId/edit` | Edição demonstrativa de estudos | Mesma permissão de consulta **(a ajustar)** |

A rota administrativa exige sessão válida para navegação. Em **desenvolvimento**, o painel de simulação de perfis também permite testar a navegação sem login real; isso não representa autenticação no backend.

## 7. Comunicação com a API

O arquivo `src/shared/api/apiClient.ts` centraliza as chamadas HTTP com `fetch`. Requisições autenticadas enviam o cabeçalho `Authorization: Bearer <token>`; as falhas são convertidas em erros estruturados por `src/shared/api/apiErrors.ts`.

### Autenticação

| Método | Endpoint | Uso |
| --- | --- | --- |
| `POST` | `/api/auth/login` | Autenticar com e-mail/senha e obter JWT |
| `GET` | `/api/auth/me` | Confirmar o usuário da sessão |

**Fluxo:** `LoginPage` → `AuthProvider.login()` → `authApi` → `POST /api/auth/login` → `GET /api/auth/me` → sessão `authenticated` no `AuthContext` → rota conforme perfil.

O **token fica apenas na memória do React**: atualizar a página encerra a sessão local. O botão **Sair** descarta essa sessão e redireciona para `/login`. A API atual não fornece revogação de JWT no servidor; o token emitido permanece válido até expirar, salvo se rejeitado por outras verificações do backend.

### Gerenciamento de usuários

| Método | Endpoint | Uso |
| --- | --- | --- |
| `GET` | `/api/users?page=0&size=10` | Listagem paginada |
| `GET` | `/api/users/{id}` | Buscar um usuário |
| `POST` | `/api/users` | Cadastrar |
| `PUT` | `/api/users/{id}` | Atualizar |

O backend identifica usuários por **UUID**. A listagem retorna `content`, `page`, `size`, `totalElements` e `totalPages`. O cadastro exige nome, e-mail, senha (8–72 caracteres) e perfil; na edição, o **e-mail não é alterável** pelo contrato atual. O backend também disponibiliza `DELETE /api/users/{id}` para desativação lógica, mas essa operação **não possui botão específico de exclusão** na interface web atual.

A pesquisa textual e os filtros de perfil da listagem atuam apenas nos registros da **página carregada**; não executam uma busca global no banco.

### Tratamento de erros

| Código | Comportamento principal |
| --- | --- |
| `401` no login | Mostra mensagem de credenciais inválidas |
| `401` em operação protegida | Encerra sessão local e volta ao login |
| `403` | Mostra página de acesso negado, mantendo a sessão |
| `400`, `409`, `422` | Apresenta feedback de validação/conflito |
| `5xx` e falhas de conexão | Apresenta mensagem genérica sem expor detalhes internos |

Os painéis **“Teste de permissões (somente DEV)”** e **“Teste de erros HTTP (somente DEV)”** são ferramentas locais de simulação. O segundo gera respostas artificiais e **não envia requisições ao backend**. Eles não são exibidos na versão de produção.

## 8. Comandos e testes

Execute todos os comandos abaixo em `web/`, com as dependências instaladas via `npm ci`.

```bash
npm run dev       # Ambiente de desenvolvimento
npm run build     # Compilação TypeScript e build do Vite
npm run lint      # Análise estática com ESLint
npm run preview   # Prévia local da compilação de produção
```

Testes automatizados com o executor nativo do Node e suporte a TypeScript:

```bash
node --experimental-strip-types --test tests/*.test.mjs
```

Os arquivos em `tests/` cobrem:

- `apiErrors.test.mjs` — interpretação de respostas HTTP e mensagens;
- `routePermissions.test.mjs` — permissões de rotas e menus;
- `userApiContract.test.mjs` — caminhos, métodos e payloads das chamadas à API;
- `userValidation.test.mjs` — validação dos formulários de usuários;
- `studyValidation.test.mjs` — validação dos formulários de estudos.

Esses testes **não substituem** testes integrados com a API, testes end-to-end nem testes de autorização no backend. Execute `build`, `lint` e a suíte antes de solicitar aprovação de um PR.

### Roteiro de verificação manual

1. Faça login com uma **conta fictícia cadastrada no backend** (configurada pelo `DataSeeder` no ambiente local).
2. Como `ADMIN`, abra `/users` e confira se a listagem contém os mesmos dados do PostgreSQL.
3. Cadastre e edite um usuário de teste; confirme as alterações consultando a API.
4. Teste campos inválidos e e-mail duplicado.
5. Verifique os menus e as rotas como `PESQUISADOR`, `COORDENADOR` e `PARTICIPANTE`.
6. Teste logout, acesso sem sessão e respostas 401/403 com requisições reais quando aplicável.
7. Verifique o layout em telas menores e confira se as páginas de estudos continuam funcionando **com dados simulados**.

Não utilize dados pessoais ou clínicos reais nas demonstrações.

## 9. Limitações e próximos passos

- **Estudos:** substituir `mockStudies` e `StudiesProvider` em memória por requisições aos endpoints de estudos; alinhar DTOs, UUIDs, paginação e responsável (`responsibleId`).
- **Permissões de estudos:** separar consulta de escrita; o backend não autoriza coordenador a cadastrar/editar estudos.
- **Sessão:** o JWT é descartado no recarregamento; não existem renovação automática nem revogação remota de token nesta versão.
- **Pesquisa de usuários:** filtros e busca funcionam na página atual da listagem, não em todas as páginas do servidor.
- **Tratamento pós-cadastro:** se um cadastro for aceito, mas a consulta de atualização da lista falhar, o fluxo deve distinguir o sucesso do POST da falha de atualização.
- **Qualidade:** ampliar testes integrados e automáticos e registrar evidências para a revisão da Sprint e a Release 1.

## 10. Trabalho em equipe

O frontend web foi dividido por funcionalidade durante a Sprint 1:

| Área | Responsável |
| --- | --- |
| Autenticação, usuários, permissões e integração web de usuários | **Raiff** |
| Layout compartilhado, estudos web e colaboração no logout | **João Gabriel** |
| API REST e persistência | **Alissom** |
| Coordenação técnica e revisão | **Leonardo** |
| Qualidade, testes e revisão | **Antonio** |

O código é versionado em branches de funcionalidade e integrado mediante **Pull Requests**, com associação às Tasks do Azure DevOps. Antes de abrir PR, execute os testes, revise as alterações e anexe evidências sem expor credenciais ou tokens.

---

**Documentação geral e demais módulos:** consulte o [README principal](../README.md) e as pastas [`backend/`](../backend/) e [`mobile/`](../mobile/).
