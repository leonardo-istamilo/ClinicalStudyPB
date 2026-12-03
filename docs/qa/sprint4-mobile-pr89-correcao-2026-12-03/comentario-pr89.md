## Atualizações do PR #89

- Login integrado à API, URL por ambiente, sessão protegida, rotas do participante e logout.
- Meus Estudos e Minhas Visitas integrados à API, com carregamento, vazio, erros e nova tentativa.
- Confirmação de presença, solicitação de reagendamento e retirada voluntária com feedback e atualização dos dados.
- Corrigidos os três problemas da revisão: 401 encerra a sessão; retornar à aba atualiza visitas; solicitações continuam visíveis no histórico, sem ações indevidas.
- Corrigido o aviso de texto vazio do Expo e adicionados 10 testes de regressão.

## Validação local

| Rodada | Resultado |
|---|---|
| R16 — revisão inicial | 87 testes mobile aprovados e 3 regressões adicionais reprovadas; backend 530, web 468 e E2E web 8 aprovados. |
| R17 — após correções | **97 testes mobile aprovados**, cobertura de linhas **90,66%** e **13 verificações com API real aprovadas**. Lint, TypeScript e bundles Android/iOS/Web aprovados. |

README e histórico de QA atualizados. As evidências da [R16](https://github.com/leonardo-istamilo/ClinicalStudyPB/blob/feature/mobile-sprint3/docs/qa/sprint4-mobile-pr89-2026-12-03/README.md) foram preservadas; a [R17](https://github.com/leonardo-istamilo/ClinicalStudyPB/blob/feature/mobile-sprint3/docs/qa/sprint4-mobile-pr89-correcao-2026-12-03/README.md) registra as correções, logs e capturas.

**Pendente:** execução em dispositivo Android/iOS. Os resultados acima são locais; não representam aprovação do CI remoto.
