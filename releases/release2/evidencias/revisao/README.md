# Validação complementar da consolidação — 10/12/2026

Execução em 10/12/2026 (America/Sao_Paulo), sobre `df52bae6b42b27e9742dbd874fc87e3554865bc4`. As seis capturas abaixo foram geradas nesta conferência, fora do [manifesto R21](../../../../docs/qa/r2-final/manifest.json). A captura de painel anteriormente citada na R21 não foi localizada na árvore ou no histórico Git consultado. O resultado original do cenário está no [JUnit R21](../../../../docs/qa/r2-final/e2e-web.xml) e no [log Playwright](../../../../docs/qa/r2-final/logs/e2e-web-final.log).

## Ambiente e comandos

Windows, Java 21.0.12.1, Maven 3.9.12, Node 24.13.0, npm 11.6.2, Playwright 1.65.1 e Microsoft Edge Chromium 158.0.4370.61. API e prévia web escutaram somente em loopback, nas portas 18087 e 4177. O PostgreSQL temporário reportou 19.0 e executou em 55437, no banco exclusivo `clinicalstudypb_qa`. Flyway aplicou 22 migrações em banco vazio, com aviso de que a versão do PostgreSQL excede seu suporte testado. As versões de referência para desenvolvimento e CI continuam no [README principal](../../../../README.md#3-stack-e-pré-requisitos).

- Cópia temporária do backend, Java 21 explícito e `mvn -o -B -Dmaven.compiler.proc=full -f <cópia>/pom.xml -DskipTests package`. A primeira tentativa fora do sandbox não ativou a geração de métodos Lombok; o build com Java 21 explícito e processamento de anotações passou. JAR iniciado com `java -jar`, seed local e banco isolado.
- Em `web/`, `npm run build` com `VITE_API_BASE_URL=http://127.0.0.1:18087` e `npm run preview -- --host 127.0.0.1 --port 4177 --strictPort`.
- Roteiro temporário Node/Playwright fez a preparação via HTTP e usou a interface web real para os fluxos abaixo, em português e com fuso America/Sao_Paulo. O Swagger UI e `/v3/api-docs` responderam, e o OpenAPI confirmou o corpo de vínculo com `userId` UUID.
- Em uma cópia mobile com `npm ci` a partir do lockfile, `EXPO_OFFLINE=1`, `npm run lint` e `npx --no-install tsc --noEmit` retornaram código 0.

## Passos e resultados

1. Use os logins fictícios do seed. Como pesquisador, crie dois estudos (um de teste e um vazio), dê acesso ao coordenador, defina critério de inclusão, duas visitas previstas e uma atividade na primeira. Como coordenador, avance o primeiro estudo para recrutamento, cadastre candidato fictício, registre elegibilidade e consentimento aceito e inclua o candidato.
2. No portal, a conta participante inicialmente recebe lista vazia. Use o PUT de vínculo do [roteiro principal](../../../../README.md#5-demonstração-reproduzível). O perfil administrador recebeu 403 e o coordenador autorizado recebeu 200 em duas chamadas idênticas. A conta passou a ver um estudo. É a comprovação HTTP do vínculo. O QA Android permanece na R21.
3. Agende as duas visitas no estudo de teste, marque uma `REALIZADA` como coordenador e faça login web como o pesquisador responsável. O horário das duas visitas foi futuro na massa de teste. RF13 permitiu registrar a situação realizada antes desse horário. Execute os fluxos abaixo.

| RF | Passo e resultado observado | Captura |
|---|---|---|
| RF14 validação | Selecione a visita realizada e a atividade. Clique em registrar com Resultado vazio. O formulário destaca “Informe o resultado”. | [Campo obrigatório](rf14-validacao.png) |
| RF14 sucesso | Preencha o campo com uma pontuação fictícia e envie. POST 201, feedback de sucesso e GET confirmou o valor persistido. Tentativa duplicada pela API retornou 409. | [Registro efetuado](rf14-sucesso.png) |
| RF15 filtro | Abra o histórico da inclusão e selecione **Realizada**. Uma das duas visitas permanece visível com o resultado fictício. | [Timeline filtrada](rf15-historico.png) |
| RF21 com dados | No Painel, selecione o estudo com registros. A interface mostra uma inclusão de cinco (20%), quatro vagas, duas visitas e uma realizada. A API confirmou os totais de visitas. | [Painel com dados](rf21-dados.png) |
| RF21 vazio | Selecione o estudo sem registros. A interface mostra a mensagem de estado vazio. | [Painel vazio](rf21-vazio.png) |
| RF22 interface | Em Relatórios, selecione o estudo com dados. O total de inclusões coincide com RF21 e o botão de impressão fica disponível. | [Relatório na web](rf22-relatorio.png) |

As capturas foram inspecionadas visualmente. O estudo, a identidade exibida e os resultados são fictícios. O ambiente acima registra a origem técnica. As capturas não mostram JWT ou credenciais. A impressão já consta nas [evidências originais da Sprint 4](../../evidencias-sprint4.md).
