ALTER TABLE candidate_criterion_responses
    DROP CONSTRAINT ck_candidate_responses_answer;

ALTER TABLE candidate_criterion_responses
    ADD CONSTRAINT ck_candidate_responses_answer
        CHECK (answer IN ('ATENDE', 'NAO_ATENDE', 'PENDENTE'));

ALTER TABLE candidate_evaluations
    DROP CONSTRAINT ck_candidate_evaluations_result;

ALTER TABLE candidate_evaluations
    ADD CONSTRAINT ck_candidate_evaluations_result
        CHECK (eligibility_result IS NULL OR eligibility_result IN ('ELEGIVEL', 'INELEGIVEL', 'PENDENTE'));
