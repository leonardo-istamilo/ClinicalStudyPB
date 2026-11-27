CREATE TABLE participant_withdrawal_requests (
    id UUID PRIMARY KEY,
    included_participant_id UUID NOT NULL UNIQUE REFERENCES included_participants(id),
    requested_by_id UUID NOT NULL REFERENCES users(id),
    reason VARCHAR(500),
    status VARCHAR(20) NOT NULL,
    requested_at TIMESTAMPTZ NOT NULL,
    processed_by_id UUID REFERENCES users(id),
    processed_at TIMESTAMPTZ,
    CONSTRAINT ck_withdrawal_request_status CHECK (status IN ('PENDENTE', 'EFETIVADA', 'REJEITADA')),
    CONSTRAINT ck_withdrawal_request_processing CHECK (
        (status = 'PENDENTE' AND processed_by_id IS NULL AND processed_at IS NULL)
        OR (status <> 'PENDENTE' AND processed_by_id IS NOT NULL AND processed_at IS NOT NULL)
    )
);
CREATE INDEX idx_withdrawal_requests_study ON participant_withdrawal_requests(included_participant_id, requested_at DESC);
