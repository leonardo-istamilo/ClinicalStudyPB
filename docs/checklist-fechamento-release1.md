# Checklist de fechamento da Release 1 — Sprints 1 e 2

Base: seções 7 e 10 do documento acadêmico ProjetoES2-2026.2.pdf, [registro da Release 1](../releases/release1/README.md), histórico Git analisado e esclarecimentos de Leonardo. Este checklist trata do fechamento da entrega existente. As implementações e validações não concluídas seguem para a Release 2, sem serem declaradas atendidas na Release 1.

`[x]` identifica trabalho registrado no histórico/documentação ou informado como concluído por Leonardo; não equivale automaticamente a aceite formal ou execução validada. As responsabilidades de fechamento abaixo são uma proposta por área, a conciliar com a equipe. O fechamento informado da Sprint 2 é de 56 Tasks concluídas e sete transferidas.

## Leonardo — líder técnico na Sprint 1 e backend na Sprint 2

- [x] Estruturar o monorepositório e documentar padrões, arquitetura, permissões e diagramas.
- [x] Concluir suas atribuições originais de backend da Sprint 2, conforme fechamento informado.
- [x] Documentar contribuições técnicas, 15 PRs criados e 18 merges no recorte analisado.
- [x] Registrar a evolução da arquitetura e reconstruir as entregas da Sprint 1 por commits.
- [ ] Confirmar com a equipe o aceite das entregas, impedimentos e melhorias efetivamente acordadas na Sprint 1; completar o relato sem presumir uma ata existente.
- [ ] Com Antonio, disponibilizar resultados dos testes backend e cobertura, identificando o commit e o recorte do código de negócio.
- [ ] Salvar e vincular a captura do PBI #3930 e registrar que as três pendências QA eram de Antonio na Sprint 2 e passaram para Leonardo na Sprint 3.

## Alissom — backend na Sprint 1 e líder técnico na Sprint 2

- [x] Contribuir com a base backend, autenticação, persistência e estudos.
- [x] Concluir suas atribuições registradas na Sprint 2, incluindo modelagem/regras de critérios, estados, candidatos, visitas e consentimento.
- [ ] Consolidar o relato da Sprint 2: entregas aceitas, impedimentos e ações de melhoria acordadas.
- [ ] Completar a análise do burndown da Sprint 2, explicando planejado versus realizado e os indicadores inconsistentes.
- [ ] Conferir se as tabelas históricas e o resumo final deixam claras as sete Tasks transferidas.
- [ ] Complementar a rastreabilidade de suas contribuições com links de PRs/commits quando ainda ausentes.
- [ ] Coordenar com a equipe a escolha do commit entregue, a tag e a publicação da GitHub Release.

## Raiff — web de usuários e recrutamento

- [x] Implementar usuários, autenticação, sessão e controle de acesso web.
- [x] Concluir os fluxos web de estados, candidatos, elegibilidade, consentimento e inclusão atribuídos na Sprint 2.
- [x] Adicionar capturas de RF01–RF03 e RF07–RF11 e documentar suas contribuições.
- [x] Conferir se as capturas e descrições correspondem ao comportamento da versão entregue.
- [x] Com Antonio, disponibilizar os resultados dos testes web ligados ao commit entregue.
- [x] Preparar a demonstração dos fluxos de usuários e recrutamento, incluindo validações e limites conhecidos.

## João Gabriel Caetano — web de estudos

- [x] Implementar layout, telas de estudos, critérios e visitas e concluir suas atribuições registradas na Sprint 2.
- [x] Adicionar capturas de RF04–RF06.
- [x] Integrar visitas à API pelo PR #56, incorporado em 10/11, após o encerramento da Sprint 2.
- [ ] Conferir as evidências e descrições de RF04–RF06 na versão escolhida.
- [ ] Atualizar, com a equipe, os textos que ainda afirmam que essas capturas estão ausentes.
- [ ] Complementar a rastreabilidade individual com links de PRs/commits quando ainda ausentes.
- [ ] Preparar a demonstração de estudos, critérios e visitas previstas, distinguindo sessões autenticadas e demonstrativas.

## Joaquim — mobile

