# Execução complementar — 11/11/2026

Foram adicionados nove testes unitários de `VisitActivityService`, sem alteração do código de produção. O objetivo foi cobrir regras de atividades que estavam sem teste, mantendo o mesmo recorte de cobertura do relatório de 10/11.

- Comando: `mvn.cmd -B -ntp -f backend/pom.xml "-DforkCount=1" clean verify`.
- Resultado: **BUILD SUCCESS**, código 0; 250 testes, sem falhas, erros ou ignorados; gate JaCoCo aprovado.
- Término do Maven: 11/11/2026, 15:56:46, UTC−03; duração informada: 41,828 segundos.
- Base: commit `9aa91f5`, mais o arquivo local `VisitActivityServiceTest.java`. O novo teste ainda não estava em commit durante a execução. As fontes, o POM e a configuração Lombok foram preservados em [snapshot-backend](snapshot-backend/), com [hashes SHA-256](snapshot-sha256.csv).
- Execução conduzida pelo assistente no terminal do projeto, a pedido de Leonardo. Não se trata de validação manual de interface ou banco.

| Recorte | Linhas cobertas / total | Percentual |
|---|---:|---:|
| Oito serviços do relatório anterior | 269/291 | 92,44% |
| Dez serviços nos pacotes auth, user, study, criteria, candidate e visit | 315/337 | 93,47% |
| Backend agregado | 630/652 | 96,63% |

Os dez serviços são `AuthService`, `UserService`, `StudyService`, `CriterionService`, `CandidateService`, `EligibilityEvaluationService`, `CandidateConsentService`, `IncludedParticipantService`, `PlannedVisitService` e `VisitActivityService`. Os números vêm dos contadores LINE por classe no JaCoCo XML, somados antes de calcular o percentual. Controllers, DTOs, entidades, repositories, segurança e configurações não entram no recorte de serviços. Não foram removidas classes de baixa cobertura para alcançar o percentual.

A medição dos serviços supera 80%; não substitui um acordo de escopo para toda lógica de negócio eventualmente presente em outras camadas. O gate do POM continua agregado. O relatório histórico de 79,04% permanece preservado e válido para sua execução original.

Evidências: [log integral Maven](maven-verify.log), [resumo por classe](README.md), [JaCoCo HTML](jacoco/index.html), [JaCoCo XML](jacoco/jacoco.xml) e [Surefire](surefire/). A validação concorrente real de RF11 e as Tasks #3602/#3640/#3705 permanecem transferidas para a Sprint 3.
