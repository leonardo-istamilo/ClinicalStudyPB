CREATE TABLE candidate_consents (
    id          UUID PRIMARY KEY,
    candidate_id UUID                     NOT NULL REFERENCES candidates (id),
    accepted_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
    CONSTRAINT uq_candidate_consents_candidate UNIQUE (candidate_id)
);
