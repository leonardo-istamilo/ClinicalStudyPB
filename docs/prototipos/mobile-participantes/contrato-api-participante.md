# Portal do Participante — Campos, estados e proposta de contrato de API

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

Este documento registra os campos que o aplicativo mobile deverá apresentar nas telas **Meus Estudos** e **Minhas Visitas**, os estados de interface e uma **proposta inicial** de dados para futura integração com a API.

É uma definição para alinhamento entre mobile, produto e backend; **não descreve endpoints já implementados nem um contrato aprovado**. A task #3701 estará concluída quando a lista de campos e estados for revisada e aprovada, e o registro for incluído ou referenciado no PBI correspondente no Azure DevOps.

## 2. Tela Meus Estudos

### Campos a exibir

| Campo visível | Significado | Obrigatório na interface? | Situação no mobile |
| --- | --- | --- | --- |
| Título | Nome do estudo clínico | Sim | Já exibido nos cards fictícios |
| Status | Situação do estudo | Sim | Já exibido nos cards fictícios |
| Responsável | Pessoa ou equipe responsável | Sim, conforme definição da task | **Pendente de inclusão visual** |
| Período | Data inicial e final do estudo | Sim, conforme definição da task | **Pendente de inclusão visual** |

Atualmente os mocks também possuem `id`, `code` e `description`. Esses campos podem permanecer como auxiliares, mas **não substituem** responsável e período.

### Proposta de representação futura da API

```json
{
  "id": "1",
  "titulo": "Estudo Clínico de Diabetes",
  "status": "EM_ANDAMENTO",
  "responsavel": "Equipe de Pesquisa Clínica",
  "dataInicio": "2026-10-01",
  "dataFim": "2026-12-31"
}
```

- Datas sugeridas em `AAAA-MM-DD`; confirmar formato e eventual presença de horário.
- `dataFim` poderá ser `null` **se a equipe confirmar** que há estudos sem término definido.
- Valores de status **propostos**, sujeitos a validação: `EM_ANDAMENTO`, `CONCLUIDO`, `SUSPENSO`.
- Os nomes acima são uma proposta de contrato. No mobile atual, a tipagem usa nomes em inglês, como `title`, `status`, `code` e `description`; será necessário mapear o retorno da API quando o contrato for aprovado.

### Estados de interface

| Estado | Comportamento esperado | Implementação atual |
| --- | --- | --- |
| Carregando | Indicador e mensagem de carregamento | Simulado |
| Sucesso | Lista de cards de estudos | Mock local |
| Vazio | Mensagem de nenhum estudo vinculado | Simulado |
| Erro | Mensagem de falha e tentativa novamente | Simulado |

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
- [ ] Confirmar nomes, tipos, nulidade e formatos dos campos retornados pela API.
- [ ] Confirmar os valores permitidos de status e situação.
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
