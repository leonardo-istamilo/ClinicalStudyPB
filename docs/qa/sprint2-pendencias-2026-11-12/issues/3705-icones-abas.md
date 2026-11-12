QA de origem: task 3705, pendência da Sprint 2 verificada na Sprint 3.

## Defeito

As abas **Meus Estudos** e **Minhas Visitas** exibem retângulos com X no lugar dos ícones. Identificado visualmente no app nativo: Android 15/API 35, Expo Go 58.0.5, dispositivo virtual Pixel 5, 1080×2340, densidade 440 dpi.

## Reprodução

1. Executar o app em desenvolvimento no Android.
2. Entrar com a conta demonstrativa fictícia.
3. Observar a barra inferior nas duas abas: aparecem os placeholders de ícone.

Esperado: ícones legíveis e coerentes com as abas.

## Evidência e correção preparada

Captura original: `docs/qa/sprint2-pendencias-2026-11-12/capturas/antes-icones-abas.png`.

O layout não configurava `tabBarIcon`. Foram definidos `flask-outline` e `calendar-outline` com a biblioteca de ícones já instalada. Correção no commit `ae20801`, na branch `tests/3920-pendencias-de-QA-sprint2`; push ainda pendente. Capturas após a correção: `02-estudos-lista.png` e `06-visitas-lista.png` no mesmo diretório.

Aceite: verificar os dois ícones no Android, seleção ativa e navegação de ida e volta preservadas; lint e TypeScript passam.
