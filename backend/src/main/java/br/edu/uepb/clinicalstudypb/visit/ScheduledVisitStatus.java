package br.edu.uepb.clinicalstudypb.visit;

/**
 * Situacao de uma visita agendada para um participante.
 * RF12 cria a visita em AGENDADA; as transicoes serao implementadas no RF13.
 */
public enum ScheduledVisitStatus {
    AGENDADA,
    REALIZADA,
    AUSENTE,
    CANCELADA
}
