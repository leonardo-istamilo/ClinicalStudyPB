-- Cronograma do protocolo (visitas previstas e suas atividades).
-- Não é agendamento de participante: não há candidato, data real nem status de agendamento (isso é o RF12).
CREATE TABLE planned_visits (
                                id                  UUID PRIMARY KEY,
                                study_id            UUID         NOT NULL REFERENCES studies (id),
                                name                VARCHAR(100) NOT NULL,
                                visit_order         INTEGER      NOT NULL,
                                relative_day        INTEGER      NOT NULL,
                                window_before_days  INTEGER      NOT NULL DEFAULT 0,
                                window_after_days   INTEGER      NOT NULL DEFAULT 0,
                                created_at          TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
                                CONSTRAINT ck_planned_visits_order  CHECK (visit_order >= 1),
                                CONSTRAINT ck_planned_visits_day    CHECK (relative_day >= 0),
                                CONSTRAINT ck_planned_visits_window CHECK (window_before_days >= 0 AND window_after_days >= 0),
                                CONSTRAINT uq_planned_visits_study_order UNIQUE (study_id, visit_order),
                                CONSTRAINT uq_planned_visits_study_id_id UNIQUE (study_id, id)
);

CREATE TABLE visit_activities (
                                  id                UUID PRIMARY KEY,
                                  study_id          UUID         NOT NULL REFERENCES studies (id),
                                  planned_visit_id  UUID         NOT NULL,
                                  name              VARCHAR(150) NOT NULL,
                                  description       VARCHAR(500),
                                  activity_order    INTEGER      NOT NULL,
                                  created_at        TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
                                  CONSTRAINT ck_visit_activities_order CHECK (activity_order >= 1),
                                  CONSTRAINT uq_visit_activities_visit_order UNIQUE (planned_visit_id, activity_order),
                                  -- garante que a atividade pertence ao mesmo estudo da visita
                                  CONSTRAINT fk_visit_activities_visit FOREIGN KEY (study_id, planned_visit_id)
                                      REFERENCES planned_visits (study_id, id)
);

CREATE INDEX idx_visit_activities_study ON visit_activities (study_id);
