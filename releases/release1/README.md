# Release 1 — ClinicalStudyPB

- **Proposta:** Release 1 — Estrutura e recrutamento.
- **Sprints abrangidas:** Sprint 1 (13/10 a 26/10/2026) e Sprint 2 (27/10 a 09/11/2026), conforme a proposta da release.
- **Data indicada na proposta:** 09/11/2026.
- **Status do documento:** implementação levantada no estado atual do repositório; formalização da release pendente.
- **Tag exigida:** `release1`
- **Tag encontrada:** não; não há uma tag `release1` neste clone.
- **Commit da release:** não definido enquanto a tag não for criada.
- **Data efetiva da entrega:** não confirmada pela ausência da tag.

> As situações funcionais abaixo descrevem o código disponível no `HEAD` consultado em 09/11/2026. Como não existe uma tag `release1`, não é possível garantir que esse estado corresponda ao conteúdo histórico efetivamente entregue.

## 1. Objetivo da entrega

A proposta da Release 1, intitulada **“Estrutura e recrutamento”**, abrange as Sprints 1 e 2: configurar repositório e arquitetura; estabelecer backend, web e mobile; implementar RF01–RF11; criar protótipos navegáveis; integrar as telas web ao backend; e testar/corrigir defeitos.

O resultado esperado é uma aplicação web funcional que permita cadastrar um estudo, avaliar candidatos e incluir participantes.

**Veredito: sim, o objetivo principal de entrega foi cumprido no estado atual do repositório.** A aplicação web tem fluxo integrado à API para cadastrar estudos, registrar/consultar avaliações de elegibilidade e incluir candidatos elegíveis com consentimento simulado, persistindo esses dados no backend. **O escopo completo da proposta, porém, está parcialmente cumprido:** RF06 (visitas/atividades) ainda não persiste dados, há limitações de sessão/perfis descritas abaixo, o mobile é demonstrativo e faltam capturas e a tag que identifique formalmente a versão entregue.

## 2. Requisitos da release

A tabela registra a situação encontrada no código do repositório para o escopo planejado até RF11. As capturas de tela e a associação dos resultados à versão final continuam pendentes.

| RF | Descrição | Situação | Justificativa / evidência |
|---|---|---|---|
| RF01 | Cadastrar e gerenciar usuários nos perfis de pesquisador, coordenador, administrador e participante | Concluído | A API permite ao Administrador cadastrar, consultar, atualizar e desativar usuários; a interface web oferece listagem paginada, consulta, cadastro, edição, busca e filtro por perfil. Os quatro perfis podem ser atribuídos. |
| RF02 | Autenticar e encerrar sessão | Parcial | Login JWT e encerramento local da sessão estão implementados na web. Não há endpoint para invalidar tokens no backend; no mobile, a autenticação permanece demonstrativa e baseada em mocks. |
| RF03 | Restringir funcionalidades conforme o perfil | Parcial | A API aplica autorização por perfil e a web protege rotas, menus e ações. O perfil participante não tem área funcional integrada no mobile. |
| RF04 | Cadastrar estudos com título, objetivo, responsável, datas e limite de participantes | Concluído | A API e a interface web permitem cadastrar, consultar/listar e atualizar estudos, com validações de responsável, datas e limite. |
| RF05 | Definir critérios de inclusão e exclusão para cada estudo | Concluído | A web permite consultar, cadastrar, editar e ordenar critérios; integração com a API. |
| RF06 | Definir visitas previstas e suas atividades | Parcial | As telas permitem consultar, cadastrar e editar visitas e atividades, mas os dados permanecem somente em memória no frontend e não são persistidos pela API. |
| RF07 | Gerenciar estados do estudo (planejamento, recrutamento, execução e encerrado) | Concluído | A web e a API permitem avançar sequencialmente entre os estados, com autorização e validação das transições. |
| RF08 | Cadastrar candidatos vinculados a um estudo | Concluído | Coordenador cadastra candidatos; a interface permite listar, filtrar e consultar dados persistidos pela API. |
| RF09 | Registrar avaliação dos critérios de elegibilidade | Concluído | A web permite avaliar critérios, consultar o resultado e acessar o histórico; registros integrados à API. |
| RF10 | Registrar consentimento simulado do candidato | Concluído | A web registra e consulta o aceite simulado na API. O consentimento é acadêmico, fictício e não equivale a consentimento legal. |
| RF11 | Incluir candidatos elegíveis com consentimento, respeitando o limite de vagas | Concluído | A web confirma a inclusão pela API; o backend verifica elegibilidade mais recente, aceite, vínculo ao estudo, duplicidade e vagas, persistindo a inclusão. |

