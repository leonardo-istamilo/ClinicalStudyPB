package br.edu.uepb.clinicalstudypb.participant;

import java.util.List;

/**
 * Visitas do participante autenticado (RF18).
 *
 * @param upcoming visitas AGENDADA cuja data/hora ainda não passou, da mais próxima para a mais distante
 * @param history  demais visitas (REALIZADA, AUSENTE, CANCELADA e agendamentos vencidos ainda sem situação
 *                 registrada), da mais recente para a mais antiga
 */
public record MyVisitsResponse(List<MyVisitResponse> upcoming, List<MyVisitResponse> history) {
}
