# AWS Production Deployment Guide
# Insurance Tracker System - Database Migration

## Overview

This package contains all necessary scripts and documentation to safely deploy the Insurance Tracker System's query/response tracking feature to AWS production environment.

## What's Included

### Migration Scripts
1. **01-migration-add-query-response-fields.sql** - Main migration script
2. **02-verify-migration.sql** - Verification and validation script
3. **03-rollback-migration.sql** - Rollback script (emergency use only)

### Automation Scripts
4. **04-pre-migration-snapshot.sh** - Creates RDS snapshot and baseline
5. **05-run-migration.sh** - Executes migration with safety checks
6. **06-post-migration-validation.sh** - Comprehensive post-migration checks

### Documentation
7. **README.md** - This file
8. **DEPLOYMENT_RUNBOOK.md** - Detailed step-by-step deployment guide

## Quick Start

### Prerequisites

Before running any scripts, ensure you have:

- [x] AWS CLI installed and configured
- [x] PostgreSQL client tools (psql, pg_dump)
- [x] Access to AWS RDS instance
- [x] DATABASE_URL environment variable set
- [x] IAM permissions for RDS snapshots
- [x] Maintenance window scheduled (optional but recommended)

### Environment Setup

```bash
# Set your AWS RDS database connection
export DATABASE_URL="postgresql://username:password@your-rds-endpoint.region.rds.amazonaws.com:5432/insurance_tracker"

# Verify AWS CLI is configured
aws sts get-caller-identity

# Test database connection
psql "$DATABASE_URL" -c "SELECT version();"
```

### Quick Deployment (3-Step Process)

```bash
# Step 1: Create backup and snapshot
chmod +x 04-pre-migration-snapshot.sh
./04-pre-migration-snapshot.sh your-rds-instance-id

# Step 2: Run migration
chmod +x 05-run-migration.sh
./05-run-migration.sh

# Step 3: Validate results
chmod +x 06-post-migration-validation.sh
./06-post-migration-validation.sh
```

## What This Migration Does

This migration adds **16 new fields** (8 value + 8 date pairs) to track query/response workflows:

### Tables Modified
- `life_insurance_policies` - Adds 16 fields
- `hospicase_claims` - Adds 16 fields

### Fields Added

Each table receives these 8 tracking items (each with value + date):

1. **1st Query raise by Insurance Team**
   - `first_query_raise_by_insurance_team` (TEXT)
   - `first_query_raise_by_insurance_team_date` (DATE)

2. **1st Query Intimation by LMF**
   - `first_query_intimation_by_lmf` (TEXT)
   - `first_query_intimation_by_lmf_date` (DATE)

3. **1st Response from Client**
   - `first_response_from_client` (TEXT)
   - `first_response_from_client_date` (DATE)

4. **1st Document submission by LMF**
   - `first_doc_submission_by_lmf` (TEXT)
   - `first_doc_submission_by_lmf_date` (DATE)

5. **2nd Query raise by Insurance Team**
   - `second_query_raise_by_insurance_team` (TEXT)
   - `second_query_raise_by_insurance_team_date` (DATE)

6. **2nd Query Intimation by LMF**
   - `second_query_intimation_by_lmf` (TEXT)
   - `second_query_intimation_by_lmf_date` (DATE)

7. **2nd Response from Client**
   - `second_response_from_client` (TEXT)
   - `second_response_from_client_date` (DATE)

8. **2nd Document submission by LMF**
   - `second_doc_submission_by_lmf` (TEXT)
   - `second_doc_submission_by_lmf_date` (DATE)

### Migration Characteristics

- ✅ **Safe**: Uses `IF NOT EXISTS` to prevent errors on re-runs
- ✅ **Non-destructive**: Only adds columns, no data deletion
- ✅ **Zero downtime**: All new columns are nullable
- ✅ **Transactional**: Wrapped in BEGIN/COMMIT for atomicity
- ✅ **Verified**: Built-in verification checks

## Manual Migration Steps

If you prefer to run the migration manually:

### 1. Create RDS Snapshot

```bash
# Create snapshot via AWS Console or CLI
aws rds create-db-snapshot \
  --db-instance-identifier your-rds-instance \
  --db-snapshot-identifier migration-backup-$(date +%Y%m%d)
```

