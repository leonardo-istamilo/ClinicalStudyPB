ALTER TABLE participant_withdrawal_requests
    DROP CONSTRAINT participant_withdrawal_requests_included_participant_id_key;

CREATE UNIQUE INDEX uq_withdrawal_request_pending
    ON participant_withdrawal_requests (included_participant_id)
    WHERE status = 'PENDENTE';

-- Uma retirada direta já registrada satisfaz a solicitação pendente.
UPDATE participant_withdrawal_requests AS request
SET status = 'EFETIVADA',
    processed_by_id = participant.withdrawn_by_id,
    processed_at = participant.withdrawn_at
FROM included_participants AS participant
WHERE request.included_participant_id = participant.id
  AND request.status = 'PENDENTE'
  AND participant.withdrawn_at IS NOT NULL;