“Concluído” e “Parcial” referem-se à implementação no escopo web/API descrito acima; não significam que a release tenha sido formalmente validada por uma tag. No escopo proposto até RF11, RF06 é a pendência funcional identificada.

## 3. Funcionalidades entregues

O documento do projeto pede capturas reais das interfaces, incluindo exemplos de sucesso e erro/validação. Os gráficos de burndown já estão versionados em `imagens/`; as capturas das interfaces ainda precisam ser adicionadas. Protótipos não substituem evidências da implementação.

| RF | Comportamento implementado | Captura de sucesso | Captura de erro/validação |
|---|---|---|---|
| RF01 — Usuários | Cadastro, consulta, edição, busca, filtro e desativação administrativa; suporte aos quatro perfis. | Adicionar `imagens/rf01-usuarios-sucesso.png` | Adicionar `imagens/rf01-usuarios-validacao.png` |
| RF02 — Autenticação | Login web com JWT e logout local; sem revogação do token no servidor. Mobile usa autenticação simulada. | Adicionar `imagens/rf02-login-sucesso.png` | Adicionar `imagens/rf02-login-credenciais-invalidas.png` |
| RF03 — Permissões | Restrições por perfil na API e nas rotas/ações web. | Adicionar `imagens/rf03-permissao-acesso.png` | Adicionar `imagens/rf03-permissao-negada.png` |
| RF04 — Estudos | Cadastro, consulta/listagem e atualização pela API e pela web, com validação dos dados. | Adicionar `imagens/rf04-estudos-sucesso.png` | Adicionar `imagens/rf04-estudos-validacao.png` |
| RF05 — Critérios | Cadastro, edição, ordenação e consulta de critérios por estudo, integrados à API. | Adicionar `imagens/rf05-criterios-sucesso.png` | Adicionar `imagens/rf05-criterios-validacao.png` |
| RF06 — Visitas previstas | Interface permite cadastrar/editar visitas e atividades, mas não persiste as alterações. | Adicionar `imagens/rf06-visitas-interface.png` (demonstrar somente o estado atual, sem sugerir persistência) | Adicionar `imagens/rf06-visitas-validacao.png` |
| RF07 — Estados do estudo | Transições sequenciais com confirmação e validação pela API. | Adicionar `imagens/rf07-transicao-sucesso.png` | Adicionar `imagens/rf07-transicao-invalida.png` |
| RF08 — Candidatos | Cadastro e consulta de candidatos por estudo, integrados à API. | Adicionar `imagens/rf08-candidatos-sucesso.png` | Adicionar `imagens/rf08-candidatos-validacao.png` |
| RF09 — Elegibilidade | Registro e consulta de avaliações e histórico por critério. | Adicionar `imagens/rf09-elegibilidade-sucesso.png` | Adicionar `imagens/rf09-elegibilidade-validacao.png` |
| RF10 — Consentimento simulado | Registro e consulta do aceite fictício pela API. | Adicionar `imagens/rf10-consentimento-sucesso.png` | Adicionar `imagens/rf10-consentimento-validacao.png` |
| RF11 — Inclusão | Inclusão persistida após validação de elegibilidade, aceite e vagas disponíveis. | Adicionar `imagens/rf11-inclusao-sucesso.png` | Adicionar `imagens/rf11-inclusao-regra-negocio.png` |

As capturas acima são espaços reservados: salve os arquivos indicados em `releases/release1/imagens/` e transforme os caminhos em links Markdown ou incorpore as imagens, por exemplo `![RF01 — cadastro concluído](imagens/rf01-usuarios-sucesso.png)`. Para o mobile demonstrativo, podem ser adicionadas `imagens/mobile-login.png`, `imagens/mobile-estudos.png` e `imagens/mobile-visitas.png`, identificando-as explicitamente como telas com dados simulados.

