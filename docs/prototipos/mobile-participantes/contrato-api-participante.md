# Portal do Participante — Campos, estados e contrato de API

**Task:** #3701 — Alinhamento de campos e estados das telas mobile ao protótipo  
**Referência visual:** `docs/prototipos/mobile-participantes`  
**Status:** **Proposta — aguardando revisão e aprovação da equipe**

## Contrato técnico da Task #3694

**PBI:** #3835 — RF17: Consultar estudos do participante no aplicativo mobile  
**Task:** #3694 — Definir contrato de login mobile e configurar URL da API por ambiente  
**Situação:** contrato registrado; integração HTTP ainda pertence à Task #3695

### Login mobile

`POST /api/auth/login` recebe:

```json
{
  "email": "participante@clinicalstudypb.local",
  "password": "Senha@123"
}
```

Validação:

- `email` é obrigatório e deve ter formato válido.
- `password` é obrigatório.
- A resposta contém `token`, `type`, `expiresAt` e `user`.

```json
{
  "token": "<jwt>",
  "type": "Bearer",
  "expiresAt": "<Instant ISO-8601>",
  "user": {
    "id": "<uuid>",
    "name": "<nome>",
    "email": "<e-mail>",
    "role": "PARTICIPANTE",
    "active": true,
    "createdAt": "<Instant ISO-8601>"
  }
}
```

Após o login, `GET /api/auth/me` usa `Authorization: Bearer <jwt>` e confirma o usuário atual.

### Configuração de ambiente

O cliente Expo deve ler `EXPO_PUBLIC_API_URL`. O modelo está em `mobile/.env.example`.

- Expo Web/emulador local: `http://localhost:8080`
- Celular físico: `http://<IP-da-máquina-na-rede>:8080`
- Não usar `localhost` no celular físico.

O backend permite CORS local para `http://localhost:8081`, além das origens configuradas em `CORS_ORIGINS`. O usuário fictício participante é criado pelo `DataSeeder` com `SEED_ENABLED=true`; o valor de senha é `SEED_PASSWORD`, com `Senha@123` como padrão local.

## 1. Objetivo e escopo

Este documento registra a proposta de campos visíveis para as telas **Meus Estudos** e **Minhas Visitas**, os estados de interface e o contrato de backend efetivamente utilizado pela integração mobile de Meus Estudos.

O endpoint de Meus Estudos está implementado no backend e é protegido por JWT. A proposta visual da task #3701 ainda precisa de revisão e aprovação; em particular, o endpoint atual não retorna o responsável do estudo.

## 2. Tela Meus Estudos

### Campos a exibir

| Campo visível | Significado | Obrigatório na interface? | Situação no mobile |
| --- | --- | --- | --- |
| Título | Nome do estudo clínico (`title`) | Sim | Exibido com dados da API |
| Status | Situação do estudo (`studyStatus`) | Sim | Exibido em português |
| Objetivo | Objetivo do estudo (`objective`) | Sim | Exibido com dados da API |
| Período | Data inicial e final (`startDate`, `endDate`) | Sim | Exibido em `DD/MM/AAAA` |
| Participação encerrada | Indica retirada do participante (`withdrawn`) | Quando aplicável | Exibida quando `true` |
| Responsável | Pessoa ou equipe responsável | Proposto na task #3701 | Não retornado pelo endpoint atual |

O mobile não inventa código nem responsável: esses valores não fazem parte da resposta atual de `GET /api/me/studies`.

### Contrato implementado: `GET /api/me/studies`

Requer `Authorization: Bearer <jwt>` de um usuário `PARTICIPANTE`. O backend identifica o participante pelo usuário autenticado, ordena os vínculos do mais recente para o mais antigo e retorna uma lista vazia quando não há estudos vinculados. Registros com participação encerrada permanecem na lista com `withdrawn=true`.

```json
[
  {
    "participantId": "<uuid>",
    "studyId": "<uuid>",
    "title": "Estudo Clínico de Diabetes",
    "objective": "Avaliar o acompanhamento de participantes com diabetes.",
    "studyStatus": "EXECUCAO",
    "startDate": "2026-10-01",
    "endDate": "2027-10-01",
    "includedAt": "2026-11-01T10:00:00Z",
    "withdrawn": false,
    "withdrawnAt": null
  }
]
```

