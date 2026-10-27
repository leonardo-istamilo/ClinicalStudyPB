# ClinicalStudyPB — Protótipo navegável da Sprint 1 (dashboard e estudos)
 
**Responsável:** João Gabriel — Desenvolvedor Web 2
**Azure DevOps:** Task #3314 — Protótipo de dashboard e estudos
**Requisito demonstrado:** RF04 (cadastro e gerenciamento de estudos)

## Sumário

- [ClinicalStudyPB — Protótipo navegável da Sprint 1 (dashboard e estudos)](#clinicalstudypb--protótipo-navegável-da-sprint-1-dashboard-e-estudos)
- [Como abrir](#como-abrir)
- [Como navegar](#como-navegar)
- [Limitações importantes](#limitações-importantes)
- [Versionamento](#versionamento)
 
## Como abrir
Abra `index.html` com duplo clique. Não requer Figma, Node ou dependências.
 
## Como navegar
1. O protótipo abre no **Dashboard** (indicadores, estudos recentes e distribuição por status).
2. Em **Estudos clínicos**, pesquise por título/código e filtre por status.
3. Clique em **Novo estudo** para testar o formulário e suas validações (título, código único, datas, meta).
4. Use o ícone de lápis para **editar** um estudo.
## Limitações importantes
- Protótipo independente em HTML/CSS/JavaScript; **não é a aplicação React final**.
- Dados fictícios, mantidos em memória (perdem-se ao atualizar a página). Sem integração com Spring Boot ou PostgreSQL.
- Mesmo estilo visual do protótipo de login e usuários (Task #3313); o menu "Gerenciar usuários" aparece desabilitado nesta demonstração.
- RF04 permanece **em desenvolvimento** até a implementação no sistema real.
## Versionamento
Copie para `docs/prototipos/web-estudos/index.html`, em branch exclusiva da Task #3314.
 
```md
### Protótipo navegável web — dashboard e estudos
 
- Responsável: João Gabriel — Desenvolvedor Web 2
- Requisito: RF04
- [Abrir protótipo local (HTML)](../../docs/prototipos/web-estudos/index.html)
- Protótipo interativo, com dados fictícios, sem conexão com API.
```
 