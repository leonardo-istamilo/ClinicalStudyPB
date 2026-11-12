QA de origem: task 3705, pendência da Sprint 2 verificada na Sprint 3.

## Defeito

Na versão-base `0a76f1687efea4fedf2e1cf45730b8ded19177f0`, `Minhas Visitas` só admite `success`, `empty` e `error`. Não existe indicador/mensagem de carregamento nem controle para exercitar esse estado, exigido pela task 3705.

## Reprodução

1. Iniciar o app com Expo em desenvolvimento.
2. Entrar com a conta fictícia `participante@exemplo.com` / `senha123`.
3. Abrir a aba **Minhas Visitas**.
4. Conferir os controles de simulação: falta `loading`.

Esperado: indicador e mensagem de carregamento, sem listas de sucesso visíveis.

## Correção preparada

Estado `loading`, indicador, mensagem `Carregando visitas...` e controle de simulação adicionados. Testes verificam ocultação das duas listas e retorno ao sucesso. Correção no commit `ae20801`, na branch `tests/3920-pendencias-de-QA-sprint2`; push ainda pendente.

Evidências locais: `docs/qa/sprint2-pendencias-2026-11-12/capturas/07-visitas-carregando.png` e `android-results.json`. Capturas nativas em Android 15/API 35, Expo Go 58.0.5, Pixel 5 virtual, 1080×2340.

Aceite: testes de componentes passam; no Android, selecionar loading oculta listas e apresenta indicador/mensagem; alternar para success restaura listas.
