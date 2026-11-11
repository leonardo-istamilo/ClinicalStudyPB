ALTER TABLE candidate_evaluations
    ADD COLUMN eligibility_result VARCHAR(20);

ALTER TABLE candidate_evaluations
    ADD CONSTRAINT ck_candidate_evaluations_result
        CHECK (eligibility_result IS NULL OR eligibility_result IN ('ELEGIVEL', 'INELEGIVEL'));
