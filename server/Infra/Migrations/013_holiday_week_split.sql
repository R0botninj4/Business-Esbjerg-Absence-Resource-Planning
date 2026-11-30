ALTER TABLE holiday_balance_adjustments
    ADD COLUMN first_four_weeks_hours numeric,
    ADD COLUMN fifth_week_hours numeric,
    ADD COLUMN prior_first_four_weeks_earned_days numeric,
    ADD COLUMN week_split_reference text,
    ADD COLUMN week_split_recorded_at timestamptz,
    ADD COLUMN week_split_recorded_by uuid REFERENCES users(id);

ALTER TABLE holiday_balance_adjustments ADD CONSTRAINT holiday_week_split_total CHECK (
    (first_four_weeks_hours IS NULL AND fifth_week_hours IS NULL)
    OR (account = 1 AND first_four_weeks_hours IS NOT NULL AND fifth_week_hours IS NOT NULL
        AND first_four_weeks_hours + fifth_week_hours = hours));