Os valores de `studyStatus` definidos pelo backend são `PLANEJAMENTO`, `RECRUTAMENTO`, `EXECUCAO` e `ENCERRADO`; o mobile os apresenta como “Em planejamento”, “Em recrutamento”, “Em execução” e “Encerrado”. A retirada é apresentada separadamente do status do estudo.

### Estados de interface

| Estado | Comportamento esperado | Implementação atual |
| --- | --- | --- |
| Carregando | Indicador e mensagem de carregamento | Consulta à API |
| Sucesso | Lista de cards de estudos | Resposta de `GET /api/me/studies` |
| Vazio | Mensagem de nenhum estudo vinculado | Resposta `[]` da API |
| Erro | Mensagem de falha e tentativa novamente | Erros HTTP/rede da API |

## 3. Tela Minhas Visitas

### Campos a exibir

| Campo visível | Significado | Obrigatório na interface? | Situação no mobile |
| --- | --- | --- | --- |
| Nome | Identificação da visita | Sim | Exibido nos cards fictícios |
| Data | Data da visita | Sim | Exibida nos cards fictícios |
| Situação | Estado atual da visita | Sim | Exibida nos cards fictícios |

A tela separa **Próximas visitas** e **Histórico de visitas**. O campo `estudoId` e o identificador da visita podem apoiar essa organização e a integração, mas não precisam aparecer nos cards.

### Proposta de representação futura da API

```json
{
  "id": "1",
  "estudoId": "1",
  "nome": "Consulta de acompanhamento",
  "data": "2026-11-12",
  "situacao": "AGENDADA"
}
```

- Valores de situação **propostos**, sujeitos a validação: `AGENDADA`, `REALIZADA`, `CANCELADA`.
- Confirmar se existe horário, fuso horário, local e outros dados obrigatórios.
- Confirmar se a API já separa visitas futuras e histórico ou se o mobile deverá fazer a classificação.
- No mobile atual os mocks utilizam `name`, `date`, `status` e `studyId`; a futura integração deverá respeitar o contrato aprovado, com mapeamento quando necessário.

### Estados de interface

| Estado | Comportamento esperado | Implementação atual |
| --- | --- | --- |
| Sucesso | Próximas visitas e histórico fictício | Mock local |
| Vazio | Mensagem de nenhuma visita encontrada | Simulado |
| Erro | Mensagem de falha e tentativa novamente | Simulado |
| Carregando | Indicador e mensagem; listas ocultas | Simulado; acrescentado na validação #3705 |

**Fora do escopo atual:** confirmar presença ou reagendar (RF19). Na tela de estudos, a retirada voluntária (RF20) permanece somente como área reservada, sem execução da funcionalidade.

## 4. Pontos pendentes para alinhamento com backend/produto

- [ ] Aprovar os campos exibidos nos cards de estudo: título, status, responsável e período.
- [ ] Aprovar os campos exibidos nas visitas: nome, data e situação.
- [x] Confirmar nomes, tipos e formatos dos campos de `GET /api/me/studies` no backend.
- [x] Confirmar os valores de `studyStatus` definidos pelo backend.
- [ ] Decidir se o responsável deve ser incluído no endpoint de Meus Estudos ou removido da proposta visual.
- [ ] Confirmar nomes, tipos, nulidade, formatos e valores da API de visitas.
- [ ] Definir data vs. data/hora e regras de formatação.
- [ ] Definir a regra para separar próximas visitas e histórico.
- [x] Disponibilizar carregamento em visitas para o QA #3705; ligar ao ciclo da API na integração futura.
- [ ] Registrar ou referenciar este documento no PBI do Azure DevOps.
- [ ] Registrar a aprovação da lista de campos e estados pela equipe responsável.

## 5. Registro da revisão e aprovação

**PBI relacionado:** _preencher ao localizar o item no Azure DevOps_  
**Revisado por:** _pendente_  
**Data da revisão:** _pendente_  
**Decisão:** _pendente de aprovação_  
**Observações e ajustes solicitados:** _pendente_
