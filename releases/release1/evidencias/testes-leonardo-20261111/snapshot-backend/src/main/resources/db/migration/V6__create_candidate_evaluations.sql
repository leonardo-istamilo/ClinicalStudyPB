CREATE TABLE candidate_evaluations (
    id           UUID PRIMARY KEY,
    candidate_id UUID                     NOT NULL REFERENCES candidates (id),
    evaluated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

CREATE INDEX idx_candidate_evaluations_candidate
    ON candidate_evaluations (candidate_id);

CREATE TABLE candidate_criterion_responses (
    id            UUID PRIMARY KEY,
    evaluation_id UUID        NOT NULL REFERENCES candidate_evaluations (id),
    criterion_id  UUID        NOT NULL REFERENCES study_criteria (id),
    answer        VARCHAR(20) NOT NULL,
    CONSTRAINT ck_candidate_responses_answer
        CHECK (answer IN ('ATENDE', 'NAO_ATENDE')),
    CONSTRAINT uq_candidate_responses_evaluation_criterion
        UNIQUE (evaluation_id, criterion_id)
);

CREATE INDEX idx_candidate_responses_criterion
    ON candidate_criterion_responses (criterion_id);
