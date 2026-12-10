# ClinicalStudyPB

O **ClinicalStudyPB** é um projeto acadêmico desenvolvido na disciplina de **Engenharia de Software II da Universidade Estadual da Paraíba (UEPB)**, voltado à gestão de estudos clínicos, recrutamento de candidatos e acompanhamento de participantes.

O sistema permite gerenciar estudos, critérios de elegibilidade, consentimentos simulados, inclusão de participantes, agendamento de visitas, acompanhamento de atividades, resultados fictícios, solicitações de retirada, indicadores e relatórios.

> **Aviso:** este projeto possui finalidade exclusivamente acadêmica e demonstrativa. Todos os dados utilizados devem ser fictícios. O sistema não é homologado para utilização em ambientes clínicos reais.

---

## 1. Estado atual do projeto

O projeto está organizado em um monorepo, contemplando três aplicações integradas:

- **Backend:** API REST responsável pelas regras de negócio, autenticação, autorização e persistência dos dados.
- **Web:** interface destinada à gestão e ao acompanhamento dos estudos clínicos.
- **Mobile:** aplicativo destinado à interação e ao acompanhamento dos participantes.
- **Banco de dados:** PostgreSQL, responsável pela persistência das informações.

A Release 1 contempla os requisitos RF01 a RF11, enquanto a Release 2 amplia o sistema com os requisitos RF12 a RF22.

Os resultados da rodada de QA de 10/12/2026 estão documentados no relatório final de qualidade. A publicação oficial da Release 2 está condicionada à validação integrada, à aprovação da CI do commit definitivo e ao aceite da equipe.

---

## 2. Funcionalidades

### 2.1. Release 1 — Gestão e recrutamento

| Requisito | Funcionalidade |
| --- | --- |
| RF01 | Gerenciamento de usuários |
| RF02 | Autenticação |
| RF03 | Controle de acesso por perfil |
| RF04 | Gerenciamento de estudos clínicos |
| RF05 | Gerenciamento de critérios de elegibilidade |
| RF06 | Gerenciamento de visitas e atividades previstas |
| RF07 | Gerenciamento do estado do estudo |
| RF08 | Cadastro e gerenciamento de candidatos |
| RF09 | Avaliação de elegibilidade |
| RF10 | Registro de consentimento simulado |
| RF11 | Inclusão de participantes |

### 2.2. Release 2 — Acompanhamento e evolução

A Release 2 amplia as funcionalidades de acompanhamento dos estudos e dos participantes, contemplando:

- Agendamento de visitas.
- Registro da situação das visitas e auditoria.
- Registro de resultados fictícios.
- Consulta ao histórico de acompanhamento.
- Retirada de participantes.
- Integração das funcionalidades destinadas aos participantes no aplicativo mobile.
- Confirmação e reagendamento de visitas.
- Solicitação de retirada voluntária.
- Painel de indicadores dos estudos.
- Geração e consulta de relatórios.

Os detalhes dos requisitos RF12 a RF22, suas regras de negócio, evidências e limitações estão disponíveis na [documentação da Release 2](releases/release2/README.md).

---

## 3. Tecnologias utilizadas

### 3.1. Backend

| Tecnologia | Finalidade |
| --- | --- |
| Java 21 | Linguagem de programação |
| Spring Boot | Desenvolvimento da API REST |
| Spring Security | Autenticação e autorização |
| JWT | Autenticação baseada em tokens |
| Spring Data JPA | Persistência e acesso aos dados |
| PostgreSQL 16 | Banco de dados relacional |
| Flyway | Versionamento e execução de migrations |
| Maven | Gerenciamento de dependências e build |
| Swagger/OpenAPI | Documentação e exploração da API |
| JUnit | Testes automatizados |
| JaCoCo | Análise de cobertura de código |

### 3.2. Frontend Web

