# Release 1 — ClinicalStudyPB

- **Status do documento:** em preparação para validação final.
- **Tag exigida:** `release1`
- **Commit avaliado:** [PREENCHER — hash real do commit associado à tag]
- **Data da entrega:** [PREENCHER — data real da entrega]
- **Sprints abrangidas:** Sprint 1 [confirmar se há outras]

## 1. Objetivo da entrega

A Release 1 tem como objetivo disponibilizar a estrutura inicial do sistema ClinicalStudyPB, incluindo o backend desenvolvido com Spring Boot, a aplicação web com React e TypeScript e a aplicação mobile com React Native e Expo.

O escopo da entrega contempla o gerenciamento de usuários, a autenticação, o controle de acesso por perfil e o cadastro de estudos, conforme os requisitos funcionais RF01 a RF04.

A validação final da release deve ser acompanhada de evidências das funcionalidades implementadas, resultados dos testes automatizados, informações de cobertura de código e documentação da versão entregue.

## 2. Requisitos da release

A situação de cada requisito deverá ser confirmada por meio do código-fonte, dos testes automatizados e de evidências da aplicação.

| RF | Descrição | Situação | Justificativa / evidência |
|---|---|---|---|
| RF01 | Cadastrar e gerenciar usuários nos quatro perfis | A validar | Verificar cadastro, listagem, edição, validações e suporte aos quatro perfis. Registrar evidências das operações realizadas. |
| RF02 | Autenticar e encerrar sessão | A validar | Verificar login com credenciais válidas e inválidas, tratamento de erros e encerramento da sessão. |
| RF03 | Restringir funcionalidades conforme perfil | A validar | Verificar as permissões no backend e a proteção das rotas e funcionalidades da aplicação web. |
| RF04 | Cadastrar estudos (título, objetivo, responsável, datas e limite) | A validar | Verificar formulário, validações, integração com a API e persistência dos estudos. |

A situação final de cada requisito deverá ser classificada como **Concluído**, **Parcial** ou **Sem implementação**, conforme o resultado da validação.

## 3. Funcionalidades entregues

Esta seção deverá conter capturas de tela reais da aplicação em execução, utilizando dados fictícios. Protótipos de interface não substituem evidências da implementação funcional.

| Exemplo | Evidência de sucesso | Evidência de erro ou validação |
|---|---|---|
| RF01 — Usuários | [ADICIONAR — captura real da listagem ou do cadastro de usuário] | [ADICIONAR — captura real de validação ou mensagem de erro] |
| RF02 — Autenticação | [ADICIONAR — captura real do login bem-sucedido] | [ADICIONAR — captura real de credenciais inválidas ou erro de autenticação] |
| RF03 — Permissões | [ADICIONAR — captura real de acesso autorizado conforme o perfil] | [ADICIONAR — captura real de acesso negado ou rota protegida] |
| RF04 — Estudos | [ADICIONAR — captura real do cadastro ou da listagem de estudos] | [ADICIONAR — captura real de validação dos campos do formulário] |

### Organização das evidências

Sugestão de estrutura para armazenar as imagens:

- `docs/evidencias/release1/web/`
- `docs/evidencias/release1/mobile/`

As imagens devem corresponder à versão avaliada e ser identificadas pelo requisito funcional relacionado.

## 4. Arquitetura e stack tecnológica

O ClinicalStudyPB está organizado em um monorepositório com três componentes principais:

- **Backend:** Spring Boot, responsável pelas regras de negócio, autenticação, autorização e acesso aos dados.
- **Web:** React e TypeScript, responsável pela interface web e pelo consumo da API.
- **Mobile:** React Native e Expo, responsável pela aplicação móvel.

O backend utiliza uma organização em camadas, com Controllers, Services e Repositories, além de DTOs para transferência e validação de dados.

As aplicações web e mobile consomem a API REST por meio de requisições HTTP com dados em JSON. O acesso ao banco de dados PostgreSQL é realizado pelo backend.

A configuração do ambiente utiliza variáveis de ambiente para os parâmetros necessários à execução, evitando a inclusão de credenciais reais no repositório.

Para mais detalhes, consultar o [README principal](../../README.md) e o documento de [organização e padrões](../../docs/organizacao-e-padroes.md).

**Alterações em relação ao planejamento inicial:** [PREENCHER com as alterações confirmadas durante o desenvolvimento ou registrar "Nenhuma alteração identificada", após a comparação com o planejamento.]

## 5. Testes e cobertura

Os resultados desta seção devem corresponder à execução efetiva dos testes sobre o commit avaliado. Não utilizar resultados antigos como se fossem de uma nova execução.

| Indicador | Resultado |
|---|---|
| Tag avaliada | `release1` — confirmar a existência da tag |
| Commit avaliado | [PREENCHER — hash completo do commit] |
| Data e ambiente da execução | [PREENCHER — data, sistema operacional e versões das ferramentas] |
| Testes web (Vitest) | [PREENCHER — total, aprovados e falhos] |
| Lint web | [PREENCHER — aprovado ou falhou] |
| Build web | [PREENCHER — aprovado ou falhou] |
| Testes backend (JUnit) | [PREENCHER — total, aprovados, falhos e ignorados] |
| Testes mobile | [PREENCHER — resultado da execução dos testes configurados] |
| Cobertura de linhas do código de negócio do backend (JaCoCo) | [PREENCHER]% — meta de referência: 80% |
| Escopo da cobertura e exclusões justificadas | [PREENCHER — pacotes incluídos e exclusões efetivamente configuradas] |
| Execução do GitHub Actions | [ADICIONAR — link da execução correspondente ao commit] |
| Relatório JaCoCo | [ADICIONAR — link do relatório ou artefato da execução] |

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

