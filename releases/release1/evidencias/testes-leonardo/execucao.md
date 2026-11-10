# Registro da execução

Execução realizada pelo assistente no terminal do projeto, a pedido de Leonardo, sem alterações no código backend.

- Commit testado: `ea5bb2d6d67468a671f82c5edd1a81485b424f62`.
- Ambiente: Windows 11, Eclipse Adoptium Java 21.0.13, Apache Maven 3.10.0.
- Comando: `mvn.cmd -f backend/pom.xml "-DforkCount=1" clean verify`.
- Término informado pelo Maven: 10/11/2026, 19:53:45, UTC−03.
- Resultado: `BUILD SUCCESS`, código de saída 0; `All coverage checks have been met`.
- Surefire: 241 testes, zero falhas, zero erros e zero ignorados.
- Os 13 conjuntos relacionados às contribuições analisadas somam 116 testes. Sua seleção não representa autoria exclusiva.
- O backend estava sem alterações locais. A consolidação dos relatórios foi feita imediatamente após esta execução.

A primeira tentativa foi bloqueada pelo acesso ao cache Maven no sandbox; a execução autorizada seguinte concluiu. Houve aviso de timeout ao consultar metadados de um repositório de snapshots, sem impedir o resultado final. Este registro resume a saída observada; não é uma transcrição integral do terminal.

O gate agregado do POM passou. No recorte dos oito serviços relacionados, a cobertura foi de 230/291 linhas (79,04%). `VisitActivityService` teve 0/39 e `PlannedVisitService`, 31/42. Portanto, este recorte não demonstra atendimento a 80%. As lacunas permanecem documentadas para planejamento posterior.

As evidências XML/HTML estão nesta pasta. Ainda precisam ser publicadas e associadas à versão formal da release pela equipe.
