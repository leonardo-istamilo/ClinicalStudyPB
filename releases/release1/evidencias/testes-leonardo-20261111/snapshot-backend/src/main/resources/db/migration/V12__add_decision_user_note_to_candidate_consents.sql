-- Completa o registro mínimo do consentimento simulado: decisão, usuário que registrou e observação fictícia.
-- Os consentimentos já existentes eram todos aceites, então recebem decision = 'ACEITO'.
-- registered_by é opcional por enquanto: o service atual ainda não informa o usuário.
ALTER TABLE candidate_consents
    ADD COLUMN decision      VARCHAR(20) NOT NULL DEFAULT 'ACEITO',
    ADD COLUMN registered_by UUID REFERENCES users (id),
    ADD COLUMN note          VARCHAR(500),
    ADD CONSTRAINT ck_candidate_consents_decision CHECK (decision IN ('ACEITO', 'RECUSADO'));

CREATE INDEX idx_candidate_consents_registered_by ON candidate_consents (registered_by);