| Tecnologia | Finalidade |
| --- | --- |
| React | Desenvolvimento da interface |
| TypeScript | Tipagem estática |
| Vite | Ambiente de desenvolvimento e build |
| Tailwind CSS | Estilização e responsividade |
| React Router | Navegação e proteção de rotas |
| Context API | Gerenciamento de estado |
| Vitest | Testes automatizados |
| Testing Library | Testes de componentes |
| Playwright | Testes ponta a ponta |
| ESLint | Análise estática de código |

### 3.3. Mobile

| Tecnologia | Finalidade |
| --- | --- |
| React Native | Desenvolvimento do aplicativo |
| Expo | Ambiente de desenvolvimento e execução |
| TypeScript | Tipagem estática |
| Jest | Testes automatizados |

### 3.4. Infraestrutura e gerenciamento

| Tecnologia | Finalidade |
| --- | --- |
| Docker | Execução de serviços em containers |
| Docker Compose | Configuração dos ambientes locais |
| Git | Controle de versão |
| GitHub | Hospedagem do código e Pull Requests |
| GitHub Actions | Integração contínua |
| Azure DevOps | Gerenciamento de PBIs, Tasks e Sprints |

As versões específicas das dependências podem ser consultadas nos arquivos de configuração de cada módulo.

---

## 4. Arquitetura do sistema

O ClinicalStudyPB utiliza uma arquitetura cliente-servidor, na qual as aplicações web e mobile se comunicam com o backend por meio de uma API REST.

O backend centraliza as regras de negócio, autenticação, autorização e persistência dos dados.

```mermaid
flowchart TD
    WEB["Frontend Web<br/>React + TypeScript"]
    MOBILE["Aplicativo Mobile<br/>React Native + Expo"]
    API["API REST<br/>Spring Boot"]
    SECURITY["Spring Security<br/>JWT"]
    SERVICE["Serviços<br/>Regras de negócio"]
    REPOSITORY["Repositórios<br/>Spring Data JPA"]
    DB[("PostgreSQL 16")]
    FLYWAY["Flyway<br/>Migrations"]

    WEB -->|HTTP / JSON| API
    MOBILE -->|HTTP / JSON| API
    API --> SECURITY
    SECURITY --> SERVICE
    SERVICE --> REPOSITORY
    REPOSITORY --> DB
    FLYWAY --> DB
```

### 4.1. Organização do repositório

```text
ClinicalStudyPB/
├── .github/
│   └── workflows/
├── backend/
│   ├── src/
│   ├── pom.xml
│   └── README.md
├── web/
│   ├── src/
│   ├── tests/
│   ├── package.json
│   └── README.md
├── mobile/
│   ├── package.json
│   └── README.md
├── docs/
│   ├── qa/
│   └── organizacao-e-padroes.md
├── releases/
│   ├── release1/
│   ├── release2/
│   └── release3/
├── docker-compose.yml
├── docker-compose.qa.yml
└── README.md
```

### 4.2. Princípios de arquitetura

- Separação de responsabilidades entre frontend, mobile e backend.
- Centralização das regras de negócio no backend.
- Comunicação entre clientes e servidor por meio de API REST.
- Autenticação baseada em JWT.
- Controle de acesso por perfil e vínculo com o estudo.
- Persistência de dados por meio do PostgreSQL.
- Versionamento do banco de dados com Flyway.
- Organização do código por responsabilidades e funcionalidades.
- Validação das regras de negócio e permissões no servidor.
- Utilização de testes automatizados e integração contínua.

Para mais informações, consulte:

- [Organização e padrões do projeto](docs/organizacao-e-padroes.md).
- [Diagramas da Release 2](releases/release2/diagramas/README.md).
- [Documentação do backend](backend/README.md).
- [Documentação do frontend web](web/README.md).
- [Documentação do aplicativo mobile](mobile/README.md).

---

## 5. Configuração e execução local

### 5.1. Verificar os pré-requisitos

Antes de executar o projeto, certifique-se de possuir as seguintes ferramentas instaladas:

- Git.
- Java JDK 21.
- Maven.
- Node.js 24 ou superior.
- npm.
- Docker.
- Docker Compose.
- Expo Go, caso deseje executar o aplicativo em um dispositivo físico compatível.

