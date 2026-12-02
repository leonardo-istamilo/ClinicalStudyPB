-- RF19: confirmações de presença e solicitações de reagendamento de visitas.
CREATE TABLE visit_confirmations (
    id UUID PRIMARY KEY,
    scheduled_visit_id UUID NOT NULL UNIQUE REFERENCES scheduled_visits(id),
    confirmed_by_id UUID NOT NULL REFERENCES users(id),
    note VARCHAR(500),
    confirmed_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

CREATE INDEX idx_visit_confirmations_visit ON visit_confirmations (scheduled_visit_id);

CREATE TABLE visit_reschedule_requests (
    id UUID PRIMARY KEY,
    scheduled_visit_id UUID NOT NULL REFERENCES scheduled_visits(id),
    requested_by_id UUID NOT NULL REFERENCES users(id),
    proposed_at TIMESTAMP WITH TIME ZONE NOT NULL,
    reason VARCHAR(500),
    status VARCHAR(20) NOT NULL DEFAULT 'PENDENTE',
    requested_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
    processed_by_id UUID REFERENCES users(id),
    processed_at TIMESTAMP WITH TIME ZONE,
    decision_note VARCHAR(500),
    CONSTRAINT ck_visit_reschedule_status
        CHECK (status IN ('PENDENTE', 'APROVADA', 'REJEITADA')),
    CONSTRAINT ck_visit_reschedule_processing CHECK (
        (status = 'PENDENTE' AND processed_by_id IS NULL AND processed_at IS NULL)
        OR (status <> 'PENDENTE' AND processed_by_id IS NOT NULL AND processed_at IS NOT NULL)
    )
);

CREATE UNIQUE INDEX uq_visit_reschedule_pending_visit
    ON visit_reschedule_requests (scheduled_visit_id)
    WHERE status = 'PENDENTE';

CREATE INDEX idx_visit_reschedule_visit_requested
    ON visit_reschedule_requests (scheduled_visit_id, requested_at DESC);
