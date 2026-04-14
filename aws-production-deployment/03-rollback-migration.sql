-- =====================================================
-- Insurance Tracker: Rollback Script
-- =====================================================
-- Description: Rolls back the query/response tracking fields migration
-- WARNING: This will remove the 16 new columns and any data stored in them
-- IMPORTANT: Only use this if the migration fails or needs to be reverted
-- =====================================================

-- IMPORTANT: Run this within a transaction for safety
BEGIN;

-- =====================================================
-- STEP 1: Backup Data (Optional but Recommended)
-- =====================================================

-- Create backup tables with the new data before rolling back
-- Uncomment these lines if you want to preserve the data

-- CREATE TABLE life_insurance_policies_query_backup AS
-- SELECT 
--     id,
--     first_query_raise_by_insurance_team,
--     first_query_raise_by_insurance_team_date,
--     first_query_intimation_by_lmf,
--     first_query_intimation_by_lmf_date,
--     first_response_from_client,
--     first_response_from_client_date,
--     first_doc_submission_by_lmf,
--     first_doc_submission_by_lmf_date,
--     second_query_raise_by_insurance_team,
--     second_query_raise_by_insurance_team_date,
--     second_query_intimation_by_lmf,
--     second_query_intimation_by_lmf_date,
--     second_response_from_client,
--     second_response_from_client_date,
--     second_doc_submission_by_lmf,
--     second_doc_submission_by_lmf_date
-- FROM life_insurance_policies;

-- CREATE TABLE hospicase_claims_query_backup AS
-- SELECT 
--     id,
--     first_query_raise_by_insurance_team,
--     first_query_raise_by_insurance_team_date,
--     first_query_intimation_by_lmf,
--     first_query_intimation_by_lmf_date,
--     first_response_from_client,
--     first_response_from_client_date,
--     first_doc_submission_by_lmf,
--     first_doc_submission_by_lmf_date,
--     second_query_raise_by_insurance_team,
--     second_query_raise_by_insurance_team_date,
--     second_query_intimation_by_lmf,
--     second_query_intimation_by_lmf_date,
--     second_response_from_client,
--     second_response_from_client_date,
--     second_doc_submission_by_lmf,
--     second_doc_submission_by_lmf_date
-- FROM hospicase_claims;

-- =====================================================
-- STEP 2: Drop Query/Response Fields from life_insurance_policies
-- =====================================================

ALTER TABLE life_insurance_policies
DROP COLUMN IF EXISTS first_query_raise_by_insurance_team,
DROP COLUMN IF EXISTS first_query_raise_by_insurance_team_date,
DROP COLUMN IF EXISTS first_query_intimation_by_lmf,
DROP COLUMN IF EXISTS first_query_intimation_by_lmf_date,
DROP COLUMN IF EXISTS first_response_from_client,
DROP COLUMN IF EXISTS first_response_from_client_date,
DROP COLUMN IF EXISTS first_doc_submission_by_lmf,
DROP COLUMN IF EXISTS first_doc_submission_by_lmf_date,
DROP COLUMN IF EXISTS second_query_raise_by_insurance_team,
DROP COLUMN IF EXISTS second_query_raise_by_insurance_team_date,
DROP COLUMN IF EXISTS second_query_intimation_by_lmf,
DROP COLUMN IF EXISTS second_query_intimation_by_lmf_date,
DROP COLUMN IF EXISTS second_response_from_client,
DROP COLUMN IF EXISTS second_response_from_client_date,
DROP COLUMN IF EXISTS second_doc_submission_by_lmf,
DROP COLUMN IF EXISTS second_doc_submission_by_lmf_date;

-- =====================================================
-- STEP 3: Drop Query/Response Fields from hospicase_claims
-- =====================================================

ALTER TABLE hospicase_claims
DROP COLUMN IF EXISTS first_query_raise_by_insurance_team,
DROP COLUMN IF EXISTS first_query_raise_by_insurance_team_date,
DROP COLUMN IF EXISTS first_query_intimation_by_lmf,
DROP COLUMN IF EXISTS first_query_intimation_by_lmf_date,
DROP COLUMN IF EXISTS first_response_from_client,
DROP COLUMN IF EXISTS first_response_from_client_date,
DROP COLUMN IF EXISTS first_doc_submission_by_lmf,
DROP COLUMN IF EXISTS first_doc_submission_by_lmf_date,
DROP COLUMN IF EXISTS second_query_raise_by_insurance_team,
DROP COLUMN IF EXISTS second_query_raise_by_insurance_team_date,
DROP COLUMN IF EXISTS second_query_intimation_by_lmf,
DROP COLUMN IF EXISTS second_query_intimation_by_lmf_date,
DROP COLUMN IF EXISTS second_response_from_client,
DROP COLUMN IF EXISTS second_response_from_client_date,
DROP COLUMN IF EXISTS second_doc_submission_by_lmf,
DROP COLUMN IF EXISTS second_doc_submission_by_lmf_date;

-- =====================================================
-- STEP 4: Verify Rollback Success
-- =====================================================

DO $$
DECLARE
    life_insurance_count INTEGER;
    hospicase_count INTEGER;
BEGIN
    -- Count remaining query/response columns in life_insurance_policies
    SELECT COUNT(*)
    INTO life_insurance_count
    FROM information_schema.columns
    WHERE table_name = 'life_insurance_policies'
    AND column_name IN (
        'first_query_raise_by_insurance_team',
        'first_query_raise_by_insurance_team_date',
        'first_query_intimation_by_lmf',
        'first_query_intimation_by_lmf_date',
        'first_response_from_client',
        'first_response_from_client_date',
        'first_doc_submission_by_lmf',
        'first_doc_submission_by_lmf_date',
        'second_query_raise_by_insurance_team',
        'second_query_raise_by_insurance_team_date',
        'second_query_intimation_by_lmf',
        'second_query_intimation_by_lmf_date',
        'second_response_from_client',
        'second_response_from_client_date',
        'second_doc_submission_by_lmf',
        'second_doc_submission_by_lmf_date'
    );

    -- Count remaining query/response columns in hospicase_claims
    SELECT COUNT(*)
    INTO hospicase_count
    FROM information_schema.columns
    WHERE table_name = 'hospicase_claims'
    AND column_name IN (
        'first_query_raise_by_insurance_team',
        'first_query_raise_by_insurance_team_date',
        'first_query_intimation_by_lmf',
        'first_query_intimation_by_lmf_date',
        'first_response_from_client',
        'first_response_from_client_date',
        'first_doc_submission_by_lmf',
        'first_doc_submission_by_lmf_date',
        'second_query_raise_by_insurance_team',
        'second_query_raise_by_insurance_team_date',
        'second_query_intimation_by_lmf',
        'second_query_intimation_by_lmf_date',
        'second_response_from_client',
        'second_response_from_client_date',
        'second_doc_submission_by_lmf',
        'second_doc_submission_by_lmf_date'
    );

    -- Verify all columns were dropped
    IF life_insurance_count = 0 AND hospicase_count = 0 THEN
        RAISE NOTICE '✓ Rollback successful: All query/response fields removed';
    ELSE
        RAISE EXCEPTION 'Rollback verification failed: Found % columns in life_insurance_policies and % in hospicase_claims',
            life_insurance_count, hospicase_count;
    END IF;
END $$;

-- Commit transaction if all checks pass
COMMIT;

-- =====================================================
-- Rollback Complete
-- =====================================================
-- The database has been rolled back to the pre-migration state.
-- If you created backup tables, they contain the data that was removed.
-- =====================================================
