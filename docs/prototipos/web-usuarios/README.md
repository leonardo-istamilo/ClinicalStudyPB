# ClinicalStudyPB — Protótipo navegável da Sprint 1

**Responsável:** Raiff — Desenvolvedor Web 1  
**Azure DevOps:** Task #3313 — Protótipo de login e usuários  
**Requisitos demonstrados:** RF01 (gestão de usuários), RF02 (login/logout) e RF03 (permissões)  
**Stack real escolhida pela equipe:** React + TypeScript (web), Spring Boot (backend), React Native + Expo (mobile), PostgreSQL (banco).

## Sumário

- [ClinicalStudyPB — Protótipo navegável da Sprint 1](#clinicalstudypb--protótipo-navegável-da-sprint-1)
- [Como abrir](#como-abrir)
- [Como navegar](#como-navegar)
- [Limitações importantes](#limitações-importantes)
- [Como versionar sem interferir no frontend](#como-versionar-sem-interferir-no-frontend)

## Como abrir

Abra `index.html` com **duplo clique**. Funciona no navegador, sem instalar Figma, Node ou dependências.

## Como navegar

1. Na tela de login, clique em **Administrador** para preencher os dados, depois em **Entrar no sistema**.
2. Na listagem, pesquise pelo nome/e-mail, filtre perfis e clique em **Novo usuário**.
3. Teste cadastro, edição, ativação e desativação de usuários.
4. Clique em **Sair do sistema**.
5. Retorne à tela de login e selecione **Pesquisador** para ver a simulação de acesso restrito.

**Contas de demonstração (não são credenciais reais):**

| Perfil | E-mail | Senha fictícia |
|---|---|---|
| Administrador | admin@clinicalstudypb.test | Demo@123 |
| Pesquisador | pesquisador@clinicalstudypb.test | Demo@123 |

## Limitações importantes

- Este arquivo é um **protótipo interativo independente**, feito em HTML/CSS/JavaScript. **Não é a aplicação React final**.
- Login, permissões, ações de cadastro, edição e ativação são **simulados em memória**; os dados são fictícios e se perdem ao atualizar a página.
- Não existe integração com Spring Boot, banco PostgreSQL ou autenticação segura neste protótipo.
- RF01, RF02 e RF03 devem permanecer como requisitos **em desenvolvimento**, até a implementação efetiva no sistema real.
- As telas seguem a proposta de interface institucional e podem orientar sua implementação em React com Tailwind CSS.

## Como versionar sem interferir no frontend

Copie este `index.html` para `docs/prototipos/web-usuarios/index.html` no repositório do grupo e abra uma branch exclusiva para a **Task #3313**. Recomende incluir o link relativo ao protótipo no `releases/release1/README.md`.

Exemplo Markdown para a documentação:

```md
### Protótipo navegável web — autenticação e usuários

- Responsável: Raiff — Desenvolvedor Web 1
- Requisitos: RF01, RF02 e RF03
- [Abrir protótipo local (HTML)](../../docs/prototipos/web-usuarios/index.html)
- Protótipo interativo, com dados fictícios e autenticação simulada, sem conexão com API.
```

> Observação: o Markdown acima é relativo à localização `releases/release1/README.md`; ajuste caso o arquivo seja movido para outra pasta.
