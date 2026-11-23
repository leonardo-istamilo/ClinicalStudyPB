-- Task 3871: vínculo explícito de profissionais. O responsável já possui acesso
-- por studies.responsible_id; nenhum acesso global é concedido aos demais perfis.
CREATE TABLE study_team (
    study_id UUID NOT NULL REFERENCES studies(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    granted_by_id UUID NOT NULL REFERENCES users(id),
    granted_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
    PRIMARY KEY (study_id, user_id)
);
CREATE INDEX idx_study_team_user ON study_team(user_id, study_id);
