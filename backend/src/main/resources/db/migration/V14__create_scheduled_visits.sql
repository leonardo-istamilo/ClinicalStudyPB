-- RF12: agendamento de visitas para participantes incluidos (nao confundir com RF06).
-- Permite uma visita agendada por participante e visita prevista; reagendamentos
-- posteriores devem atualizar o horario do registro, sem criar uma duplicata.
--
-- A FK (study_id, included_participant_id) precisa de chave UNIQUE composta
-- no lado de destino, mesmo que id ja seja PRIMARY KEY globalmente.
ALTER TABLE included_participants
    ADD CONSTRAINT uq_included_participants_study_id_id UNIQUE (study_id, id);

CREATE TABLE scheduled_visits (
    id                      UUID PRIMARY KEY,
    study_id                UUID NOT NULL REFERENCES studies (id),
    included_participant_id UUID NOT NULL,
    planned_visit_id        UUID NOT NULL,
    scheduled_at            TIMESTAMP WITH TIME ZONE NOT NULL,
    status                  VARCHAR(20) NOT NULL DEFAULT 'AGENDADA',
    created_at              TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
    CONSTRAINT ck_scheduled_visits_status
        CHECK (status IN ('AGENDADA', 'REALIZADA', 'AUSENTE', 'CANCELADA')),
    CONSTRAINT uq_scheduled_visits_participant_planned
        UNIQUE (included_participant_id, planned_visit_id),
    -- Impede que o participante incluido pertença a outro estudo.
    CONSTRAINT fk_scheduled_visits_included
        FOREIGN KEY (study_id, included_participant_id)
        REFERENCES included_participants (study_id, id),
    -- A restricao UNIQUE (study_id, id) ja existe em planned_visits desde V9.
    CONSTRAINT fk_scheduled_visits_planned
        FOREIGN KEY (study_id, planned_visit_id)
        REFERENCES planned_visits (study_id, id)
);

CREATE INDEX idx_scheduled_visits_study_date
    ON scheduled_visits (study_id, scheduled_at);

CREATE INDEX idx_scheduled_visits_included_date
    ON scheduled_visits (included_participant_id, scheduled_at);