### 2. Export Current Schema (Baseline)

```bash
pg_dump "$DATABASE_URL" --schema-only > schema_before_migration.sql

# Count records before migration
psql "$DATABASE_URL" -c "
  SELECT 'life_insurance_policies' AS table, COUNT(*) FROM life_insurance_policies
  UNION ALL
  SELECT 'hospicase_claims', COUNT(*) FROM hospicase_claims;
" > record_counts_before.txt
```

### 3. Run Migration

```bash
psql "$DATABASE_URL" -f 01-migration-add-query-response-fields.sql
```

### 4. Verify Migration

```bash
psql "$DATABASE_URL" -f 02-verify-migration.sql
```

### 5. Deploy Application Code

After successful migration, deploy the updated application code that uses the new fields.

## Rollback Procedure

If you encounter issues and need to rollback:

### Option 1: Use Rollback Script (Fastest)

```bash
# This removes the 16 new columns
psql "$DATABASE_URL" -f 03-rollback-migration.sql
```

### Option 2: Restore from RDS Snapshot (Nuclear Option)

```bash
# Restore entire database from snapshot
aws rds restore-db-instance-from-db-snapshot \
  --db-instance-identifier your-rds-instance-restored \
  --db-snapshot-identifier your-snapshot-id
```

## Validation Checklist

After migration, verify:

- [ ] All 16 columns exist in `life_insurance_policies`
- [ ] All 16 columns exist in `hospicase_claims`
- [ ] Record counts match pre-migration baseline
- [ ] No data loss in existing columns
- [ ] Application can read/write to new fields
- [ ] Forms display correctly in UI
- [ ] No errors in application logs

## AWS-Specific Considerations

### RDS Configuration

- **Instance Type**: Ensure adequate CPU/memory for migration
- **Storage**: Auto-scaling enabled for column additions
- **Backup Window**: Schedule migration during low-traffic period
- **Multi-AZ**: Migration works transparently with Multi-AZ setups

### Security

- **VPC Security Groups**: Ensure migration client can access RDS
- **IAM Roles**: Required permissions for snapshot creation
- **SSL/TLS**: Use `?sslmode=require` in DATABASE_URL if enabled
- **Secrets Manager**: Consider using AWS Secrets Manager for credentials

### Performance

- **Expected Duration**: < 30 seconds for most databases
- **Downtime**: Zero (all columns are nullable)
- **Locking**: Minimal table locks during ALTER TABLE
- **Impact**: Negligible performance impact

## Monitoring

### During Migration

Monitor these CloudWatch metrics:

- DatabaseConnections
- CPUUtilization
- FreeableMemory
- WriteLatency
- DiskQueueDepth

### After Migration

Watch for:

- Application error logs
- Slow query logs
- Unusual API response times
- Database connection pool exhaustion

## Support & Troubleshooting

### Common Issues

**Issue**: Migration script times out
**Solution**: Check network connectivity, RDS performance, or run during low-traffic window

**Issue**: "Column already exists" error
**Solution**: Safe to ignore - script uses `IF NOT EXISTS`

**Issue**: Permission denied
**Solution**: Ensure database user has ALTER TABLE privileges

**Issue**: Application errors after migration
**Solution**: Verify application code is updated to handle new fields

### Getting Help

1. Check migration_output.log and verification_output.log
2. Review AWS RDS logs in CloudWatch
3. Verify database connection and permissions
4. Contact development team with error details

## Files Reference

| File | Purpose | When to Use |
|------|---------|-------------|
| 01-migration-add-query-response-fields.sql | Main migration | Required - adds new fields |
| 02-verify-migration.sql | Verification | Required - validates success |
| 03-rollback-migration.sql | Rollback | Emergency only |
| 04-pre-migration-snapshot.sh | Backup automation | Recommended before migration |
| 05-run-migration.sh | Migration automation | Recommended for execution |
| 06-post-migration-validation.sh | Post-migration checks | Recommended after migration |

## Version History

- **v1.0** (2025-10-30) - Initial release: 16 query/response tracking fields

## License

Internal use only - Insurance Tracker System
