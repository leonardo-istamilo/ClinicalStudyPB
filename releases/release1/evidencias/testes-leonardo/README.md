# Relatorio de testes backend — contribuicoes de Leonardo

Este relatorio consolida testes existentes relacionados as contribuicoes de Leonardo na Release 1. As classes sao compartilhadas com a equipe: o recorte nao atribui a Leonardo autoria exclusiva dos testes ou funcionalidades.

| Registro | Valor |
|---|---|
| Commit presente na consolidacao | ea5bb2d6d67468a671f82c5edd1a81485b424f62 |
| Consolidacao (America/Sao_Paulo) | 2026-11-10 19:55:02 |
| Ultimo XML Surefire (horario local) | 2026-11-10 19:53:43 |
| Comando de execucao previsto | mvn.cmd -f backend/pom.xml "-DforkCount=1" clean verify |
| Suite completa | 241 testes; 0 falhas; 0 erros; 0 ignorados |

O gerador le XML existentes e exige backend sem alteracoes locais. O responsavel deve confirmar que clean verify foi executado neste commit e anexar o resultado do comando; o hash atual sozinho nao comprova a origem dos XML.

## Testes relacionados ao trabalho de Leonardo

| Classe | Testes | Falhas | Erros | Ignorados |
|---|---:|---:|---:|---:|
| CandidateConsentGetApiTest | 9 | 0 | 0 | 0 |
| CandidateConsentServiceTest | 9 | 0 | 0 | 0 |
| CandidateEvaluationTest | 1 | 0 | 0 | 0 |
| CandidateServiceTest | 8 | 0 | 0 | 0 |
| EligibilityEvaluationApiTest | 8 | 0 | 0 | 0 |
| EligibilityEvaluationServiceTest | 10 | 0 | 0 | 0 |
| IncludedParticipantServiceTest | 11 | 0 | 0 | 0 |
| IncludedParticipantTest | 1 | 0 | 0 | 0 |
| ParticipantInclusionApiTest | 9 | 0 | 0 | 0 |
| CriterionServiceTest | 12 | 0 | 0 | 0 |
| StudyStatusServiceTest | 17 | 0 | 0 | 0 |
| PlannedVisitApiTest | 7 | 0 | 0 | 0 |
| PlannedVisitServiceTest | 4 | 0 | 0 | 0 |

## Cobertura dos servicos relacionados

| Classe | Linhas cobertas | Linhas nao cobertas | Cobertura |
|---|---:|---:|---:|
| StudyService | 38 | 0 | 100,00% |
| CriterionService | 34 | 0 | 100,00% |
| CandidateService | 23 | 0 | 100,00% |
| EligibilityEvaluationService | 47 | 11 | 81,03% |
| CandidateConsentService | 26 | 0 | 100,00% |
| IncludedParticipantService | 31 | 0 | 100,00% |
| VisitActivityService | 0 | 39 | 0,00% |
| PlannedVisitService | 31 | 11 | 73,81% |

Total do recorte: 230 / 291 linhas, 79,04%. O percentual usa a soma das linhas, nao a media dos percentuais. Inclui os oito servicos listados; exclui controllers, DTOs, entidades, repositories e configuracoes. Mede os servicos relacionados ao trabalho analisado, com a suite completa em execucao; nao comprova isoladamente os 80% de todo o codigo de negocio do projeto nem cobertura exclusiva de testes escritos por Leonardo.

## Limites

- API testada com Spring MVC Test e dependencias simuladas: nao demonstra persistencia real, migracoes ou fluxo E2E.
- Concorrencia real de RF11 (#3640), validacao QA de visitas (#3602) e validacao mobile (#3705) seguem na Sprint 3, conforme fechamento registrado.
- A consolidacao nao substitui o resultado final do Maven: verify pode falhar mesmo com testes aprovados.
- Consulte o roteiro de cenarios e reproducao em docs/roteiro-testes-leonardo.md.

## Evidencias

- [XML e resultados Surefire](surefire/)
- [Cobertura HTML JaCoCo](jacoco/index.html)
- [Cobertura XML JaCoCo](jacoco/jacoco.xml)
