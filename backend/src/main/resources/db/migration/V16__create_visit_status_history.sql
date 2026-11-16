-- RF13: auditoria imutavel das transicoes de situacao dos agendamentos.
CREATE TABLE visit_status_history (
    id UUID PRIMARY KEY,
    scheduled_visit_id UUID NOT NULL REFERENCES scheduled_visits(id),
    previous_status VARCHAR(20),
    new_status VARCHAR(20) NOT NULL,
    changed_by_id UUID NOT NULL REFERENCES users(id),
    changed_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
    CONSTRAINT ck_visit_status_history_new_status
        CHECK (new_status IN ('REALIZADA', 'AUSENTE', 'CANCELADA')),
    CONSTRAINT ck_visit_status_history_previous_status
        CHECK (previous_status IS NULL OR previous_status IN ('AGENDADA', 'REALIZADA', 'AUSENTE', 'CANCELADA'))
);
CREATE INDEX idx_visit_status_history_schedule_changed
    ON visit_status_history (scheduled_visit_id, changed_at, id);
