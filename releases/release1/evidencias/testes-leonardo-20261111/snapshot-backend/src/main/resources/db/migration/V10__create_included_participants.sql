CREATE TABLE included_participants (
    id           UUID PRIMARY KEY,
    study_id     UUID                     NOT NULL REFERENCES studies (id),
    candidate_id UUID                     NOT NULL REFERENCES candidates (id),
    included_at  TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
    CONSTRAINT uq_included_participants_study_candidate UNIQUE (study_id, candidate_id)
);
