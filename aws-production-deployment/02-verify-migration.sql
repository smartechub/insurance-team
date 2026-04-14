-- =====================================================
-- Insurance Tracker: Migration Verification Script
-- =====================================================
-- Description: Verifies that the migration completed successfully
--              and all fields are properly configured
-- =====================================================

-- =====================================================
-- STEP 1: Verify Column Existence
-- =====================================================

SELECT 
    'life_insurance_policies' AS table_name,
    column_name,
    data_type,
    is_nullable,
    column_default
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
)
ORDER BY column_name;

SELECT 
    'hospicase_claims' AS table_name,
    column_name,
    data_type,
    is_nullable,
    column_default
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
)
ORDER BY column_name;

-- =====================================================
-- STEP 2: Verify Row Counts
-- =====================================================

SELECT 
    'Life Insurance Policies' AS module,
    COUNT(*) AS total_records
FROM life_insurance_policies;

SELECT 
    'Hospicase Claims' AS module,
    COUNT(*) AS total_records
FROM hospicase_claims;

-- =====================================================
-- STEP 3: Check for Data Loss
-- =====================================================

-- Verify existing data is intact
SELECT 
    'life_insurance_policies' AS table_name,
    COUNT(*) AS records_with_client_name,
    COUNT(CASE WHEN claim_status IS NOT NULL THEN 1 END) AS records_with_status
FROM life_insurance_policies;

SELECT 
    'hospicase_claims' AS table_name,
    COUNT(*) AS records_with_client_name,
    COUNT(CASE WHEN claim_status IS NOT NULL THEN 1 END) AS records_with_status
FROM hospicase_claims;

-- =====================================================
-- STEP 4: Sample New Fields
-- =====================================================

-- Show a sample of records to verify new fields are accessible
SELECT 
    id,
    client_name,
    claim_status,
    first_query_raise_by_insurance_team,
    first_query_raise_by_insurance_team_date,
    created_at
FROM life_insurance_policies
LIMIT 5;

SELECT 
    id,
    client_name,
    claim_status,
    first_query_raise_by_insurance_team,
    first_query_raise_by_insurance_team_date,
    created_at
FROM hospicase_claims
LIMIT 5;

-- =====================================================
-- STEP 5: Validation Summary
-- =====================================================

DO $$
DECLARE
    life_ins_columns INTEGER;
    hospicase_columns INTEGER;
    life_ins_records INTEGER;
    hospicase_records INTEGER;
BEGIN
    -- Count columns
    SELECT COUNT(*) INTO life_ins_columns
    FROM information_schema.columns
    WHERE table_name = 'life_insurance_policies'
    AND column_name LIKE '%query%' OR column_name LIKE '%response%' OR column_name LIKE '%doc_submission%';
    
    SELECT COUNT(*) INTO hospicase_columns
    FROM information_schema.columns
    WHERE table_name = 'hospicase_claims'
    AND column_name LIKE '%query%' OR column_name LIKE '%response%' OR column_name LIKE '%doc_submission%';
    
    -- Count records
    SELECT COUNT(*) INTO life_ins_records FROM life_insurance_policies;
    SELECT COUNT(*) INTO hospicase_records FROM hospicase_claims;
    
    RAISE NOTICE '========================================';
    RAISE NOTICE 'MIGRATION VERIFICATION SUMMARY';
    RAISE NOTICE '========================================';
    RAISE NOTICE 'Life Insurance Policies:';
    RAISE NOTICE '  - Query/Response columns: %', life_ins_columns;
    RAISE NOTICE '  - Total records: %', life_ins_records;
    RAISE NOTICE 'Hospicase Claims:';
    RAISE NOTICE '  - Query/Response columns: %', hospicase_columns;
    RAISE NOTICE '  - Total records: %', hospicase_records;
    RAISE NOTICE '========================================';
    
    IF life_ins_columns >= 16 AND hospicase_columns >= 16 THEN
        RAISE NOTICE '✓ VERIFICATION PASSED';
    ELSE
        RAISE WARNING '✗ VERIFICATION FAILED - Missing columns';
    END IF;
END $$;
