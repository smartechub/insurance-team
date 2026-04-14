#!/bin/bash

# =====================================================
# Insurance Tracker: Pre-Migration Snapshot Script
# =====================================================
# Description: Creates database snapshot and backup before migration
# Usage: ./04-pre-migration-snapshot.sh [RDS_INSTANCE_ID]
# =====================================================

set -e  # Exit on error
set -u  # Exit on undefined variable

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Configuration
TIMESTAMP=$(date +%Y%m%d_%H%M%S)
BACKUP_DIR="./backups/${TIMESTAMP}"
RDS_INSTANCE_ID="${1:-}"

echo -e "${BLUE}========================================${NC}"
echo -e "${BLUE}Insurance Tracker Pre-Migration Backup${NC}"
echo -e "${BLUE}========================================${NC}"

# Check if RDS instance ID is provided
if [ -z "$RDS_INSTANCE_ID" ]; then
    echo -e "${RED}Error: RDS Instance ID not provided${NC}"
    echo "Usage: $0 <RDS_INSTANCE_ID>"
    echo "Example: $0 insurance-tracker-prod"
    exit 1
fi

# =====================================================
# STEP 1: Create Backup Directory
# =====================================================

echo -e "\n${YELLOW}Step 1: Creating backup directory...${NC}"
mkdir -p "$BACKUP_DIR"
echo -e "${GREEN}✓ Backup directory created: $BACKUP_DIR${NC}"

# =====================================================
# STEP 2: Create RDS Snapshot
# =====================================================

echo -e "\n${YELLOW}Step 2: Creating RDS snapshot...${NC}"
SNAPSHOT_ID="insurance-tracker-migration-${TIMESTAMP}"

aws rds create-db-snapshot \
    --db-instance-identifier "$RDS_INSTANCE_ID" \
    --db-snapshot-identifier "$SNAPSHOT_ID" \
    --tags "Key=Purpose,Value=PreMigrationBackup" "Key=Timestamp,Value=$TIMESTAMP"

if [ $? -eq 0 ]; then
    echo -e "${GREEN}✓ RDS snapshot created: $SNAPSHOT_ID${NC}"
    echo "  Snapshot ID: $SNAPSHOT_ID"
else
    echo -e "${RED}✗ Failed to create RDS snapshot${NC}"
    exit 1
fi

# Wait for snapshot to complete
echo -e "${YELLOW}Waiting for snapshot to complete...${NC}"
aws rds wait db-snapshot-completed --db-snapshot-identifier "$SNAPSHOT_ID"
echo -e "${GREEN}✓ Snapshot completed${NC}"

# =====================================================
# STEP 3: Export Database Schema
# =====================================================

echo -e "\n${YELLOW}Step 3: Exporting database schema...${NC}"

# Note: Update these connection details for your AWS RDS instance
# You can use environment variables or AWS Secrets Manager
if [ -n "${DATABASE_URL:-}" ]; then
    pg_dump "$DATABASE_URL" --schema-only > "$BACKUP_DIR/schema_backup.sql"
    echo -e "${GREEN}✓ Schema exported to: $BACKUP_DIR/schema_backup.sql${NC}"
else
    echo -e "${YELLOW}⚠ DATABASE_URL not set. Skipping schema export.${NC}"
    echo "  Set DATABASE_URL environment variable or export manually."
fi

# =====================================================
# STEP 4: Count Records (Pre-Migration)
# =====================================================

echo -e "\n${YELLOW}Step 4: Counting records (pre-migration baseline)...${NC}"

if [ -n "${DATABASE_URL:-}" ]; then
    psql "$DATABASE_URL" -c "
        SELECT 'life_insurance_policies' AS table_name, COUNT(*) AS record_count 
        FROM life_insurance_policies
        UNION ALL
        SELECT 'hospicase_claims', COUNT(*) FROM hospicase_claims
        UNION ALL
        SELECT 'users', COUNT(*) FROM users
        UNION ALL
        SELECT 'audit_logs', COUNT(*) FROM audit_logs
        UNION ALL
        SELECT 'import_logs', COUNT(*) FROM import_logs
        UNION ALL
        SELECT 'master_sheet_entries', COUNT(*) FROM master_sheet_entries;
    " > "$BACKUP_DIR/record_counts_pre_migration.txt"
    
    echo -e "${GREEN}✓ Record counts saved to: $BACKUP_DIR/record_counts_pre_migration.txt${NC}"
    cat "$BACKUP_DIR/record_counts_pre_migration.txt"
else
    echo -e "${YELLOW}⚠ DATABASE_URL not set. Skipping record count.${NC}"
fi

# =====================================================
# STEP 5: Create Backup Summary
# =====================================================

echo -e "\n${YELLOW}Step 5: Creating backup summary...${NC}"

cat > "$BACKUP_DIR/backup_summary.txt" << EOF
========================================
Insurance Tracker Pre-Migration Backup
========================================

Backup Timestamp: $TIMESTAMP
RDS Instance ID: $RDS_INSTANCE_ID
RDS Snapshot ID: $SNAPSHOT_ID

Backup Location: $BACKUP_DIR

Files Created:
- schema_backup.sql (Database schema)
- record_counts_pre_migration.txt (Record counts baseline)
- backup_summary.txt (This file)

Next Steps:
1. Verify snapshot completion in AWS Console
2. Review record counts and schema
3. Proceed with migration using 01-migration-add-query-response-fields.sql
4. After migration, run 02-verify-migration.sql
5. Compare post-migration record counts with this baseline

Rollback Instructions:
If migration fails, restore from snapshot:
  aws rds restore-db-instance-from-db-snapshot \\
    --db-instance-identifier $RDS_INSTANCE_ID-restored \\
    --db-snapshot-identifier $SNAPSHOT_ID

Or use rollback script:
  psql \$DATABASE_URL -f 03-rollback-migration.sql

========================================
EOF

echo -e "${GREEN}✓ Backup summary created: $BACKUP_DIR/backup_summary.txt${NC}"

# =====================================================
# Summary
# =====================================================

echo -e "\n${GREEN}========================================${NC}"
echo -e "${GREEN}Pre-Migration Backup Complete${NC}"
echo -e "${GREEN}========================================${NC}"
echo -e "${BLUE}Snapshot ID:${NC} $SNAPSHOT_ID"
echo -e "${BLUE}Backup Directory:${NC} $BACKUP_DIR"
echo -e "\n${YELLOW}Important:${NC}"
echo "1. Verify snapshot in AWS Console before proceeding"
echo "2. Keep this backup until migration is verified successful"
echo "3. Review backup_summary.txt for details"
echo -e "\n${GREEN}You can now proceed with the migration.${NC}"
