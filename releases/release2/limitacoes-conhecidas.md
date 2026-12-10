# Limitações e continuidade

- Uso acadêmico com dados fictícios; não homologado para produção.
- Android físico validado via Expo Go em um Galaxy A54; não comprova iOS nem APK assinado.
- QA R21 registra 11 alertas web (2 altos) e 33 mobile (2 altos), sem críticos. Os altos web estão ligados a caminhos SSR não utilizados pela SPA; os mobile envolvem Zod/Expo CLI. Reavaliar antes de mudanças de arquitetura/SDK; não forçar upgrades incompatíveis.
- A CI de 5/5 refere-se à base do PR #93. Confirmar a CI do SHA definitivo.
- Manter banco de QA isolado, fixtures fictícias e limpeza restrita aos IDs criados. Não executar build concorrente com E2E.
- Preservar histórico de retirada e migrações; revalidar V22, concorrência, permissões por vínculo e paginação.
- Próxima equipe: seguir os guias dos módulos, conferir Swagger, contas de seed, URL da API e CORS; repetir QA após mudanças.

Fonte: [QA R21](../../docs/qa/r2-final/README.md).