Verifique as instalações:

```bash
git --version
java -version
mvn -version
node -v
npm -v
docker --version
docker compose version
```

### 5.2. Clonar o repositório

```bash
git clone https://github.com/leonardo-istamilo/ClinicalStudyPB.git
```

Acesse a pasta do projeto:

```bash
cd ClinicalStudyPB
```

### 5.3. Executar o banco de dados

Na raiz do projeto, execute:

```bash
docker compose up -d db
```

Verifique se o container está em execução:

```bash
docker compose ps
```

O PostgreSQL utiliza a porta externa `5433` e a porta interna `5432`.

As configurações do banco de dados estão disponíveis no arquivo `docker-compose.yml` e na documentação do backend.

### 5.4. Executar o backend

Em um novo terminal, partindo da raiz do projeto:

```bash
cd backend
mvn spring-boot:run
```

Durante a inicialização, o Flyway verifica e aplica as migrations necessárias ao banco de dados.

Após a inicialização, os seguintes endereços estarão disponíveis:

| Serviço | Endereço |
| --- | --- |
| API REST | http://localhost:8080 |
| Swagger UI | http://localhost:8080/swagger-ui.html |

Para configurações adicionais, variáveis de ambiente, endpoints e regras de negócio, consulte o [README do backend](backend/README.md).

### 5.5. Executar o frontend web

Em outro terminal, partindo da raiz do projeto:

```bash
cd web
npm ci
```

Crie o arquivo de configuração local utilizando o modelo disponível.

Linux ou Git Bash:

```bash
cp .env.example .env.local
```

Windows PowerShell:

```powershell
Copy-Item .env.example .env.local
```

Configure a URL da API:

```env
VITE_API_BASE_URL=http://localhost:8080
```

Inicie a aplicação:

```bash
npm run dev
```

Acesse:

http://localhost:5173

Caso o Vite utilize uma porta diferente, consulte o endereço informado no terminal e ajuste as origens permitidas pelo CORS do backend, quando necessário.

Para mais informações, consulte o [README do frontend web](web/README.md).

### 5.6. Executar o aplicativo mobile

Em outro terminal, partindo da raiz do projeto:

```bash
cd mobile
npm ci
```

Configure a variável de ambiente `EXPO_PUBLIC_API_URL` conforme o ambiente de execução.

Para execução no navegador local:

```env
EXPO_PUBLIC_API_URL=http://localhost:8080
```

Para execução em um dispositivo físico, utilize o endereço IP do computador que está executando o backend.

Exemplo:

```env
EXPO_PUBLIC_API_URL=http://192.168.1.100:8080
```

Substitua o endereço acima pelo IP real do computador.

Inicie o Expo:

```bash
npm start
```

O aplicativo poderá ser executado utilizando as opções apresentadas pelo Expo, incluindo o Expo Go em um dispositivo compatível.

Para execução em dispositivo físico:

- O computador e o dispositivo devem estar em uma rede que permita comunicação entre eles.
- O backend deve estar acessível pelo endereço configurado.
- A porta da API deve estar liberada, quando necessário.
- Não utilize `localhost` para acessar o backend do computador a partir do celular físico.

Consulte o [README do mobile](mobile/README.md) para informações adicionais.

### 5.7. Resumo dos serviços

| Serviço | Porta padrão |
| --- | --- |
| PostgreSQL | 5433 |
| Backend | 8080 |
| Frontend Web | 5173 |
| Expo | 8081 |

As portas do frontend e do Expo podem variar conforme a disponibilidade no ambiente local.

---

## 6. Autenticação e perfis de acesso

O sistema utiliza autenticação baseada em JWT e controle de acesso de acordo com o perfil do usuário.

| Perfil | Responsabilidade |
| --- | --- |
| ADMIN | Administração de usuários e operações administrativas |
| PESQUISADOR | Gestão e acompanhamento dos estudos sob sua responsabilidade ou vínculo |
| COORDENADOR | Recrutamento e acompanhamento dos participantes conforme suas permissões |
| PARTICIPANTE | Acesso às funcionalidades destinadas ao participante |