## 4. Arquitetura e stack tecnológica

O ClinicalStudyPB está organizado em um monorepositório com backend, aplicação web e aplicação mobile:

- **Backend:** Java 21 e Spring Boot 3.3.5; API REST, Spring Security, autenticação JWT, Spring Data JPA, Flyway e PostgreSQL 16. A API é documentada com OpenAPI/Swagger UI.
- **Web:** React 19.3.1, TypeScript 5.9.3 e Vite 8.3.4; autenticação, usuários e estudos consomem a API.
- **Mobile:** React Native 0.88.0, Expo ~58.0.16 e React 19.3.0; protótipo demonstrativo com dados/autenticação simulados, ainda sem integração funcional com a API.

O backend utiliza Controllers, Services e Repositories, com DTOs para transferência e validação de dados. O Docker Compose disponibiliza o PostgreSQL; as migrações Flyway são aplicadas pelo backend.

As aplicações que já estão integradas consomem a API REST em JSON. A configuração usa variáveis de ambiente e dados de demonstração fictícios. A integração mobile ainda não foi concluída. O workflow do GitHub Actions contém validações para web e backend; não foi localizada evidência de uma execução associada à tag `release1`.

Para mais detalhes, consultar o [README principal](../../../README.md) e o documento de [organização e padrões](../../organizacao-e-padroes.md).

**Diferenças em relação à proposta da Release 1:** RF06 tem telas demonstrativas, mas sem persistência no backend; logout web encerra a sessão local, sem revogação do JWT no servidor; mobile não está integrado funcionalmente à API. As demais funcionalidades RF01–RF05 e RF07–RF11 estão implementadas no fluxo web/API conforme descrito acima. A proposta também prevê testes e correção de defeitos: há suítes automatizadas registradas, mas ainda faltam evidências visuais e uma execução de CI vinculadas à tag da entrega.

## 5. Testes e cobertura

Não há tag `release1` para vincular os resultados à entrega histórica. A verificação backend abaixo foi executada em 09/11/2026 no `HEAD` `8111941a830e6d5e767a6b967ac89558a854630d` (Windows); os resultados web e mobile são os últimos registrados nos respectivos READMEs e não foram reexecutados nesta atualização.

| Indicador | Resultado |
|---|---|
| Tag avaliada | `release1` não encontrada; os resultados não representam uma validação por tag |
| Commit da verificação backend | `8111941a830e6d5e767a6b967ac89558a854630d` |
| Data e ambiente da verificação backend | 09/11/2026, Windows; Java 21 |
| Testes backend (JUnit) | `mvn -f backend\pom.xml "-DforkCount=1" verify`: 241 executados, 241 aprovados, 0 falhos, 0 ignorados |
| Cobertura backend (JaCoCo) | 89% de linhas no relatório agregado (589/659); cobertura de branches: 87%. O gate configurado de 80% passou. O agregado cobre o backend inteiro, não somente RF01–RF11. |
| Relatório JaCoCo | Gerado em `backend/target/site/jacoco/` pela execução acima; ainda não publicado como artefato |
| Testes web | Último registro no [README web](../../../web/README.md) (09/11/2026): 267 aprovados (208 Vitest e 59 Node); não reexecutados nesta atualização porque `web/node_modules` não está instalado |
| Lint / build web | Último registro no [README web](../../../web/README.md) (09/11/2026): ambos aprovados; não reexecutados nesta atualização |
| Testes mobile | Último registro no [README mobile](../../../mobile/README.md): 4 suítes, 21 testes aprovados e 90% de cobertura de linhas; testes de interface com autenticação/dados simulados. Não reexecutados porque `mobile/node_modules` não está instalado |
| Execução do GitHub Actions | [Workflow de CI](../../../.github/workflows/ci.yml) existente; não foi localizada execução vinculada a `release1` |

### Como reproduzir os testes

#### Web

Requisitos: Node.js na versão indicada em `web/.nvmrc` e npm compatível com o projeto.

```bash
cd web
npm ci
npm run lint
npm test
npm run build
```

