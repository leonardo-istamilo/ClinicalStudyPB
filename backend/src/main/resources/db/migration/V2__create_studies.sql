CREATE TABLE studies (
                         id                 UUID PRIMARY KEY,
                         title              VARCHAR(200)  NOT NULL,
                         objective          VARCHAR(2000) NOT NULL,
                         responsible_id     UUID          NOT NULL REFERENCES users (id),
                         start_date         DATE          NOT NULL,
                         end_date           DATE          NOT NULL,
                         participant_limit  INTEGER       NOT NULL,
                         status             VARCHAR(20)   NOT NULL DEFAULT 'PLANEJAMENTO',
                         created_at         TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
                         CONSTRAINT ck_studies_limit  CHECK (participant_limit > 0),
                         CONSTRAINT ck_studies_dates  CHECK (end_date >= start_date),
                         CONSTRAINT ck_studies_status CHECK (status IN ('PLANEJAMENTO', 'RECRUTAMENTO', 'EXECUCAO', 'ENCERRADO'))
);

CREATE INDEX idx_studies_responsible ON studies (responsible_id);