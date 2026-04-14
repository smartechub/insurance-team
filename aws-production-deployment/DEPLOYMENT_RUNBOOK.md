# Insurance Tracker System - AWS Production Deployment Runbook

## Table of Contents

1. [Pre-Deployment Checklist](#pre-deployment-checklist)
2. [Environment Setup](#environment-setup)
3. [Step-by-Step Deployment](#step-by-step-deployment)
4. [Verification & Testing](#verification--testing)
5. [Rollback Procedure](#rollback-procedure)
6. [Troubleshooting](#troubleshooting)
7. [Post-Deployment](#post-deployment)

---

## Pre-Deployment Checklist

### Before You Begin

- [ ] **Review Change Request**: Understand what this migration does
- [ ] **Schedule Maintenance Window**: Optional but recommended (migration is zero-downtime)
- [ ] **Notify Stakeholders**: Inform team about deployment
- [ ] **Backup Strategy Confirmed**: Understand RDS snapshot retention
- [ ] **Rollback Plan Ready**: Know how to rollback if needed
- [ ] **AWS Access Verified**: Confirm you have necessary permissions
- [ ] **Database Access Verified**: Test connection to production RDS

### Required Permissions

AWS IAM permissions needed:
- `rds:CreateDBSnapshot`
- `rds:DescribeDBSnapshots`
- `rds:RestoreDBInstanceFromDBSnapshot`

Database permissions needed:
- `ALTER TABLE` on `life_insurance_policies` and `hospicase_claims`
- `SELECT` on `information_schema.columns`

### Tools & Environment

Ensure you have installed:
- AWS CLI (v2.x or higher)
- PostgreSQL client tools (psql, pg_dump)
- bash shell (for running scripts)

---

## Environment Setup

### 1. Configure AWS CLI

```bash
# Verify AWS CLI configuration
aws sts get-caller-identity

# Should show your AWS account details
# {
#     "UserId": "...",
#     "Account": "123456789012",
#     "Arn": "arn:aws:iam::123456789012:user/your-username"
# }
```

### 2. Set Database Connection

```bash
# Export DATABASE_URL with your AWS RDS connection string
export DATABASE_URL="postgresql://username:password@your-rds-endpoint.region.rds.amazonaws.com:5432/insurance_tracker"

# For production security, consider using AWS Secrets Manager:
# export DATABASE_URL=$(aws secretsmanager get-secret-value \
#   --secret-id prod/insurance-tracker/db-url \
#   --query SecretString \
#   --output text)
```

### 3. Test Database Connection

```bash
# Test connection
psql "$DATABASE_URL" -c "SELECT version();"

# Should output PostgreSQL version
# If connection fails, check:
# - Security groups (is your IP whitelisted?)
# - Network connectivity (VPN required?)
# - Credentials (correct username/password?)
```

### 4. Identify RDS Instance

```bash
# List your RDS instances
aws rds describe-db-instances \
  --query 'DBInstances[*].[DBInstanceIdentifier,Endpoint.Address]' \
  --output table

# Note the DBInstanceIdentifier for your production database
```

---

## Step-by-Step Deployment

### Phase 1: Pre-Migration Backup (15-30 minutes)

#### Step 1: Create RDS Snapshot

```bash
# Make scripts executable
chmod +x *.sh

# Run pre-migration snapshot script
./04-pre-migration-snapshot.sh your-rds-instance-id
```

**What this does:**
- Creates RDS snapshot with timestamp
- Exports database schema
- Records baseline record counts
- Creates backup summary document

**Expected output:**
```
========================================
Pre-Migration Backup Complete
========================================
Snapshot ID: insurance-tracker-migration-20251030_140530
Backup Directory: ./backups/20251030_140530
```

#### Step 2: Verify Snapshot Creation

```bash
# Check snapshot status in AWS Console or CLI
aws rds describe-db-snapshots \
  --db-snapshot-identifier insurance-tracker-migration-YYYYMMDD_HHMMSS

# Wait until Status shows "available"
```

#### Step 3: Review Baseline

```bash
# Review the backup summary
cat backups/*/backup_summary.txt

# Check record counts
cat backups/*/record_counts_pre_migration.txt
```

### Phase 2: Execute Migration (2-5 minutes)

#### Step 4: Run Migration Script

```bash
# Execute migration with automated safety checks
./05-run-migration.sh
```

**What this does:**
- Verifies prerequisites (DATABASE_URL, psql, files)
- Tests database connection
- Prompts for confirmation
- Executes migration SQL
- Runs verification checks
- Logs all output

**Expected prompts:**
```
Do you want to proceed with the migration? (yes/no):
```

Type `yes` to continue.

**Expected output:**
```
✓ Migration executed successfully
Migration completed in 3 seconds
✓ Verification completed
Migration successful!
```

#### Step 5: Review Migration Logs

```bash
# Check migration output
cat migration_output.log

# Check verification output
cat verification_output.log
```

Look for:
- `✓ Migration successful: All 16 fields added to both tables`
- No ERROR messages
- Transaction COMMIT confirmation

### Phase 3: Validation (5-10 minutes)

#### Step 6: Run Post-Migration Validation

```bash
# Run comprehensive validation suite
./06-post-migration-validation.sh
```

**What this validates:**
- Column existence (all 32 columns)
- Data integrity (no data loss)
- Column data types (TEXT and DATE)
- Nullable constraints (all nullable)
- Insert/update operations
- SELECT query performance

**Expected output:**
```
✓ All validation tests passed
Migration is successful and ready for production use!
```

#### Step 7: Manual Spot Checks

```bash
# Check a few records manually
psql "$DATABASE_URL" -c "
    SELECT 
        id,
        client_name,
        first_query_raise_by_insurance_team,
        first_query_raise_by_insurance_team_date
    FROM life_insurance_policies
    LIMIT 5;
"

# Verify record counts match baseline
psql "$DATABASE_URL" -c "
    SELECT 'life_insurance_policies', COUNT(*) FROM life_insurance_policies
    UNION ALL
    SELECT 'hospicase_claims', COUNT(*) FROM hospicase_claims;
"
```

#### Step 8: Application Testing (Optional)

If you have a staging environment:

```bash
# Deploy application code to staging first
# Test the following:
# - Login and authentication
# - View Life Insurance policies
# - View Hospicase claims
# - Add new record with query/response fields
# - Edit existing record
# - Export data to Excel
```

### Phase 4: Application Deployment

#### Step 9: Deploy Application Code

```bash
# Deploy updated application code that uses new fields
# Deployment method depends on your infrastructure:

# Example for EC2/Docker:
git pull origin main
docker-compose down
docker-compose up -d

# Example for ECS:
aws ecs update-service --cluster prod --service insurance-tracker --force-new-deployment

# Example for Lambda/Serverless:
serverless deploy --stage production
```

#### Step 10: Monitor Application

```bash
# Monitor application logs for errors
# Watch for database connection errors
# Check for any API failures

# Example CloudWatch Logs Insights query:
# fields @timestamp, @message
# | filter @message like /ERROR/
# | sort @timestamp desc
# | limit 100
```

---

## Verification & Testing

### Smoke Tests

Run these tests after deployment:

#### Test 1: Login and Navigate

1. Open application URL
2. Login with admin credentials
3. Navigate to Life Insurance page
4. Navigate to Hospicase page
5. Verify pages load without errors

#### Test 2: View Records

1. Open a Life Insurance policy
2. Verify form displays new query/response fields
3. Check that existing data is intact
4. Close modal

#### Test 3: Create New Record

1. Click "Add New Claim"
2. Fill required fields
3. Fill one query/response field pair
4. Save record
5. Verify record appears in list
6. Open record and verify data saved correctly

#### Test 4: Edit Existing Record

1. Open an existing record
2. Add data to query/response fields
3. Save changes
4. Refresh page
5. Verify changes persisted

#### Test 5: Export Data

1. Export Life Insurance data to Excel
2. Open Excel file
3. Verify new columns appear
4. Verify data is correctly formatted

### Performance Validation

```bash
# Check query performance
psql "$DATABASE_URL" -c "
    EXPLAIN ANALYZE 
    SELECT * FROM life_insurance_policies 
    WHERE first_query_raise_by_insurance_team IS NOT NULL
    LIMIT 100;
"

# Check table size
psql "$DATABASE_URL" -c "
    SELECT 
        pg_size_pretty(pg_total_relation_size('life_insurance_policies')) AS life_insurance_size,
        pg_size_pretty(pg_total_relation_size('hospicase_claims')) AS hospicase_size;
"
```

---

## Rollback Procedure

### When to Rollback

Rollback if you encounter:
- Critical application errors
- Data corruption
- Unacceptable performance degradation
- Failed validation tests

### Rollback Method 1: Use Rollback Script (Recommended)

```bash
# This removes the 16 new columns
psql "$DATABASE_URL" -f 03-rollback-migration.sql
```

**Time to execute:** < 1 minute

**Impact:** Removes new columns, keeps all other data intact

**When to use:** Application errors, need to quickly revert

### Rollback Method 2: Restore from Snapshot

```bash
# Option A: Restore to new instance (no downtime for reads)
aws rds restore-db-instance-from-db-snapshot \
  --db-instance-identifier insurance-tracker-prod-restored \
  --db-snapshot-identifier insurance-tracker-migration-YYYYMMDD_HHMMSS

# Wait for restoration (15-30 minutes)
aws rds wait db-instance-available \
  --db-instance-identifier insurance-tracker-prod-restored

# Option B: Restore in place (requires downtime)
# 1. Take new snapshot of current state
# 2. Delete current instance
# 3. Restore from backup snapshot
# 4. Update DNS/connection strings
```

**Time to execute:** 20-45 minutes

**Impact:** Complete database restore, loses all data since snapshot

**When to use:** Critical data corruption, cannot use rollback script

### After Rollback

1. Verify rollback completed successfully
2. Test application functionality
3. Notify stakeholders
4. Investigate root cause
5. Document lessons learned

---

## Troubleshooting

### Issue: Migration Script Fails

**Symptom:** Migration script exits with error

**Causes & Solutions:**

1. **Connection timeout**
   ```bash
   # Check network connectivity
   psql "$DATABASE_URL" -c "SELECT 1;"
   
   # Check security groups
   # Ensure your IP is whitelisted in RDS security group
   ```

2. **Permission denied**
   ```bash
   # Verify database user has ALTER TABLE privilege
   psql "$DATABASE_URL" -c "
       SELECT has_table_privilege('life_insurance_policies', 'UPDATE');
   "
   ```

3. **Column already exists**
   - This is safe to ignore
   - Script uses `IF NOT EXISTS` to handle re-runs
   - Verify with verification script

### Issue: Verification Fails

**Symptom:** Verification script reports failures

**Diagnostic steps:**

```bash
# Check column count
psql "$DATABASE_URL" -c "
    SELECT COUNT(*) FROM information_schema.columns
    WHERE table_name = 'life_insurance_policies'
    AND column_name LIKE '%query%';
"

# Check for NULL client names (data corruption)
psql "$DATABASE_URL" -c "
    SELECT COUNT(*) FROM life_insurance_policies WHERE client_name IS NULL;
"

# Check column types
psql "$DATABASE_URL" -c "
    SELECT column_name, data_type 
    FROM information_schema.columns
    WHERE table_name = 'life_insurance_policies'
    AND column_name LIKE '%query%'
    ORDER BY column_name;
"
```

### Issue: Application Errors After Migration

**Symptom:** Application shows errors or new fields don't appear

**Checks:**

1. **Application code deployed?**
   - Verify latest code is deployed
   - Check application version/commit

2. **Cache issues?**
   ```bash
   # Clear application cache
   # Restart application servers
   # Clear browser cache (Ctrl+Shift+R)
   ```

3. **API errors?**
   - Check application logs
   - Verify database queries in logs
   - Test API endpoints directly

### Issue: Performance Degradation

**Symptom:** Queries slower after migration

**Diagnostic:**

```bash
# Check table statistics
psql "$DATABASE_URL" -c "ANALYZE life_insurance_policies;"
psql "$DATABASE_URL" -c "ANALYZE hospicase_claims;"

# Check query plans
psql "$DATABASE_URL" -c "
    EXPLAIN ANALYZE SELECT * FROM life_insurance_policies LIMIT 100;
"
```

**Solution:**
- Adding nullable columns should not impact performance
- Run ANALYZE to update table statistics
- Check for long-running queries blocking reads

---

## Post-Deployment

### Immediate Tasks (Day 1)

- [ ] Monitor application logs for 4-6 hours
- [ ] Watch CloudWatch metrics for anomalies
- [ ] Check audit logs for unusual activity
- [ ] Verify user reports (if any)
- [ ] Document any issues encountered

### Short-term Tasks (Week 1)

- [ ] Monitor performance trends
- [ ] Review database growth
- [ ] Collect user feedback on new fields
- [ ] Train users on new query/response tracking
- [ ] Update user documentation

### Keep Until Stable (2-4 weeks)

- [ ] Maintain RDS snapshot
- [ ] Keep backup files
- [ ] Monitor error rates
- [ ] Track usage of new fields

### Cleanup (After 30 days)

```bash
# Once migration is confirmed stable, clean up old snapshots
aws rds delete-db-snapshot \
  --db-snapshot-identifier insurance-tracker-migration-YYYYMMDD_HHMMSS

# Archive or delete backup files
tar -czf migration-backup-archive.tar.gz backups/
rm -rf backups/
```

---

## Contact & Support

### Escalation Path

1. **Level 1**: Check this runbook and troubleshooting section
2. **Level 2**: Review migration logs and AWS CloudWatch
3. **Level 3**: Contact development team with:
   - Error messages
   - Migration logs
   - Verification output
   - Steps to reproduce issue

### Key Files for Support

When requesting help, provide:
- `migration_output.log`
- `verification_output.log`
- `backups/*/backup_summary.txt`
- Application error logs
- Screenshots of issues

---

## Appendix

### A. Manual Migration (Without Scripts)

If you prefer manual execution:

```bash
# 1. Create snapshot
aws rds create-db-snapshot \
  --db-instance-identifier your-rds-instance \
  --db-snapshot-identifier manual-backup-$(date +%Y%m%d)

# 2. Run migration
psql "$DATABASE_URL" -f 01-migration-add-query-response-fields.sql

# 3. Verify
psql "$DATABASE_URL" -f 02-verify-migration.sql

# 4. Test
psql "$DATABASE_URL" -c "SELECT * FROM life_insurance_policies LIMIT 1;"
```

### B. Database Connection Strings

**Standard Connection:**
```
postgresql://username:password@endpoint:5432/dbname
```

**SSL Connection (recommended for production):**
```
postgresql://username:password@endpoint:5432/dbname?sslmode=require
```

**Using AWS Secrets Manager:**
```bash
export DATABASE_URL=$(aws secretsmanager get-secret-value \
  --secret-id prod/insurance-tracker/db-url \
  --query SecretString \
  --output text | jq -r .url)
```

### C. CloudWatch Metrics to Monitor

- `DatabaseConnections` - Watch for connection pool exhaustion
- `CPUUtilization` - Should remain stable
- `FreeableMemory` - Should not drop significantly
- `ReadLatency` / `WriteLatency` - Should remain low
- `DiskQueueDepth` - Should stay near zero

### D. Estimated Timeline

| Phase | Duration | Downtime |
|-------|----------|----------|
| Pre-migration backup | 15-30 min | None |
| Migration execution | 2-5 min | None |
| Verification | 5-10 min | None |
| Application deployment | 10-15 min | Possible (depends on deployment strategy) |
| **Total** | **~30-60 min** | **0-15 min** |

---

## Document Version

- **Version:** 1.0
- **Date:** 2025-10-30
- **Author:** Insurance Tracker Development Team
- **Review Date:** 2025-11-30

---

**End of Runbook**
