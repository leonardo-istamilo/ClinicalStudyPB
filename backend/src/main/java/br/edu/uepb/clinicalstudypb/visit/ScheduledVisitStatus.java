package br.edu.uepb.clinicalstudypb.visit;

/**
 * Situacao de uma visita agendada para um participante.
 * RF12 cria a visita em AGENDADA; RF13 permite uma transição terminal para REALIZADA, AUSENTE ou CANCELADA.
 */
public enum ScheduledVisitStatus {
    AGENDADA,
    REALIZADA,
    AUSENTE,
    CANCELADA
}