As permissões dependem tanto do perfil quanto das regras de acesso ao estudo.

A autorização é validada pelo backend. A ocultação de menus e ações nas interfaces não substitui a validação de segurança realizada pela API.

### 6.1. Contas demonstrativas

Quando a configuração `SEED_ENABLED=true` estiver habilitada, o backend poderá criar as seguintes contas fictícias:

| Perfil | E-mail |
| --- | --- |
| ADMIN | admin@clinicalstudypb.local |
| PESQUISADOR | pesquisador@clinicalstudypb.local |
| COORDENADOR | coordenador@clinicalstudypb.local |
| PARTICIPANTE | participante@clinicalstudypb.local |

A senha demonstrativa padrão do ambiente local é:

```text
Senha@123
```

A senha inicial pode ser configurada pela variável `SEED_PASSWORD` do backend.

A alteração dessa variável não redefine automaticamente a senha de contas existentes.

> As contas demonstrativas destinam-se exclusivamente ao ambiente acadêmico e de desenvolvimento local. Não utilize credenciais reais ou informações pessoais nos ambientes de demonstração.

---

## 7. Testes e qualidade de software

O projeto utiliza testes automatizados para validar regras de negócio, componentes, contratos de integração, permissões e fluxos ponta a ponta.

### 7.1. Testes do backend

```bash
cd backend
mvn clean verify
```

Os testes de integração que dependem de PostgreSQL possuem configurações específicas, descritas na documentação do backend e nos relatórios de QA.

### 7.2. Testes do frontend web

```bash
cd web
npm ci
npm test
npm run lint
npm run build
```

### 7.3. Testes do aplicativo mobile

```bash
cd mobile
npm ci
npm run test:ci
npm run lint
npx tsc --noEmit
```

### 7.4. Testes ponta a ponta

O projeto utiliza Playwright para validar fluxos integrados envolvendo o frontend web, o backend e o PostgreSQL.

Na raiz do projeto, prepare o banco de testes:

```bash
docker compose -f docker-compose.qa.yml up -d --wait
```

Em seguida:

```bash
cd web
npm ci
npx playwright install chromium
npm run test:e2e
```

Para visualizar o relatório:

```bash
npx playwright show-report
```

O ambiente de QA utiliza um banco separado do ambiente de desenvolvimento.

Os testes devem utilizar exclusivamente dados fictícios.

### 7.5. Resultados da Release 2

Os resultados abaixo correspondem à rodada de QA registrada em 10/12/2026.

| Indicador | Resultado |
| --- | --- |
| Testes unitários do backend — Surefire | 536 aprovados |
| Testes de integração do backend — Failsafe | 7 aprovados |
| Total de testes do backend | 543 aprovados |
| Testes web — Vitest | 464 aprovados |
| Testes web — Node.js | 67 aprovados |
| Total de testes web | 531 aprovados |
| Testes mobile — Jest | 98 aprovados |
| Suítes mobile | 14 |
| Testes E2E web | 14 aprovados e 1 ignorado |
| Cenários em Android físico | 4 aprovados |
| Cobertura geral de linhas — JaCoCo | 96,33% |
| Cobertura de linhas dos serviços | 95,09% |
| Serviços com cobertura superior a 80% | 22 |

O cenário Android ignorado na execução E2E web foi validado separadamente em dispositivo físico.

A cobertura de linhas registrada pelo JaCoCo corresponde a:

- Cobertura geral: 1.312 de 1.362 linhas.
- Cobertura dos serviços: 814 de 856 linhas.

Os resultados detalhados, evidências, procedimentos de reprodução e limitações estão disponíveis em:

- [Relatório final de qualidade da Release 2](releases/release2/relatorio-qualidade-release2.md).
- [Relatório de QA R21](docs/qa/r2-final/README.md).
- [Validação integrada da Release 2](releases/release2/validacao-integrada.md).
- [Evidências da Sprint 4](releases/release2/evidencias-sprint4.md).

