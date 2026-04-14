-- Migration to add claimSentDate and queryRaisedDate fields to hospicase_claims table
-- This fixes the issue where these fields were not being saved during hospicash import

-- Add the missing date fields to hospicase_claims table
ALTER TABLE hospicase_claims 
ADD COLUMN IF NOT EXISTS claim_sent_date TIMESTAMP,
ADD COLUMN IF NOT EXISTS query_raised_date TIMESTAMP;

-- Add comments for documentation
COMMENT ON COLUMN hospicase_claims.claim_sent_date IS 'Date when the claim was sent to insurance company';
COMMENT ON COLUMN hospicase_claims.query_raised_date IS 'Date when the query was raised by insurance team';

-- Verify the columns were added
SELECT column_name, data_type, is_nullable 
FROM information_schema.columns 
WHERE table_name = 'hospicase_claims' 
AND column_name IN ('claim_sent_date', 'query_raised_date');
