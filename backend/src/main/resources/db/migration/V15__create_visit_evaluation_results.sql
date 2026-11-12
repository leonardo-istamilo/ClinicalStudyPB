-- RF14: resultados ficticios das atividades das visitas agendadas.
-- RF09 (elegibilidade de candidatos) utiliza entidades/tabelas distintas.
-- A modelagem admite um registro por atividade em cada agendamento;
-- correcoes futuras podem atualizar esse registro sem gerar duplicatas.
--
-- As chaves unicas compostas tornam possivel exigir que o agendamento
-- e a atividade apontem para a MESMA visita prevista, mesmo no banco.
-- V14 e V9 permanecem inalteradas (migrations Flyway ja aplicadas).
ALTER TABLE scheduled_visits
    ADD CONSTRAINT uq_scheduled_visits_id_planned_visit
        UNIQUE (id, planned_visit_id);

ALTER TABLE visit_activities
    ADD CONSTRAINT uq_visit_activities_id_planned_visit
        UNIQUE (id, planned_visit_id);

CREATE TABLE visit_evaluation_results (
    id                 UUID PRIMARY KEY,
    scheduled_visit_id UUID NOT NULL,
    visit_activity_id  UUID NOT NULL,
    planned_visit_id   UUID NOT NULL,
    result_value       VARCHAR(1000) NOT NULL,
    notes              VARCHAR(1000),
    recorded_at        TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),

    CONSTRAINT uq_visit_evaluation_results_schedule_activity
        UNIQUE (scheduled_visit_id, visit_activity_id),

    CONSTRAINT ck_visit_evaluation_results_value_not_blank
        CHECK (length(btrim(result_value)) > 0),

    CONSTRAINT fk_visit_evaluation_results_schedule
        FOREIGN KEY (scheduled_visit_id, planned_visit_id)
        REFERENCES scheduled_visits (id, planned_visit_id),

    CONSTRAINT fk_visit_evaluation_results_activity
        FOREIGN KEY (visit_activity_id, planned_visit_id)
        REFERENCES visit_activities (id, planned_visit_id)
);

CREATE INDEX idx_visit_evaluation_results_schedule_recorded
    ON visit_evaluation_results (scheduled_visit_id, recorded_at DESC);
