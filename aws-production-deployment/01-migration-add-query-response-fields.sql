-- =====================================================
-- Insurance Tracker: Add Query/Response Tracking Fields
-- Migration Script for AWS Production Deployment
-- =====================================================
-- Description: Adds 16 new fields (8 value + 8 date pairs) to both
--              life_insurance_policies and hospicase_claims tables
-- Author: Insurance Tracker System
-- Date: 2025-10-30
-- Version: 1.0
-- =====================================================

-- IMPORTANT: Run this within a transaction for safety
BEGIN;

-- =====================================================
-- STEP 1: Add Query/Response Fields to life_insurance_policies
-- =====================================================

-- Add 1st Query Tracking Fields
ALTER TABLE life_insurance_policies
ADD COLUMN IF NOT EXISTS first_query_raise_by_insurance_team TEXT,
ADD COLUMN IF NOT EXISTS first_query_raise_by_insurance_team_date DATE;

ALTER TABLE life_insurance_policies
ADD COLUMN IF NOT EXISTS first_query_intimation_by_lmf TEXT,
ADD COLUMN IF NOT EXISTS first_query_intimation_by_lmf_date DATE;

ALTER TABLE life_insurance_policies
ADD COLUMN IF NOT EXISTS first_response_from_client TEXT,
ADD COLUMN IF NOT EXISTS first_response_from_client_date DATE;

ALTER TABLE life_insurance_policies
ADD COLUMN IF NOT EXISTS first_doc_submission_by_lmf TEXT,
ADD COLUMN IF NOT EXISTS first_doc_submission_by_lmf_date DATE;

-- Add 2nd Query Tracking Fields
ALTER TABLE life_insurance_policies
ADD COLUMN IF NOT EXISTS second_query_raise_by_insurance_team TEXT,
ADD COLUMN IF NOT EXISTS second_query_raise_by_insurance_team_date DATE;

ALTER TABLE life_insurance_policies
ADD COLUMN IF NOT EXISTS second_query_intimation_by_lmf TEXT,
ADD COLUMN IF NOT EXISTS second_query_intimation_by_lmf_date DATE;

ALTER TABLE life_insurance_policies
ADD COLUMN IF NOT EXISTS second_response_from_client TEXT,
ADD COLUMN IF NOT EXISTS second_response_from_client_date DATE;

ALTER TABLE life_insurance_policies
ADD COLUMN IF NOT EXISTS second_doc_submission_by_lmf TEXT,
ADD COLUMN IF NOT EXISTS second_doc_submission_by_lmf_date DATE;

-- =====================================================
-- STEP 2: Add Query/Response Fields to hospicase_claims
-- =====================================================

-- Add 1st Query Tracking Fields
ALTER TABLE hospicase_claims
ADD COLUMN IF NOT EXISTS first_query_raise_by_insurance_team TEXT,
ADD COLUMN IF NOT EXISTS first_query_raise_by_insurance_team_date DATE;

ALTER TABLE hospicase_claims
ADD COLUMN IF NOT EXISTS first_query_intimation_by_lmf TEXT,
ADD COLUMN IF NOT EXISTS first_query_intimation_by_lmf_date DATE;

ALTER TABLE hospicase_claims
ADD COLUMN IF NOT EXISTS first_response_from_client TEXT,
ADD COLUMN IF NOT EXISTS first_response_from_client_date DATE;

ALTER TABLE hospicase_claims
ADD COLUMN IF NOT EXISTS first_doc_submission_by_lmf TEXT,
ADD COLUMN IF NOT EXISTS first_doc_submission_by_lmf_date DATE;

-- Add 2nd Query Tracking Fields
ALTER TABLE hospicase_claims
ADD COLUMN IF NOT EXISTS second_query_raise_by_insurance_team TEXT,
ADD COLUMN IF NOT EXISTS second_query_raise_by_insurance_team_date DATE;

ALTER TABLE hospicase_claims
ADD COLUMN IF NOT EXISTS second_query_intimation_by_lmf TEXT,
ADD COLUMN IF NOT EXISTS second_query_intimation_by_lmf_date DATE;

ALTER TABLE hospicase_claims
ADD COLUMN IF NOT EXISTS second_response_from_client TEXT,
ADD COLUMN IF NOT EXISTS second_response_from_client_date DATE;

ALTER TABLE hospicase_claims
ADD COLUMN IF NOT EXISTS second_doc_submission_by_lmf TEXT,
ADD COLUMN IF NOT EXISTS second_doc_submission_by_lmf_date DATE;

-- =====================================================
-- STEP 3: Verify Migration Success
-- =====================================================

-- Check that all columns were added successfully
DO $$
DECLARE
    life_insurance_count INTEGER;
    hospicase_count INTEGER;
BEGIN
    -- Count new columns in life_insurance_policies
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

    -- Count new columns in hospicase_claims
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

    -- Verify all columns exist
    IF life_insurance_count = 16 AND hospicase_count = 16 THEN
        RAISE NOTICE '✓ Migration successful: All 16 fields added to both tables';
        RAISE NOTICE '  - life_insurance_policies: % columns added', life_insurance_count;
        RAISE NOTICE '  - hospicase_claims: % columns added', hospicase_count;
    ELSE
        RAISE EXCEPTION 'Migration verification failed: Expected 16 columns in each table, found % in life_insurance_policies and % in hospicase_claims',
            life_insurance_count, hospicase_count;
    END IF;
END $$;

-- Commit transaction if all checks pass
COMMIT;

-- =====================================================
-- Migration Complete
-- =====================================================
-- Next Steps:
-- 1. Verify row counts match pre-migration snapshot
-- 2. Run verification script (02-verify-migration.sql)
-- 3. Deploy updated application code
-- 4. Monitor application logs and audit tables
-- =====================================================
