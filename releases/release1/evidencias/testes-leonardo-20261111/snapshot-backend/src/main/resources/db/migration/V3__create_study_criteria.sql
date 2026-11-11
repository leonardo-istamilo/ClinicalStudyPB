CREATE TABLE study_criteria (
                                id             UUID PRIMARY KEY,
                                study_id       UUID          NOT NULL REFERENCES studies (id),
                                type           VARCHAR(10)   NOT NULL,
                                description    VARCHAR(1000) NOT NULL,
                                display_order  INTEGER       NOT NULL,
                                created_at     TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
                                CONSTRAINT ck_criteria_type  CHECK (type IN ('INCLUSAO', 'EXCLUSAO')),
                                CONSTRAINT ck_criteria_order CHECK (display_order >= 1),
                                CONSTRAINT uq_criteria_order UNIQUE (study_id, type, display_order)
);

CREATE INDEX idx_criteria_study ON study_criteria (study_id);
