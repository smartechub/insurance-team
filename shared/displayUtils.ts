import { 
  STATES, 
  BRANCHES, 
  LIFE_INSURANCE_INSURERS, 
  HOSPICASE_INSURERS,
  LIFE_INSURANCE_CLAIM_STATUSES,
  HOSPICASE_CLAIM_STATUSES,
  LIFE_INSURANCE_FINAL_REMARKS,
  HOSPICASE_FINAL_REMARKS,
  DECEASED_PERSON_OPTIONS,
  DPD_BUCKET_OPTIONS,
  ICL_STATUS_OPTIONS,
  RECO_NON_RECO
} from "../client/src/lib/constants";

// Reverse mapping functions to convert database keys back to human-readable labels for display

export const getStateLabel = (stateKey: string | null | undefined): string => {
  if (!stateKey) return '';
  const state = STATES.find(s => s.value === stateKey);
  return state ? state.label : stateKey;
};

export const getBranchLabel = (branchKey: string | null | undefined): string => {
  if (!branchKey) return '';
  const branch = BRANCHES.find(b => b.value === branchKey);
  return branch ? branch.label : branchKey;
};

export const getLifeInsurerLabel = (insurerKey: string | null | undefined): string => {
  if (!insurerKey) return '';
  const insurer = LIFE_INSURANCE_INSURERS.find(i => i.value === insurerKey);
  return insurer ? insurer.label : insurerKey;
};

export const getHospicaseInsurerLabel = (insurerKey: string | null | undefined): string => {
  if (!insurerKey) return '';
  const insurer = HOSPICASE_INSURERS.find(i => i.value === insurerKey);
  return insurer ? insurer.label : insurerKey;
};

export const getLifeClaimStatusLabel = (statusKey: string | null | undefined): string => {
  if (!statusKey) return '';
  const status = LIFE_INSURANCE_CLAIM_STATUSES.find(s => s.value === statusKey);
  return status ? status.label : statusKey;
};

export const getHospicaseClaimStatusLabel = (statusKey: string | null | undefined): string => {
  if (!statusKey) return '';
  const status = HOSPICASE_CLAIM_STATUSES.find(s => s.value === statusKey);
  return status ? status.label : statusKey;
};

export const getLifeFinalRemarksLabel = (remarksKey: string | null | undefined): string => {
  if (!remarksKey) return '';
  const remarks = LIFE_INSURANCE_FINAL_REMARKS.find(r => r.value === remarksKey);
  return remarks ? remarks.label : remarksKey;
};

export const getHospicaseFinalRemarksLabel = (remarksKey: string | null | undefined): string => {
  if (!remarksKey) return '';
  const remarks = HOSPICASE_FINAL_REMARKS.find(r => r.value === remarksKey);
  return remarks ? remarks.label : remarksKey;
};

export const getDeceasedPersonLabel = (personKey: string | null | undefined): string => {
  if (!personKey) return '';
  const person = DECEASED_PERSON_OPTIONS.find(p => p.value === personKey);
  return person ? person.label : personKey;
};

export const getDpdBucketLabel = (bucketKey: string | null | undefined): string => {
  if (!bucketKey) return '';
  const bucket = DPD_BUCKET_OPTIONS.find(b => b.value === bucketKey);
  return bucket ? bucket.label : bucketKey;
};

export const getIclStatusLabel = (statusKey: string | null | undefined): string => {
  if (!statusKey) return '';
  const status = ICL_STATUS_OPTIONS.find(s => s.value === statusKey);
  return status ? status.label : statusKey;
};

export const getRecoNonRecoLabel = (recoKey: string | null | undefined): string => {
  if (!recoKey) return '';
  const reco = RECO_NON_RECO.find(r => r.value === recoKey);
  return reco ? reco.label : recoKey;
};
