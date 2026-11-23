-- RF16: retirada do participante. A retirada e persistida no proprio registro de inclusao,
-- o que garante por modelagem uma unica retirada por participante e o vinculo com o
-- participante correto (e, pela chave composta de V10, com o estudo correto).
ALTER TABLE included_participants
    ADD COLUMN withdrawn_at       TIMESTAMP WITH TIME ZONE,
    ADD COLUMN withdrawal_reason  VARCHAR(500),
    ADD COLUMN withdrawn_by_id    UUID REFERENCES users (id);

-- Os tres campos da retirada sao preenchidos juntos (data e responsavel) ou ficam todos vazios.
ALTER TABLE included_participants
    ADD CONSTRAINT ck_included_participants_withdrawal CHECK (
        (withdrawn_at IS NULL AND withdrawal_reason IS NULL AND withdrawn_by_id IS NULL)
        OR (withdrawn_at IS NOT NULL AND withdrawn_by_id IS NOT NULL));
