ALTER TABLE holiday_requests
    ADD COLUMN employer_change_operation_id uuid UNIQUE,
    ADD COLUMN employer_change_action text NOT NULL DEFAULT '',
    ADD COLUMN employer_change_reason text NOT NULL DEFAULT '',
    ADD COLUMN employer_changed_at timestamptz,
    ADD COLUMN employer_changed_by uuid REFERENCES users(id),
    ADD COLUMN exceptional_circumstances_confirmed boolean NOT NULL DEFAULT false,
    ADD COLUMN replacement_request_id uuid UNIQUE REFERENCES holiday_requests(id);

ALTER TABLE holiday_requests ADD CONSTRAINT employer_holiday_change CHECK (
    (employer_change_action = '' AND employer_change_operation_id IS NULL
        AND employer_changed_at IS NULL AND employer_changed_by IS NULL
        AND replacement_request_id IS NULL AND NOT exceptional_circumstances_confirmed)
    OR
    (account = 2 AND status = 'cancelled' AND employer_change_operation_id IS NOT NULL
        AND employer_changed_at IS NOT NULL AND employer_changed_by IS NOT NULL
        AND exceptional_circumstances_confirmed AND length(trim(employer_change_reason)) > 0
        AND ((employer_change_action = 'move' AND replacement_request_id IS NOT NULL AND replacement_request_id <> id)
            OR (employer_change_action = 'cancel' AND replacement_request_id IS NULL)))
);
