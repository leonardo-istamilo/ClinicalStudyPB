CREATE TABLE candidates (
                            id          UUID PRIMARY KEY,
                            study_id    UUID         NOT NULL REFERENCES studies (id),
                            code        VARCHAR(30)  NOT NULL,
                            name        VARCHAR(150) NOT NULL,
                            status      VARCHAR(20)  NOT NULL DEFAULT 'CADASTRADO',
                            created_at  TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
                            CONSTRAINT ck_candidates_status CHECK (status IN ('CADASTRADO')),
                            CONSTRAINT uq_candidates_study_code UNIQUE (study_id, code)
);