O resultado registrado em `web/README.md` é de 09/11/2026 e não foi reexecutado nesta atualização. Instalar as dependências antes dos comandos quando necessário.

#### Backend

Executar a partir da raiz do repositório. Como o Maven Wrapper não está versionado neste clone, foi usado o Maven instalado:

```powershell
mvn -f backend\pom.xml "-DforkCount=1" verify
```

A última execução do comando passou com 241 testes e gerou o relatório JaCoCo. O percentual de 89% é agregado; não deve ser interpretado como cobertura exclusiva do código de RF01–RF11.

#### Mobile

Executar em `mobile/`:

```bash
npm ci
npm run test:ci
```

O `package.json` define `test:ci` como Jest em modo CI com cobertura. O último resultado documentado (4 suítes, 21 testes) usa fluxos simulados e não demonstra integração mobile com a API.

## 6. Problemas conhecidos e pendências

Registrar nesta seção os problemas identificados durante a validação da release, incluindo o impacto e a situação de cada item.

| Pendência | Impacto | Situação |
|---|---|---|
| Persistir RF06 (visitas previstas e atividades) pela API, em vez de manter os dados somente em memória no web | Esse requisito da proposta não está concluído funcionalmente | Pendente |
| Criar a tag `release1`, associá-la ao commit aprovado e registrar a data efetiva | Impede identificar a versão histórica avaliada | Pendente |
| Adicionar capturas reais de sucesso e erro para RF01–RF11 | Impede comprovar visualmente os fluxos da interface | Pendente |
| Executar web e mobile no ambiente final e vincular os resultados à tag | Os registros atuais não comprovam a versão da release; mobile continua baseado em mocks | Pendente |
| Registrar uma execução do GitHub Actions associada ao commit da release | Não há evidência da validação contínua da versão entregue | Pendente |
| Registrar PBIs/tasks, burndown e revisão das Sprints 1 e 2 a partir do Azure DevOps/equipe | Não é possível rastrear planejamento, progresso, impedimentos e melhorias | Pendente |
| Confirmar histórico de entrega e alterações em relação ao plano | O `HEAD` atual não está associado à tag histórica das Sprints 1 e 2 | Pendente |

Após a conclusão das verificações, atualizar a tabela, removendo as pendências resolvidas e registrando eventuais problemas que permaneçam abertos.

## 7. Processo de desenvolvimento

### 7.1 Sprint 1

**Objetivo da sprint:** estabelecer a estrutura inicial do ClinicalStudyPB e desenvolver as funcionalidades fundamentais de gerenciamento de usuários, autenticação, autorização e cadastro de estudos, juntamente com a infraestrutura e a documentação necessárias para a evolução do sistema.

**Período planejado:** 13/10 a 26/10/2026, conforme o cronograma do documento do projeto.

**Escopo previsto na proposta:** configuração do repositório e arquitetura, estrutura inicial de backend/web/mobile, RF01–RF04 e protótipos navegáveis.

**Resultado observado no repositório:** backend com autenticação, autorização, usuários e estudos; interface web funcional para esses fluxos; estrutura mobile demonstrativa. RF01 e RF04 estão implementados na web/API; RF02 e RF03 estão parcialmente implementados pelas limitações descritas na seção 2.

**PBIs/tasks:** IDs, títulos, responsáveis, esforço e estados finais não constam na proposta anexada; devem ser transcritos do Azure DevOps, sem inferência a partir do estado atual do código.

### 7.2 Sprint 2

**Objetivo/período planejado:** implementar RF05–RF11, integrar telas web com o backend e testar/corrigir defeitos; 27/10 a 09/11/2026, conforme a proposta da release.

**Resultado observado no repositório:** critérios, transições de estado, candidatos, avaliações de elegibilidade, consentimento simulado e inclusão estão integrados à API e cobertos pela interface web. O fluxo principal da entrega (cadastrar estudo, avaliar candidatos e incluir participantes) está disponível com persistência no backend. RF06 (visitas e atividades previstas) tem telas, mas seus dados ficam somente em memória no frontend.

**PBIs/tasks:** IDs, títulos, responsáveis, esforço e estados finais não constam na proposta anexada; consultar o Azure DevOps.

