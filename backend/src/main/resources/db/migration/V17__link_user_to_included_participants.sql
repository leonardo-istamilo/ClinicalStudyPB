-- RF17: vinculo entre o usuario PARTICIPANTE e o participante incluido no estudo.
-- A coluna e opcional (participantes ja incluidos continuam sem usuario) e:
--  * um participante incluido possui no maximo um usuario (coluna unica na linha);
--  * um usuario so pode estar vinculado uma vez em cada estudo.
-- O perfil PARTICIPANTE e o usuario ativo sao validados pelo service.
ALTER TABLE included_participants
    ADD COLUMN user_id UUID REFERENCES users (id);

ALTER TABLE included_participants
    ADD CONSTRAINT uq_included_participants_study_user UNIQUE (study_id, user_id);

CREATE INDEX idx_included_participants_user ON included_participants (user_id);
