#!/bin/bash

# =====================================================
# Insurance Tracker: Post-Migration Validation Script
# =====================================================
# Description: Comprehensive validation after migration
# Usage: ./06-post-migration-validation.sh
# =====================================================

set -e  # Exit on error
set -u  # Exit on undefined variable

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

VALIDATION_FAILED=0

echo -e "${BLUE}========================================${NC}"
echo -e "${BLUE}Post-Migration Validation${NC}"
echo -e "${BLUE}========================================${NC}"

# Check if DATABASE_URL is set
if [ -z "${DATABASE_URL:-}" ]; then
    echo -e "${RED}✗ DATABASE_URL environment variable not set${NC}"
    exit 1
fi

# =====================================================
# Test 1: Column Existence Check
# =====================================================

echo -e "\n${YELLOW}Test 1: Verifying column existence...${NC}"

LIFE_INS_COLUMNS=$(psql "$DATABASE_URL" -t -c "
    SELECT COUNT(*)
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
" | tr -d ' ')

HOSPICASE_COLUMNS=$(psql "$DATABASE_URL" -t -c "
    SELECT COUNT(*)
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
" | tr -d ' ')

if [ "$LIFE_INS_COLUMNS" -eq 16 ] && [ "$HOSPICASE_COLUMNS" -eq 16 ]; then
    echo -e "${GREEN}✓ All 32 columns exist (16 per table)${NC}"
else
    echo -e "${RED}✗ Column count mismatch${NC}"
    echo "  Life Insurance: $LIFE_INS_COLUMNS (expected 16)"
    echo "  Hospicase: $HOSPICASE_COLUMNS (expected 16)"
    VALIDATION_FAILED=1
fi

# =====================================================
# Test 2: Data Integrity Check
# =====================================================

echo -e "\n${YELLOW}Test 2: Verifying data integrity...${NC}"

# Check if existing data is intact
LIFE_INS_COUNT=$(psql "$DATABASE_URL" -t -c "SELECT COUNT(*) FROM life_insurance_policies;" | tr -d ' ')
HOSPICASE_COUNT=$(psql "$DATABASE_URL" -t -c "SELECT COUNT(*) FROM hospicase_claims;" | tr -d ' ')

echo -e "${BLUE}Record counts:${NC}"
echo "  Life Insurance Policies: $LIFE_INS_COUNT"
echo "  Hospicase Claims: $HOSPICASE_COUNT"

# Verify no NULL client names (data corruption check)
NULL_CLIENTS=$(psql "$DATABASE_URL" -t -c "
    SELECT COUNT(*) FROM (
        SELECT client_name FROM life_insurance_policies WHERE client_name IS NULL
        UNION ALL
        SELECT client_name FROM hospicase_claims WHERE client_name IS NULL
    ) AS nulls;
" | tr -d ' ')

if [ "$NULL_CLIENTS" -eq 0 ]; then
    echo -e "${GREEN}✓ No data corruption detected${NC}"
else
    echo -e "${YELLOW}⚠ Found $NULL_CLIENTS records with NULL client names${NC}"
fi

# =====================================================
# Test 3: Column Types Verification
# =====================================================

echo -e "\n${YELLOW}Test 3: Verifying column data types...${NC}"

WRONG_TYPES=$(psql "$DATABASE_URL" -t -c "
    SELECT COUNT(*)
    FROM information_schema.columns
    WHERE table_name IN ('life_insurance_policies', 'hospicase_claims')
    AND (
        (column_name LIKE '%_date' AND column_name LIKE '%query%' AND data_type != 'date')
        OR (column_name NOT LIKE '%_date' AND column_name LIKE '%query%' AND data_type != 'text')
        OR (column_name NOT LIKE '%_date' AND column_name LIKE '%response%' AND data_type != 'text')
        OR (column_name NOT LIKE '%_date' AND column_name LIKE '%submission%' AND data_type != 'text')
    );
" | tr -d ' ')

if [ "$WRONG_TYPES" -eq 0 ]; then
    echo -e "${GREEN}✓ All column types are correct${NC}"
else
    echo -e "${RED}✗ Found $WRONG_TYPES columns with incorrect data types${NC}"
    VALIDATION_FAILED=1
fi

# =====================================================
# Test 4: Nullable Constraint Check
# =====================================================

echo -e "\n${YELLOW}Test 4: Verifying nullable constraints...${NC}"

NOT_NULLABLE=$(psql "$DATABASE_URL" -t -c "
    SELECT COUNT(*)
    FROM information_schema.columns
    WHERE table_name IN ('life_insurance_policies', 'hospicase_claims')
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
    AND is_nullable = 'NO';
" | tr -d ' ')

if [ "$NOT_NULLABLE" -eq 0 ]; then
    echo -e "${GREEN}✓ All new columns are nullable (safe for zero-downtime)${NC}"
else
    echo -e "${RED}✗ Found $NOT_NULLABLE columns that are NOT NULL${NC}"
    VALIDATION_FAILED=1
fi

# =====================================================
# Test 5: Insert/Update Test
# =====================================================

echo -e "\n${YELLOW}Test 5: Testing insert and update operations...${NC}"

# Try to insert a test record
TEST_CLAIM_ID="TEST_MIGRATION_$(date +%s)"

psql "$DATABASE_URL" -c "
    INSERT INTO life_insurance_policies (
        client_name,
        first_query_raise_by_insurance_team,
        first_query_raise_by_insurance_team_date
    ) VALUES (
        'Test Migration Record',
        'Test query value',
        CURRENT_DATE
    );
" > /dev/null 2>&1

if [ $? -eq 0 ]; then
    echo -e "${GREEN}✓ Insert operation successful${NC}"
    
    # Clean up test record
    psql "$DATABASE_URL" -c "
        DELETE FROM life_insurance_policies 
        WHERE client_name = 'Test Migration Record';
    " > /dev/null 2>&1
    
    echo -e "${GREEN}✓ Delete operation successful${NC}"
else
    echo -e "${RED}✗ Insert operation failed${NC}"
    VALIDATION_FAILED=1
fi

# =====================================================
# Test 6: Application Query Test
# =====================================================

echo -e "\n${YELLOW}Test 6: Testing SELECT queries...${NC}"

# Simulate application query
psql "$DATABASE_URL" -c "
    SELECT 
        id,
        client_name,
        claim_status,
        first_query_raise_by_insurance_team,
        first_query_raise_by_insurance_team_date,
        second_response_from_client,
        second_response_from_client_date
    FROM life_insurance_policies
    LIMIT 5;
" > /dev/null 2>&1

if [ $? -eq 0 ]; then
    echo -e "${GREEN}✓ SELECT query successful${NC}"
else
    echo -e "${RED}✗ SELECT query failed${NC}"
    VALIDATION_FAILED=1
fi

# =====================================================
# Test 7: Performance Check
# =====================================================

echo -e "\n${YELLOW}Test 7: Checking query performance...${NC}"

QUERY_TIME=$(psql "$DATABASE_URL" -c "
    EXPLAIN ANALYZE SELECT * FROM life_insurance_policies LIMIT 100;
" 2>&1 | grep "Execution Time" | awk '{print $3}')

echo -e "${BLUE}Query execution time: ${QUERY_TIME}ms${NC}"

if (( $(echo "$QUERY_TIME < 1000" | bc -l) )); then
    echo -e "${GREEN}✓ Query performance is good${NC}"
else
    echo -e "${YELLOW}⚠ Query took longer than expected (${QUERY_TIME}ms)${NC}"
fi

# =====================================================
# Final Summary
# =====================================================

echo -e "\n${BLUE}========================================${NC}"
echo -e "${BLUE}Validation Summary${NC}"
echo -e "${BLUE}========================================${NC}"

if [ $VALIDATION_FAILED -eq 0 ]; then
    echo -e "${GREEN}✓ All validation tests passed${NC}"
    echo -e "\n${GREEN}Migration is successful and ready for production use!${NC}"
    exit 0
else
    echo -e "${RED}✗ Some validation tests failed${NC}"
    echo -e "\n${YELLOW}Please review the errors above and take corrective action.${NC}"
    echo "Consider rolling back if issues are critical."
    exit 1
fi
