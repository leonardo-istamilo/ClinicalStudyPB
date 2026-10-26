CREATE TABLE users (
                       id            UUID PRIMARY KEY,
                       name          VARCHAR(150) NOT NULL,
                       email         VARCHAR(180) NOT NULL,
                       password_hash VARCHAR(100) NOT NULL,
                       role          VARCHAR(20)  NOT NULL,
                       active        BOOLEAN      NOT NULL DEFAULT TRUE,
                       created_at    TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
                       CONSTRAINT uk_users_email UNIQUE (email),
                       CONSTRAINT ck_users_role CHECK (role IN ('ADMIN', 'PESQUISADOR', 'COORDENADOR', 'PARTICIPANTE'))
);