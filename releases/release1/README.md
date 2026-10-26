# Release 1 — ClinicalStudyPB

> **Status do documento:** esqueleto criado pelo QA/DevOps. Tudo marcado com **[PREENCHER]** depende de informação da equipe ou de evidência ainda não coletada. Não preencher com dados que não foram verificados no código.

- **Tag exigida:** `release1`
- **Commit avaliado:** [PREENCHER — hash da tag]
- **Data da entrega:** [PREENCHER]
- **Sprints abrangidas:** Sprint 1 [PREENCHER se houver outras]

## 1. Objetivo da entrega

[PREENCHER — objetivo da Release 1 em 2 ou 3 frases. Base: estrutura do monorepo, usuários, autenticação, controle de acesso por perfil e cadastro de estudos (RF01 a RF04).]

## 2. Requisitos da release

Marcar cada linha como **Concluído**, **Parcial** ou **Sem implementação**, com justificativa. Só marcar "Concluído" depois de verificar no código e ter evidência.

| RF | Descrição | Situação | Justificativa / evidência |
|---|---|---|---|
| RF01 | Cadastrar e gerenciar usuários nos quatro perfis | [PREENCHER] | [PREENCHER] |
| RF02 | Autenticar e encerrar sessão | [PREENCHER] | [PREENCHER] |
| RF03 | Restringir funcionalidades conforme perfil | [PREENCHER] | [PREENCHER] |
| RF04 | Cadastrar estudos (título, objetivo, responsável, datas, limite) | [PREENCHER] | [PREENCHER] |

## 3. Funcionalidades entregues

Capturas reais das telas, com dados fictícios. Protótipos não valem como prova de implementação.

| Exemplo | Sucesso | Erro ou validação |
|---|---|---|
| RF01 — Usuários | [PREENCHER — imagem] | [PREENCHER — imagem] |
| RF02 — Autenticação | [PREENCHER — imagem] | [PREENCHER — imagem] |
| RF03 — Permissões | [PREENCHER — imagem] | [PREENCHER — imagem] |
| RF04 — Estudos | [PREENCHER — imagem] | [PREENCHER — imagem] |

Caminho sugerido para as imagens: `docs/evidencias/release1/web/` e `docs/evidencias/release1/mobile/`.

## 4. Arquitetura e stack

Resumo (detalhes no [README principal](../../README.md) e em [organização e padrões](../../docs/organizacao-e-padroes.md)):

- Monorepo com backend (Spring Boot), web (React + TypeScript) e mobile (React Native + Expo).
- Backend único em camadas Controller, Service e Repository, com DTOs.
- Web e mobile consomem a mesma API REST/JSON; somente o backend acessa o banco.

**Alterações em relação ao planejamento inicial:** [PREENCHER ou "nenhuma"]

## 5. Testes e cobertura

| Indicador | Resultado |
|---|---|
| Tag / commit avaliado | [PREENCHER] |
| Data e ambiente da execução | [PREENCHER] |
| Testes web (Vitest) | [PREENCHER — total / aprovados / falhos] |
| Testes backend (JUnit) | [PREENCHER] |
| Testes mobile | [PREENCHER] |
| Cobertura de linhas do código de negócio do backend (JaCoCo) | [PREENCHER]% — meta do enunciado: 80% |
| Escopo da cobertura e exclusões justificadas | [PREENCHER] |
| Execução da CI (link) | [PREENCHER] |
| Relatório JaCoCo (link ou artefato da CI) | [PREENCHER] |

**Como reproduzir:**

```bash
# Web (Node 24; ver web/.nvmrc)
cd web
npm ci
npm run lint
npm test
npm run build

# Backend (depois que o pom.xml existir)
cd backend
./mvnw verify
```

## 6. Problemas conhecidos e pendências

- [PREENCHER — ex.: itens do README principal que continuam "a confirmar"]
- [PREENCHER]

## 7. Processo de desenvolvimento

### Sprint 1

- **Objetivo da sprint:** [PREENCHER]
- **Período:** [PREENCHER]
- **PBIs e tasks planejadas:** [PREENCHER — copiar do Azure DevOps com ID, título, responsável e esforço]
- **Papéis e contribuições:**

| Integrante | Papel | Contribuição na sprint |
|---|---|---|
| Leonardo Ferreira | Líder técnico / Gerente | [PREENCHER] |
| Alissom | Desenvolvedor Backend | [PREENCHER] |
| Raiff | Desenvolvedor Web | [PREENCHER] |
| João Gabriel | Desenvolvedor Web | [PREENCHER] |
| Joaquim | Desenvolvedor Mobile | [PREENCHER] |
| Antonio | QA / DevOps | [PREENCHER] |

- **Burndown (Azure DevOps):** [PREENCHER — imagem em `docs/evidencias/release1/`]
- **Análise do burndown:** [PREENCHER]
- **Revisão da sprint — impedimentos:** [PREENCHER]
- **Revisão da sprint — melhorias para a próxima:** [PREENCHER]