### 7.3 Papéis e contribuições

#### Sprint 1

| Integrante | Papel |
|---|---|---|
| Leonardo Ferreira | Gerente / Líder técnico |
| Alissom Rodrigues | Desenvolvedor Backend |
| Raiff Telecio | Desenvolvedor Web |
| João Gabriel | Desenvolvedor Web |
| Joaquim Laureano | Desenvolvedor Mobile |
| Antonio Lins | QA |

#### Sprint 2

| Integrante | Papel |
|---|---|
| Alissom Rodrigues | Gerente / Líder técnico |
| Leonardo Ferreira | Desenvolvedor Backend |
| Raiff Telecio | Desenvolvedor Web |
| João Gabriel | Desenvolvedor Web |
| Joaquim Laureano | Desenvolvedor Mobile |
| Antonio Lins | QA |

Planejamento, documentação, testes e revisão de código são responsabilidades compartilhadas pela equipe nas duas sprints.

### 7.4 Burndown

**Sprint 1 — gráfico do Azure DevOps:**

![Burndown da Sprint 1 (13/10/2026 a 26/10/2026)](imagens/Burndown_sprint1.png)

**Análise Sprint 1:** o trabalho restante permaneceu próximo de 120 até 22/10 e caiu para zero no fim do período, enquanto a linha ideal decrescia gradualmente. O relatório indica variação total do escopo de `-121` e `0%` concluído, apesar de `0` trabalho restante; esses indicadores são inconsistentes entre si e devem ser conferidos no Azure DevOps antes de interpretar o desempenho.

**Sprint 2 — gráfico do Azure DevOps:**

![Burndown da Sprint 2 (27/10/2026 a 09/11/2026)](imagens/Burndown_sprint2.png)

**Análise Sprint 2:** o trabalho restante cai acentuadamente no início (de aproximadamente 490 para 120 em 28/10), depois diminui gradualmente até zero no fim do período. O relatório indica variação total do escopo de `-490` e `0%` concluído, embora mostre `0` trabalho restante; validar a configuração e os dados do relatório no Azure DevOps antes de tirar conclusões sobre o progresso planejado versus realizado.

### 7.5 Revisão das sprints

**Entrega observada:** fluxo web/API para cadastrar estudo, avaliar candidatos e incluir participantes; isso satisfaz o objetivo funcional principal da proposta.

**Impedimentos encontrados:** não registrados nesta documentação; confirmar com a equipe antes de declarar que não houve impedimentos.

**Melhorias para a próxima sprint:** pendentes de confirmação com a equipe.

## 8. Critérios para finalizar a documentação da release

Antes de considerar este documento concluído, confirmar os seguintes itens:

- [ ] A tag `release1` existe e aponta para o commit avaliado (não encontrada neste clone).
- [ ] A data efetiva da entrega foi registrada (a proposta indica 09/11/2026).
- [x] RF01 a RF11 foram classificados conforme a implementação encontrada no `HEAD`; falta associar à versão histórica da release.
- [ ] As capturas de tela reais da interface indicadas na seção 3 foram adicionadas; os dois gráficos de burndown já estão incluídos.
- [x] A suíte backend e o gate JaCoCo foram executados no `HEAD`; resultados registrados acima.
- [ ] Testes web e mobile executados e resultados vinculados ao commit da release.
- [x] A cobertura JaCoCo foi medida no backend agregado (89% de linhas; gate mínimo de 80% aprovado).
- [ ] O GitHub Actions foi executado para a tag e o link correspondente foi registrado.
- [ ] PBIs/tasks das Sprints 1 e 2 foram documentados; gráficos de burndown incluídos, mas indicadores e análise precisam de validação no Azure DevOps.
- [ ] O requisito RF06 foi integrado à API e seus dados são persistidos.
- [x] As limitações e pendências conhecidas foram atualizadas.

**Responsável pela documentação:** Antonio Lins — QA / DevOps.

**Observação final:** completar os itens pendentes somente com informações verificadas no repositório, nos relatórios de execução, no Azure DevOps ou no GitHub. Os resultados do `HEAD` não devem ser apresentados como resultados de `release1` até que a tag e o commit correspondente sejam confirmados.