Registrar o resultado de cada comando e corrigir eventuais falhas antes da entrega.

#### Backend

Executar os comandos a partir da raiz do repositório:

```bash
cd backend
./mvnw verify
```

No Windows, utilizar o wrapper correspondente:

```powershell
cd backend
.\mvnw.cmd verify
```

A execução deverá validar os testes do backend e gerar os relatórios configurados no projeto, incluindo o relatório JaCoCo, caso a configuração esteja ativa e a execução seja concluída com sucesso.

O percentual de cobertura deverá ser obtido do relatório gerado. Não considerar a meta de 80% como um resultado alcançado sem verificar os dados.

#### Mobile

Executar os comandos de instalação, validação e testes definidos no `package.json` do projeto mobile. Registrar os comandos utilizados e os resultados reais.

[ADICIONAR — comandos confirmados no projeto mobile e resultados da execução.]

## 6. Problemas conhecidos e pendências

Registrar nesta seção os problemas identificados durante a validação da release, incluindo o impacto e a situação de cada item.

| Pendência | Impacto | Situação |
|---|---|---|
| Validar os requisitos RF01 a RF04 com evidências da aplicação | Impede a confirmação integral do escopo funcional | Pendente de validação |
| Registrar resultados atuais dos testes web e backend | Impede a comprovação dos resultados da versão avaliada | Pendente de execução |
| Confirmar cobertura de código do backend com JaCoCo | Impede confirmar o atendimento à meta de cobertura | Pendente de medição |
| Confirmar execução bem-sucedida do GitHub Actions | Impede comprovar a validação automatizada da release | Pendente de verificação |
| Completar as evidências das funcionalidades | Reduz a rastreabilidade da entrega | Pendente de documentação |
| Preencher os dados finais da release e da Sprint 1 | Mantém a documentação incompleta | Pendente de preenchimento |

Após a conclusão das verificações, atualizar a tabela, removendo as pendências resolvidas e registrando eventuais problemas que permaneçam abertos.

## 7. Processo de desenvolvimento

### 7.1 Sprint 1

**Objetivo da sprint:** estabelecer a estrutura inicial do ClinicalStudyPB e desenvolver as funcionalidades fundamentais de gerenciamento de usuários, autenticação, autorização e cadastro de estudos, juntamente com a infraestrutura e a documentação necessárias para a evolução do sistema.

**Período:** [PREENCHER — datas reais de início e término da sprint.]

**PBIs e tasks planejadas:** [PREENCHER — registrar os itens do Azure DevOps relacionados à Sprint 1, incluindo ID, título, responsável, esforço e estado final.]

### 7.2 Papéis e contribuições

| Integrante | Papel | Contribuição na sprint |
|---|---|---|
| Leonardo Ferreira | Líder técnico / Gerente | Definição da arquitetura, organização do repositório, padrões de desenvolvimento e configurações compartilhadas, conforme as tasks atribuídas. |
| Alissom Rodrigues | Desenvolvedor Backend | Implementação das estruturas do backend, persistência, entidades, serviços e endpoints, conforme as tasks atribuídas. |
| Raiff Telecio | Desenvolvedor Web | Desenvolvimento das funcionalidades web relacionadas a usuários e autenticação, conforme as tasks atribuídas. |
| João Gabriel | Desenvolvedor Web | Desenvolvimento das funcionalidades web relacionadas ao layout, navegação e estudos, conforme as tasks atribuídas. |
| Joaquim Laureano | Desenvolvedor Mobile | Estruturação da aplicação mobile, navegação e documentação relacionada, conforme as tasks atribuídas. |
| Antonio Lins | QA / DevOps | Criação e configuração de testes backend e web, testes de autenticação e autorização, configuração do JaCoCo, GitHub Actions, smoke test, lint e documentação da release, conforme as tasks atribuídas. |

As contribuições devem ser ajustadas caso o histórico do Azure DevOps ou dos commits indique atividades diferentes das descritas.

### 7.3 Burndown

**Evidência:** [ADICIONAR — captura real do gráfico de burndown da Sprint 1 no Azure DevOps.]

Armazenar a imagem em `docs/evidencias/release1/`.

**Análise do burndown:** [PREENCHER — descrever a evolução do trabalho, a comparação entre o planejado e o realizado e eventuais desvios observados no gráfico.]

### 7.4 Revisão da sprint

**Impedimentos encontrados:** [PREENCHER — registrar impedimentos reais enfrentados pela equipe. Se nenhum foi registrado, informar isso após confirmar com os integrantes.]

**Melhorias para a próxima sprint:** [PREENCHER — registrar ações de melhoria acordadas pela equipe, como automatização de testes, atualização contínua da documentação e validação antecipada da integração entre os componentes.]

## 8. Critérios para finalizar a documentação da release

Antes de considerar este documento concluído, confirmar os seguintes itens:

- [ ] A tag `release1` existe e aponta para o commit avaliado.
- [ ] A data da entrega foi registrada.
- [ ] Os requisitos RF01 a RF04 foram verificados e classificados.
- [ ] As capturas de tela reais foram adicionadas.
- [ ] Os testes web e backend foram executados e seus resultados registrados.
- [ ] Os testes mobile foram verificados conforme a configuração existente.
- [ ] A cobertura JaCoCo foi medida e comparada com a meta de referência de 80%.
- [ ] O GitHub Actions foi executado e o link correspondente foi registrado.
- [ ] As informações da Sprint 1 e o burndown foram documentados.
- [ ] As pendências conhecidas foram atualizadas.

**Responsável pela documentação:** Antonio Lins — QA / DevOps.

**Observação final:** os campos pendentes devem ser preenchidos somente com informações verificadas no repositório, nos relatórios de execução, no Azure DevOps ou no GitHub.