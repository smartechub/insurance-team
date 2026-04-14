#!/bin/bash

# =====================================================
# Insurance Tracker: Migration Execution Script
# =====================================================
# Description: Executes the migration and verification scripts
# Usage: ./05-run-migration.sh
# Prerequisites: DATABASE_URL environment variable must be set
# =====================================================

set -e  # Exit on error
set -u  # Exit on undefined variable

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

echo -e "${BLUE}========================================${NC}"
echo -e "${BLUE}Insurance Tracker Migration Execution${NC}"
echo -e "${BLUE}========================================${NC}"

# =====================================================
# STEP 1: Check Prerequisites
# =====================================================

echo -e "\n${YELLOW}Step 1: Checking prerequisites...${NC}"

# Check if DATABASE_URL is set
if [ -z "${DATABASE_URL:-}" ]; then
    echo -e "${RED}✗ DATABASE_URL environment variable not set${NC}"
    echo "Please set DATABASE_URL to your AWS RDS connection string:"
    echo "  export DATABASE_URL='postgresql://username:password@rds-endpoint:5432/dbname'"
    exit 1
fi

echo -e "${GREEN}✓ DATABASE_URL is set${NC}"

# Check if psql is available
if ! command -v psql &> /dev/null; then
    echo -e "${RED}✗ psql command not found${NC}"
    echo "Please install PostgreSQL client tools"
    exit 1
fi

echo -e "${GREEN}✓ psql is available${NC}"

# Check if migration file exists
if [ ! -f "01-migration-add-query-response-fields.sql" ]; then
    echo -e "${RED}✗ Migration file not found${NC}"
    echo "Please ensure 01-migration-add-query-response-fields.sql is in the current directory"
    exit 1
fi

echo -e "${GREEN}✓ Migration file found${NC}"

# =====================================================
# STEP 2: Test Database Connection
# =====================================================

echo -e "\n${YELLOW}Step 2: Testing database connection...${NC}"

if psql "$DATABASE_URL" -c "SELECT version();" > /dev/null 2>&1; then
    echo -e "${GREEN}✓ Database connection successful${NC}"
    psql "$DATABASE_URL" -t -c "SELECT version();" | head -1
else
    echo -e "${RED}✗ Database connection failed${NC}"
    echo "Please check your DATABASE_URL and network connectivity"
    exit 1
fi

# =====================================================
# STEP 3: Confirmation Prompt
# =====================================================

echo -e "\n${YELLOW}========================================${NC}"
echo -e "${YELLOW}IMPORTANT: Ready to run migration${NC}"
echo -e "${YELLOW}========================================${NC}"
echo "This will add 16 new fields to your production database."
echo "Tables affected:"
echo "  - life_insurance_policies"
echo "  - hospicase_claims"
echo ""
echo "Before proceeding, ensure you have:"
echo "  ✓ Created a database snapshot"
echo "  ✓ Backed up important data"
echo "  ✓ Scheduled maintenance window (if applicable)"
echo "  ✓ Notified team members"
echo ""

read -p "Do you want to proceed with the migration? (yes/no): " -r
echo

if [[ ! $REPLY =~ ^[Yy][Ee][Ss]$ ]]; then
    echo -e "${YELLOW}Migration cancelled by user${NC}"
    exit 0
fi

# =====================================================
# STEP 4: Run Migration
# =====================================================

echo -e "\n${YELLOW}Step 4: Executing migration...${NC}"

MIGRATION_START=$(date +%s)

if psql "$DATABASE_URL" -f "01-migration-add-query-response-fields.sql" > migration_output.log 2>&1; then
    echo -e "${GREEN}✓ Migration executed successfully${NC}"
    
    # Show migration output
    if grep -q "Migration successful" migration_output.log; then
        grep "Migration successful" migration_output.log
    fi
else
    echo -e "${RED}✗ Migration failed${NC}"
    echo "Check migration_output.log for details"
    cat migration_output.log
    exit 1
fi

MIGRATION_END=$(date +%s)
MIGRATION_DURATION=$((MIGRATION_END - MIGRATION_START))

echo -e "${GREEN}Migration completed in ${MIGRATION_DURATION} seconds${NC}"

# =====================================================
# STEP 5: Run Verification
# =====================================================

echo -e "\n${YELLOW}Step 5: Running verification checks...${NC}"

if psql "$DATABASE_URL" -f "02-verify-migration.sql" > verification_output.log 2>&1; then
    echo -e "${GREEN}✓ Verification completed${NC}"
    
    # Show verification summary
    echo -e "\n${BLUE}Verification Results:${NC}"
    cat verification_output.log | grep -E "table_name|total_records|VERIFICATION|columns" || cat verification_output.log
else
    echo -e "${RED}✗ Verification failed${NC}"
    echo "Check verification_output.log for details"
    cat verification_output.log
    exit 1
fi

# =====================================================
# STEP 6: Final Summary
# =====================================================

echo -e "\n${GREEN}========================================${NC}"
echo -e "${GREEN}Migration Completed Successfully${NC}"
echo -e "${GREEN}========================================${NC}"
echo -e "${BLUE}Duration:${NC} ${MIGRATION_DURATION} seconds"
echo -e "${BLUE}Logs Created:${NC}"
echo "  - migration_output.log"
echo "  - verification_output.log"

echo -e "\n${YELLOW}Next Steps:${NC}"
echo "1. Review verification_output.log for detailed results"
echo "2. Deploy updated application code to use new fields"
echo "3. Monitor application logs for any issues"
echo "4. Keep database snapshot until verified stable"

echo -e "\n${GREEN}Migration successful!${NC}"
