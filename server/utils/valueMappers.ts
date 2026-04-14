// Helper functions to map display values to keys for dropdown fields
// This ensures uploaded data uses keys that match the frontend dropdown options

import { 
  STATES, 
  BRANCHES, 
  HOSPICASE_INSURERS, 
  LIFE_INSURANCE_INSURERS,
  HOSPICASE_CLAIM_STATUSES,
  LIFE_INSURANCE_CLAIM_STATUSES,
  DPD_BUCKET_OPTIONS,
  DECEASED_PERSON_OPTIONS,
  INSURED_PERSON_OPTIONS,
  HOSPICASE_FINAL_REMARKS,
  LIFE_INSURANCE_FINAL_REMARKS,
  ICL_STATUS_OPTIONS,
  RECO_NON_RECO
} from "../../client/src/lib/constants";

/**
 * Maps a display value to its corresponding key from a dropdown options array
 * @param displayValue - The display value from uploaded file
 * @param options - Array of {value, label} objects
 * @returns The key if found, otherwise the original value
 */
function mapDisplayValueToKey(displayValue: string | null | undefined, options: Array<{value: string, label: string}>): string | null {
  if (!displayValue) return null;
  
  const trimmedValue = String(displayValue).trim();
  if (!trimmedValue) return null;
  
  // First try exact label match (case-insensitive)
  const exactMatch = options.find(option => 
    option.label.toLowerCase() === trimmedValue.toLowerCase()
  );
  if (exactMatch) return exactMatch.value;
  
  // Then try partial label match (case-insensitive)
  const partialMatch = options.find(option => 
    option.label.toLowerCase().includes(trimmedValue.toLowerCase()) ||
    trimmedValue.toLowerCase().includes(option.label.toLowerCase())
  );
  if (partialMatch) return partialMatch.value;
  
  // If no match found, return the original value (might already be a key)
  return trimmedValue.toLowerCase().replaceAll(/\s+/g, '_');
}

/**
 * Maps state display value to key
 */
export function mapStateValue(displayValue: string | null | undefined): string | null {
  return mapDisplayValueToKey(displayValue, STATES);
}

/**
 * Maps branch display value to key
 */
export function mapBranchValue(displayValue: string | null | undefined): string | null {
  return mapDisplayValueToKey(displayValue, BRANCHES);
}

/**
 * Maps hospicase insurer display value to key
 */
export function mapHospicaseInsurerValue(displayValue: string | null | undefined): string | null {
  return mapDisplayValueToKey(displayValue, HOSPICASE_INSURERS);
}

/**
 * Maps life insurance insurer display value to key
 */
export function mapLifeInsurerValue(displayValue: string | null | undefined): string | null {
  return mapDisplayValueToKey(displayValue, LIFE_INSURANCE_INSURERS);
}

/**
 * Maps hospicase claim status display value to key
 */
export function mapHospicaseClaimStatusValue(displayValue: string | null | undefined): string | null {
  return mapDisplayValueToKey(displayValue, HOSPICASE_CLAIM_STATUSES);
}

/**
 * Maps life insurance claim status display value to key
 */
export function mapLifeClaimStatusValue(displayValue: string | null | undefined): string | null {
  return mapDisplayValueToKey(displayValue, LIFE_INSURANCE_CLAIM_STATUSES);
}

/**
 * Maps DPD bucket display value to key
 */
export function mapDpdBucketValue(displayValue: string | null | undefined): string | null {
  return mapDisplayValueToKey(displayValue, DPD_BUCKET_OPTIONS);
}

/**
 * Maps deceased person display value to key
 */
export function mapDeceasedPersonValue(displayValue: string | null | undefined): string | null {
  return mapDisplayValueToKey(displayValue, DECEASED_PERSON_OPTIONS);
}

// Reverse mapping functions to convert database keys back to human-readable labels for display
export function getStateLabel(stateKey: string | null | undefined): string {
  if (!stateKey) return '';
  const state = STATES.find(s => s.value === stateKey);
  return state ? state.label : stateKey;
}