Os resultados apresentados correspondem à versão avaliada pelo QA e não substituem a validação do commit definitivo da Release 2.

---

## 8. Integração contínua

O projeto utiliza GitHub Actions para executar verificações automatizadas de qualidade e integração.

O pipeline contempla cinco jobs relacionados a:

1. Testes e verificações do backend.
2. Testes de integração com PostgreSQL.
3. Testes e verificações do frontend web.
4. Testes ponta a ponta do frontend web.
5. Testes e verificações do aplicativo mobile.

A configuração do pipeline está disponível em:

[GitHub Actions — CI](.github/workflows/ci.yml).

A execução associada à integração do PR #93 registrou a aprovação dos cinco jobs.

A rodada final de QA utilizou a base `5e6dcf3` com alterações locais. Portanto, a aprovação dos cinco jobs deve ser confirmada novamente no commit definitivo antes da publicação oficial da Release 2.

As execuções podem ser consultadas na página:

[GitHub Actions do ClinicalStudyPB](https://github.com/leonardo-istamilo/ClinicalStudyPB/actions).

---

## 9. Documentação do projeto

### 9.1. Documentação técnica

| Documento | Descrição |
| --- | --- |
| [Backend](backend/README.md) | Configuração, arquitetura, endpoints e regras de negócio |
| [Frontend Web](web/README.md) | Funcionalidades, execução, rotas e testes |
| [Mobile](mobile/README.md) | Funcionalidades, configuração e execução do aplicativo |
| [Organização e padrões](docs/organizacao-e-padroes.md) | Estrutura e padrões de desenvolvimento |
| [Diagramas](releases/release2/diagramas/README.md) | Arquitetura, domínio, casos de uso e sequências |
| [Padronização de commits](docs/padronizacao_commit.md) | Convenções de versionamento e colaboração |

### 9.2. Documentação de qualidade

| Documento | Descrição |
| --- | --- |
| [Documentação de QA](docs/qa/README.md) | Organização dos registros de qualidade |
| [QA final da Release 2](docs/qa/r2-final/README.md) | Resultados da rodada R21 |
| [Relatório de qualidade](releases/release2/relatorio-qualidade-release2.md) | Consolidação dos testes e cobertura |
| [Validação integrada](releases/release2/validacao-integrada.md) | Registro da integração entre os componentes |
| [Evidências da Sprint 4](releases/release2/evidencias-sprint4.md) | Organização das evidências funcionais e técnicas |
| [Limitações conhecidas](releases/release2/limitacoes-conhecidas.md) | Restrições e orientações para continuidade |

### 9.3. Documentação gerencial

| Documento | Descrição |
| --- | --- |
| [Sprint 4](releases/release2/sprint4.md) | Objetivos, resultados, atividades e acompanhamento |
| [Release 2](releases/release2/README.md) | Consolidação das entregas técnicas e gerenciais |

---

## 10. Releases

As entregas do projeto são organizadas em releases, permitindo acompanhar a evolução das funcionalidades, documentação e resultados de qualidade.

| Release | Escopo | Documentação |
| --- | --- | --- |
| Release 1 | Gestão de usuários, estudos e recrutamento — RF01 a RF11 | [Acessar Release 1](releases/release1/README.md) |
| Release 2 | Acompanhamento de participantes, integração mobile, indicadores e relatórios — RF12 a RF22 | [Acessar Release 2](releases/release2/README.md) |
| Release 3 | Continuidade e evolução do projeto | [Acessar Release 3](releases/release3/README.md) |

As publicações oficiais podem ser consultadas em:

[GitHub Releases](https://github.com/leonardo-istamilo/ClinicalStudyPB/releases).

A publicação da tag `release2` deve ocorrer após a conclusão das verificações finais e a aprovação da equipe.

---

## 11. Gerenciamento e colaboração

O desenvolvimento do ClinicalStudyPB é organizado utilizando práticas ágeis, com planejamento e acompanhamento das atividades por meio de Sprints.

O Azure DevOps é utilizado para:

- Gerenciamento do Product Backlog.
- Organização dos PBIs.
- Distribuição e acompanhamento das Tasks.
- Planejamento das Sprints.
- Registro de impedimentos.
- Acompanhamento do Burndown.
- Registro das entregas e resultados.

O GitHub é utilizado para:

- Controle de versão.
- Desenvolvimento em branches.
- Revisão de código.
- Pull Requests.
- Integração contínua.
- Publicação das releases.

### 11.1. Fluxo de contribuição

1. Atualizar a branch principal.
2. Criar uma branch específica para a atividade.
3. Implementar as alterações necessárias.
4. Executar os testes relacionados.
5. Atualizar a documentação correspondente.
6. Realizar commits seguindo os padrões do projeto.
7. Abrir um Pull Request.
8. Vincular o Pull Request à Task correspondente.
9. Aguardar revisão e aprovação.
10. Integrar as alterações à branch principal.

### 11.2. Encerramento da Release 2

O encerramento da Release 2 contempla as seguintes atividades:

| Task | Responsabilidade |
| --- | --- |
| #4208 | Validação do ambiente integrado e apoio à correção de impedimentos |
| #4206 | Consolidação da documentação técnica e evidências |
| #4209 | Sprint Review, retrospectiva e publicação da Release 2 |

A conclusão formal das atividades deve ser registrada no Azure DevOps após o atendimento dos respectivos critérios de aceite.

---

## 12. Limitações conhecidas

Por se tratar de um projeto acadêmico, o ClinicalStudyPB apresenta limitações que devem ser consideradas durante sua utilização e evolução.

- O sistema não deve ser utilizado com dados clínicos reais.
- O consentimento registrado possui caráter exclusivamente acadêmico e simulado.
- A autenticação e autorização devem continuar sendo avaliadas em futuras evoluções.
- A validação em Android físico não equivale à homologação de um aplicativo distribuído em produção.
- Os ambientes demonstrativos não substituem a validação com a API e o banco de dados reais.
- Os resultados de QA devem permanecer vinculados à versão efetivamente testada.
- As configurações locais e credenciais demonstrativas não devem ser utilizadas em produção.
- A publicação oficial da Release 2 depende da aprovação da versão definitiva.

As limitações funcionais e técnicas específicas estão descritas nos READMEs dos módulos e no documento de [limitações conhecidas da Release 2](releases/release2/limitacoes-conhecidas.md).

---

## 13. Orientações para a próxima equipe

Para garantir a continuidade do desenvolvimento, recomenda-se:

1. Ler a documentação principal e os READMEs dos módulos.
2. Consultar os requisitos e entregas das releases anteriores.
3. Configurar o ambiente de desenvolvimento local.
4. Verificar o funcionamento do backend, web, mobile e banco de dados.
5. Executar os testes automatizados existentes.
6. Consultar os relatórios de QA e as limitações conhecidas.
7. Preservar as regras de negócio e permissões já implementadas.
8. Manter o versionamento do banco de dados por meio do Flyway.
9. Atualizar os diagramas sempre que houver alterações relevantes na arquitetura ou no domínio.
10. Registrar novas funcionalidades, correções e evidências nas respectivas documentações.
11. Manter a rastreabilidade entre código, Pull Requests, PBIs e Tasks.
12. Utilizar exclusivamente dados fictícios durante o desenvolvimento e os testes.

---

## 14. Contexto acadêmico

**Projeto:** ClinicalStudyPB

**Instituição:** Universidade Estadual da Paraíba — UEPB

**Disciplina:** Engenharia de Software II

**Finalidade:** desenvolvimento acadêmico de um sistema para gestão e acompanhamento de estudos clínicos simulados, aplicando conceitos de engenharia de software, arquitetura, desenvolvimento web e mobile, testes, qualidade de software e gerenciamento ágil de projetos.

---

ClinicalStudyPB — Projeto acadêmico desenvolvido na Universidade Estadual da Paraíba (UEPB).