- [x] Criar a estrutura Expo, navegação e protótipo.
- [x] Implementar telas demonstrativas de login, estudos e visitas e testes de componentes.
- [x] Documentar execução e limites do aplicativo.
- [ ] Disponibilizar capturas do aplicativo entregue executando em emulador/dispositivo, incluindo sucesso e erro/validação disponíveis.
- [ ] Identificar nas evidências os dados e a autenticação simulados; não apresentar login real como entregue.
- [ ] Com Antonio, disponibilizar resultados dos testes mobile, commit testado e limitações da execução, incluindo lint/timeouts registrados.
- [ ] Salvar e vincular a captura das quatro Tasks transferidas para o PBI #3835 e registrar seu destino na Release 2.

## Antonio — QA/DevOps

- [x] Configurar testes backend/web, JaCoCo e integração contínua.
- [x] Registrar as validações #3594, #3608, #3616, #3624, #3632 e #3699 como concluídas no relatório da Sprint 2.
- [x] Ter as três pendências QA identificadas como transferidas para Leonardo na Sprint 3, conforme esclarecimento de Leonardo.
- [ ] Consolidar e publicar relatórios acessíveis de testes/cobertura da versão escolhida, com data, ambiente, comandos e commit.
- [ ] Com Leonardo, demonstrar a cobertura de pelo menos 80% das linhas de negócio do backend, excluindo código gerado e configurações; se não comprovada, registrar a lacuna. O percentual agregado não substitui esse recorte.
- [ ] Vincular a execução do GitHub Actions ao código entregue e disponibilizar os relatórios como artefatos/anexos.
- [ ] Esclarecer o escopo e a evidência de #3699, pois o registro Done não comprova sozinho login mobile integrado.
- [ ] Complementar os links de contribuições de QA/DevOps quando ainda ausentes.

## Equipe — conferência e publicação

- [ ] Revisar a matriz RF: implementado, parcial e não implementado, com justificativas e destinos das pendências.
- [ ] Conciliar os resumos com as tabelas históricas: 56 Tasks concluídas e sete transferidas, sem atribuir as três pendências QA às atribuições originais de Leonardo na Sprint 2.
- [ ] Completar a revisão de cada sprint e confirmar as contribuições dos seis integrantes. Uma seção individual por pessoa é uma forma de organizar esse registro, não uma exigência adicional do PDF.
- [ ] Corrigir referências desatualizadas a capturas ausentes, branch, datas e pendências nos READMEs principal e da release.
- [ ] Conferir instalação/execução, banco/migrations, pré-requisitos, Swagger e credenciais fictícias. Identificar o que foi realmente validado; o diagnóstico do ambiente local de Leonardo não é prova de falha do projeto.
- [ ] Garantir links acessíveis para capturas web/mobile e relatórios, sem credenciais reais.
- [ ] Escolher o commit final com código e documentação revisados e identificar qual commit foi testado. Se houver alterações de código posteriores aos testes, avaliar nova execução.
- [ ] Registrar que RF06 web/API e complementações documentais foram incorporados após o período das sprints, sem retroagir datas.
- [ ] Criar a tag `release1` apontando para a versão entregue.
- [ ] Criar a GitHub Release associada, com resumo, limitações conhecidas e link para o README da Release 1; preencher URLs e hash reais nos documentos.
- [ ] Preparar a apresentação do sistema, interfaces e testes, demonstrando o que foi entregue.

## Release 2 — trabalho transferido, fora da execução deste fechamento

Estes itens permanecem não atendidos na Release 1. Transferi-los não demonstra cumprimento dos critérios de testes/funcionalidades do documento acadêmico; sua situação deve constar na entrega.

| Responsável atual | PBI na Sprint 3 | Trabalho pendente |
|---|---|---|
| Leonardo | #3930 | #3602 — verificar testes de API/componentes de visitas previstas |
| Leonardo | #3930 | #3640 — criar/executar teste de limite e concorrência real contra PostgreSQL |
| Leonardo | #3930 | #3705 — validar Meus Estudos/Minhas Visitas em emulador/dispositivo |
| Joaquim | #3835 | #3694 — contrato de login mobile e URL da API por ambiente |
| Joaquim | #3835 | #3695 — cliente HTTP e autenticação mobile |
| Joaquim | #3835 | #3697 — armazenamento seguro de token, proteção de rotas e logout |
| Joaquim | #3835 | #3698 — testes mobile para login real |
| A definir pela equipe | A registrar | E2E ausentes, correções de lint/estabilidade e outras lacunas técnicas mantidas no registro da Release 1 |

A captura necessária para documentar o mobile entregue não substitui a validação completa da Task #3705. Publicar relatórios dos testes existentes não substitui implementar os testes pendentes de #3602/#3640.