export function getBranchLabel(branchKey: string | null | undefined): string {
  if (!branchKey) return '';
  const branch = BRANCHES.find(b => b.value === branchKey);
  return branch ? branch.label : branchKey;
}

export function getLifeInsurerLabel(insurerKey: string | null | undefined): string {
  if (!insurerKey) return '';
  const insurer = LIFE_INSURANCE_INSURERS.find(i => i.value === insurerKey);
  return insurer ? insurer.label : insurerKey;
}

export function getHospicaseInsurerLabel(insurerKey: string | null | undefined): string {
  if (!insurerKey) return '';
  const insurer = HOSPICASE_INSURERS.find(i => i.value === insurerKey);
  return insurer ? insurer.label : insurerKey;
}

export function getLifeClaimStatusLabel(statusKey: string | null | undefined): string {
  if (!statusKey) return '';
  const status = LIFE_INSURANCE_CLAIM_STATUSES.find(s => s.value === statusKey);
  return status ? status.label : statusKey;
}

export function getHospicaseClaimStatusLabel(statusKey: string | null | undefined): string {
  if (!statusKey) return '';
  const status = HOSPICASE_CLAIM_STATUSES.find(s => s.value === statusKey);
  return status ? status.label : statusKey;
}

export function getLifeFinalRemarksLabel(remarksKey: string | null | undefined): string {
  if (!remarksKey) return '';
  const remarks = LIFE_INSURANCE_FINAL_REMARKS.find(r => r.value === remarksKey);
  return remarks ? remarks.label : remarksKey;
}

export function getHospicaseFinalRemarksLabel(remarksKey: string | null | undefined): string {
  if (!remarksKey) return '';
  const remarks = HOSPICASE_FINAL_REMARKS.find(r => r.value === remarksKey);
  return remarks ? remarks.label : remarksKey;
}

export function getDeceasedPersonLabel(personKey: string | null | undefined): string {
  if (!personKey) return '';
  const person = DECEASED_PERSON_OPTIONS.find(p => p.value === personKey);
  return person ? person.label : personKey;
}

export function getDpdBucketLabel(bucketKey: string | null | undefined): string {
  if (!bucketKey) return '';
  const bucket = DPD_BUCKET_OPTIONS.find(b => b.value === bucketKey);
  return bucket ? bucket.label : bucketKey;
}

export function getIclStatusLabel(statusKey: string | null | undefined): string {
  if (!statusKey) return '';
  const status = ICL_STATUS_OPTIONS.find(s => s.value === statusKey);
  return status ? status.label : statusKey;
}

export function getRecoNonRecoLabel(recoKey: string | null | undefined): string {
  if (!recoKey) return '';
  const reco = RECO_NON_RECO.find(r => r.value === recoKey);
  return reco ? reco.label : recoKey;
}

export function getInsuredPersonLabel(insuredPersonKey: string | null | undefined): string {
  if (!insuredPersonKey) return '';
  const insuredPerson = INSURED_PERSON_OPTIONS.find(i => i.value === insuredPersonKey);
  return insuredPerson ? insuredPerson.label : insuredPersonKey;
}

/**
 * Maps insured person display value to key
 */
export function mapInsuredPersonValue(displayValue: string | null | undefined): string | null {
  return mapDisplayValueToKey(displayValue, INSURED_PERSON_OPTIONS);
}

/**
 * Maps hospicase final remarks display value to key
 */
export function mapHospicaseFinalRemarksValue(displayValue: string | null | undefined): string | null {
  return mapDisplayValueToKey(displayValue, HOSPICASE_FINAL_REMARKS);
}

/**
 * Maps life insurance final remarks display value to key
 */
export function mapLifeFinalRemarksValue(displayValue: string | null | undefined): string | null {
  return mapDisplayValueToKey(displayValue, LIFE_INSURANCE_FINAL_REMARKS);
}

/**
 * Maps ICL status display value to key
 */
export function mapIclStatusValue(displayValue: string | null | undefined): string | null {
  return mapDisplayValueToKey(displayValue, ICL_STATUS_OPTIONS);
}
