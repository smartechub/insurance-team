import { pgTable, text, serial, integer, boolean, timestamp, decimal, uuid, date, varchar, numeric } from "drizzle-orm/pg-core";
import { z } from "zod";
import { createInsertSchema } from "drizzle-zod";

// Custom date transformer that handles empty strings
const dateTransform = z.union([
  z.string().transform((val) => {
    if (val === "" || val === null || val === undefined) return null;
    const date = new Date(val);
    return isNaN(date.getTime()) ? null : date;
  }),
  z.date(),
  z.null(),
  z.undefined()
]).optional().nullable();

export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  email: text("email").notNull().unique(),
  password: text("password").notNull(),
  name: text("name").notNull(),
  role: text("role").notNull().default("viewer"), // admin, manager, data_entry, viewer, auditor
  isActive: boolean("is_active").notNull().default(true),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const lifeInsurancePolicies = pgTable("life_insurance_policies", {
  id: serial("id").primaryKey(),
  srNo: integer("sr_no"),
  docReceivedDate: date("doc_received_date"),
  insurerName: text("insurer_name"),
  recoNonReco: text("reco_non_reco"),
  state: text("state"),
  branch: text("branch"),
  clientId: text("client_id"),
  loanId: text("loan_id"),
  covidVishwasLoanId: text("covid_vishwas_loan_id"),
  centerId: text("center_id"),
  insuranceLoanId: text("insurance_loan_id"),
  clientName: text("client_name"),
  husbandName: text("husband_name"),
  centreName: text("centre_name"),
  deceasedPerson: text("deceased_person"),
  deceasedPersonName: text("deceased_person_name"),
  age: integer("age"),
  deathDate: date("death_date"),
  causeOfDeath: text("cause_of_death"),
  loanAmount: decimal("loan_amount", { precision: 15, scale: 2 }),
  loanName: text("loan_name"),
  fundSource: text("fund_source"),
  loanDisbursementDate: date("loan_disbursement_date"),
  loanPurpose: text("loan_purpose"),
  posAtTimeOfDeath: decimal("pos_at_time_of_death", { precision: 15, scale: 2 }),
  clientInsuredAmt: decimal("client_insured_amt", { precision: 15, scale: 2 }),
  claimAmount: decimal("claim_amount", { precision: 15, scale: 2 }),
  iclCreatedDate: date("icl_created_date"),
  days: integer("days"),
  bucket: text("bucket"),
  kyc: text("kyc"),
  bankPassbook: text("bank_passbook"),
  claimSentDate: date("claim_sent_date"),
  // Query/Response tracking fields (Value + Date pairs)
  firstQueryRaiseByInsuranceTeam: text("first_query_raise_by_insurance_team"),
  firstQueryRaiseByInsuranceTeamDate: date("first_query_raise_by_insurance_team_date"),
  firstQueryIntimationByLmf: text("first_query_intimation_by_lmf"),
  firstQueryIntimationByLmfDate: date("first_query_intimation_by_lmf_date"),
  firstResponseFromClient: text("first_response_from_client"),
  firstResponseFromClientDate: date("first_response_from_client_date"),
  firstDocSubmissionByLmf: text("first_doc_submission_by_lmf"),
  firstDocSubmissionByLmfDate: date("first_doc_submission_by_lmf_date"),
  secondQueryRaiseByInsuranceTeam: text("second_query_raise_by_insurance_team"),
  secondQueryRaiseByInsuranceTeamDate: date("second_query_raise_by_insurance_team_date"),
  secondQueryIntimationByLmf: text("second_query_intimation_by_lmf"),
  secondQueryIntimationByLmfDate: date("second_query_intimation_by_lmf_date"),
  secondResponseFromClient: text("second_response_from_client"),
  secondResponseFromClientDate: date("second_response_from_client_date"),
  secondDocSubmissionByLmf: text("second_doc_submission_by_lmf"),
  secondDocSubmissionByLmfDate: date("second_doc_submission_by_lmf_date"),
  coi: text("coi"),
  beneficiaryName: text("beneficiary_name"),
  bankName: text("bank_name"),
  bankAccountNo: text("bank_account_no"),
  ifscCode: text("ifsc_code"),
  chequeNeft: text("cheque_neft"),
  chequeSentDate: date("cheque_sent_date"),
  neftDate: date("neft_date"),
  iclStatus: text("icl_status"),
  insuranceLoanClosedDate: date("insurance_loan_closed_date"),
  claimStatus: text("claim_status").default("pending"),
  remark1: text("remark1"),
  remark2: text("remark2"),
  remark3: text("remark3"),
  clientNeftDate: date("client_neft_date"),
  revisedPaymentLightClient: text("revised_payment_light_client"),
  me: text("me"),
  amountMissMatchCovidVishwas: text("amount_miss_match_covid_vishwas"),
  finfluxBranch: text("finflux_branch"),
  loanStatus: text("loan_status"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const masterSheetEntries = pgTable("master_sheet_entries", {
  id: serial("id").primaryKey(),
  state: text("state"),
  branchName: text("branch_name"),
  clientId: text("client_id"),
  loanId: text("loan_id"),
  clientName: text("client_name"),
  spouseName: text("spouse_name"),
  centerId: text("center_id"),
  centreName: text("centre_name"),
  clientAge: integer("client_age"),
  dateOfBirth: date("date_of_birth"),
  loanAmount: decimal("loan_amount", { precision: 15, scale: 2 }),
  loanName: text("loan_name"),
  disbursedDate: date("disbursed_date"),
  fundName: text("fund_name"),
  loanPurpose: text("loan_purpose"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const hospicaseClaims = pgTable("hospicase_claims", {
  id: serial("id").primaryKey(),
  claimId: text("claim_id").notNull().unique(),
  insurerName: text("insurer_name"),
  recDate: timestamp("rec_date"),
  days: integer("days"),
  bucket: text("bucket"),
  state: text("state"),
  branch: text("branch"),
  clientId: text("client_id"),
  loanId: text("loan_id"),
  centarName: text("centar_name"),
  clientName: text("client_name"),
  nameOfInsuredPerson: text("name_of_insured_person"),
  clientSpouse: text("client_spouse"),
  spouseName: text("spouse_name"),
  dateOfAdmission: timestamp("date_of_admission"),
  dateOfDischarge: timestamp("date_of_discharge"),
  daysHospitalized: integer("days_hospitalized"),
  claimAmount: text("claim_amount"),
  policyStartDate: timestamp("policy_start_date"),
  policyNumber: text("policy_number"),
  claimStatus: text("claim_status").default("pending"),
  instructionReferenceNumber: text("instruction_reference_number"),
  customerReferenceNumber: text("customer_reference_number"),
  neftDate: timestamp("neft_date"),
  neftAmount: decimal("neft_amount", { precision: 15, scale: 2 }),
  requiredDocuments: text("required_documents"),
  finalRemarks: text("final_remarks"),
  remark1: text("remark1"),
  me: text("me"),
  documentUp: text("document_up"),
  docBunchAg2: text("doc_bunch_ag2"),
  hn: text("hn"),
  name: text("name"),
  loanStatus: text("loan_status"),
  finfluxBranch: text("finflux_branch"),
  remark: text("remark"),
  newLoanStatus: text("new_loan_status"),
  moJustifiedDays: integer("mo_justified_days"),
  // Query/Response tracking fields (Value + Date pairs)
  firstQueryRaiseByInsuranceTeam: text("first_query_raise_by_insurance_team"),
  firstQueryRaiseByInsuranceTeamDate: date("first_query_raise_by_insurance_team_date"),
  firstQueryIntimationByLmf: text("first_query_intimation_by_lmf"),
  firstQueryIntimationByLmfDate: date("first_query_intimation_by_lmf_date"),
  firstResponseFromClient: text("first_response_from_client"),
  firstResponseFromClientDate: date("first_response_from_client_date"),
  firstDocSubmissionByLmf: text("first_doc_submission_by_lmf"),
  firstDocSubmissionByLmfDate: date("first_doc_submission_by_lmf_date"),
  secondQueryRaiseByInsuranceTeam: text("second_query_raise_by_insurance_team"),
  secondQueryRaiseByInsuranceTeamDate: date("second_query_raise_by_insurance_team_date"),
  secondQueryIntimationByLmf: text("second_query_intimation_by_lmf"),
  secondQueryIntimationByLmfDate: date("second_query_intimation_by_lmf_date"),
  secondResponseFromClient: text("second_response_from_client"),
  secondResponseFromClientDate: date("second_response_from_client_date"),
  secondDocSubmissionByLmf: text("second_doc_submission_by_lmf"),
  secondDocSubmissionByLmfDate: date("second_doc_submission_by_lmf_date"),
  // Additional date fields for claim tracking
  claimSentDate: timestamp("claim_sent_date"),
  queryRaisedDate: timestamp("query_raised_date"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const auditLogs = pgTable("audit_logs", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").references(() => users.id),
  userEmail: text("user_email").notNull(),
  userRole: text("user_role").notNull(),
  action: text("action").notNull(), // login, view, edit, delete, import, export
  module: text("module").notNull(), // life_insurance, hospicase, audit
  recordId: text("record_id"),
  details: text("details"),
  ipAddress: text("ip_address"),
  timestamp: timestamp("timestamp").defaultNow(),
});

export const importLogs = pgTable("import_logs", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").references(() => users.id),
  userEmail: text("user_email").notNull(),
  module: text("module").notNull(),
  fileName: text("file_name").notNull(),
  recordCount: integer("record_count").notNull(),
  successCount: integer("success_count").notNull(),
  errorCount: integer("error_count").notNull(),
  timestamp: timestamp("timestamp").defaultNow(),
});

// Insert schemas
export const insertUserSchema = createInsertSchema(users).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertLifeInsuranceSchema = createInsertSchema(lifeInsurancePolicies).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
}).extend({
  docReceivedDate: z.coerce.date().optional().nullable(),
  deathDate: z.coerce.date().optional().nullable(),
  loanDisbursementDate: z.coerce.date().optional().nullable(),
  iclCreatedDate: z.coerce.date().optional().nullable(),
  claimSentDate: z.coerce.date().optional().nullable(),
  firstQueryRaiseByInsuranceTeam: z.string().optional().nullable(),
  firstQueryRaiseByInsuranceTeamDate: z.coerce.date().optional().nullable(),
  firstQueryIntimationByLmf: z.string().optional().nullable(),
  firstQueryIntimationByLmfDate: z.coerce.date().optional().nullable(),
  firstResponseFromClient: z.string().optional().nullable(),
  firstResponseFromClientDate: z.coerce.date().optional().nullable(),
  firstDocSubmissionByLmf: z.string().optional().nullable(),
  firstDocSubmissionByLmfDate: z.coerce.date().optional().nullable(),
  secondQueryRaiseByInsuranceTeam: z.string().optional().nullable(),
  secondQueryRaiseByInsuranceTeamDate: z.coerce.date().optional().nullable(),
  secondQueryIntimationByLmf: z.string().optional().nullable(),
  secondQueryIntimationByLmfDate: z.coerce.date().optional().nullable(),
  secondResponseFromClient: z.string().optional().nullable(),
  secondResponseFromClientDate: z.coerce.date().optional().nullable(),
  secondDocSubmissionByLmf: z.string().optional().nullable(),
  secondDocSubmissionByLmfDate: z.coerce.date().optional().nullable(),
  chequeSentDate: z.coerce.date().optional().nullable(),
  neftDate: z.coerce.date().optional().nullable(),
  insuranceLoanClosedDate: z.coerce.date().optional().nullable(),
  clientNeftDate: z.coerce.date().optional().nullable(),
  // Handle numeric fields that come from Excel
  age: z.coerce.number().optional().nullable(),
  loanAmount: z.coerce.number().optional().nullable(),
  posAtTimeOfDeath: z.coerce.number().optional().nullable(),
  clientInsuredAmt: z.coerce.number().optional().nullable(),
  claimAmount: z.coerce.number().optional().nullable(),
  days: z.coerce.number().optional().nullable(),
  // Handle text fields that might be numbers in Excel
  clientId: z.coerce.string().optional().nullable(),
  loanId: z.coerce.string().optional().nullable(),
  covidVishwasLoanId: z.coerce.string().optional().nullable(),
  centerId: z.coerce.string().optional().nullable(),
  insuranceLoanId: z.coerce.string().optional().nullable(),
  bankAccountNo: z.coerce.string().optional().nullable(),
  revisedPaymentLightClient: z.coerce.string().optional().nullable(),
  amountMissMatchCovidVishwas: z.coerce.string().optional().nullable(),
}).partial();

// Form validation schema with proper mandatory/non-mandatory field rules
export const lifeInsuranceFormSchema = createInsertSchema(lifeInsurancePolicies).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
}).extend({
  // Date fields - all optional with proper coercion
  docReceivedDate: z.coerce.date().optional().nullable(),
  deathDate: z.coerce.date().optional().nullable(),
  loanDisbursementDate: z.coerce.date().optional().nullable(),
  iclCreatedDate: z.coerce.date().optional().nullable(),
  claimSentDate: z.coerce.date().optional().nullable(),
  firstQueryRaiseByInsuranceTeam: z.string().optional().nullable(),
  firstQueryIntimationByLmf: z.string().optional().nullable(),
  firstResponseFromClient: z.string().optional().nullable(),
  firstDocSubmissionByLmf: z.string().optional().nullable(),
  secondQueryRaiseByInsuranceTeam: z.string().optional().nullable(),
  secondQueryIntimationByLmf: z.string().optional().nullable(),
  secondResponseFromClient: z.string().optional().nullable(),
  secondDocSubmissionByLmf: z.string().optional().nullable(),
  chequeSentDate: z.coerce.date().optional().nullable(),
  neftDate: z.coerce.date().optional().nullable(),
  insuranceLoanClosedDate: z.coerce.date().optional().nullable(), // Non-mandatory
  clientNeftDate: z.coerce.date().optional().nullable(), // Non-mandatory
  
  // Non-mandatory fields (optional)
  age: z.coerce.number().optional().nullable(), // Non-mandatory
  days: z.coerce.number().optional().nullable(), // Non-mandatory (DPD Days)
  bucket: z.string().optional().nullable(), // Non-mandatory
  beneficiaryName: z.string().optional().nullable(), // Non-mandatory
  bankName: z.string().optional().nullable(), // Non-mandatory
  bankAccountNo: z.coerce.string().optional().nullable(), // Non-mandatory
  ifscCode: z.string().optional().nullable(), // Non-mandatory
  chequeNeft: z.string().optional().nullable(), // Non-mandatory (NEFT Light)
  revisedPaymentLightClient: z.coerce.string().optional().nullable(), // Non-mandatory (NEFT Light)
  iclStatus: z.string().optional().nullable(), // Non-mandatory
  loanStatus: z.string().optional().nullable(), // Non-mandatory
  
  // Mandatory fields with proper validation
  insurerName: z.string().min(1, "Insurer Name is required"),
  recoNonReco: z.string().optional().nullable(),
  state: z.string().min(1, "State is required"),
  branch: z.string().min(1, "Branch is required"),
  clientId: z.coerce.string().min(1, "Client ID is required"),
  loanId: z.coerce.string().min(1, "Loan ID is required"),
  covidVishwasLoanId: z.coerce.string().optional().nullable(),
  centerId: z.coerce.string().min(1, "Center ID is required"),
  insuranceLoanId: z.coerce.string().optional().nullable(),
  clientName: z.string().min(1, "Client Name is required"),
  husbandName: z.string().optional().nullable(),
  centreName: z.string().min(1, "Centre Name is required"),
  deceasedPerson: z.string().min(1, "Deceased Person is required"),
  deceasedPersonName: z.string().min(1, "Deceased Person Name is required"),
  causeOfDeath: z.string().min(1, "Cause of Death is required"),
  loanAmount: z.coerce.number().min(0.01, "Loan Amount is required"),
  loanName: z.string().min(1, "Loan Name is required"),
  fundSource: z.string().optional().nullable(),
  loanPurpose: z.string().optional().nullable(),
  posAtTimeOfDeath: z.coerce.number().min(0, "POS at Time of Death is required"),
  clientInsuredAmt: z.coerce.number().min(0, "Client Insured Amount is required"),
  claimAmount: z.coerce.number().min(0, "Claim Amount is required"),
  kyc: z.string().optional().nullable(),
  bankPassbook: z.string().optional().nullable(),
  coi: z.string().optional().nullable(),
  claimStatus: z.string().default("pending"),
  remark1: z.string().optional().nullable(),
  remark2: z.string().optional().nullable(),
  remark3: z.string().optional().nullable(),
  me: z.string().optional().nullable(),
  amountMissMatchCovidVishwas: z.coerce.string().optional().nullable(),
  finfluxBranch: z.string().optional().nullable(),
});

export const insertHospicaseSchema = createInsertSchema(hospicaseClaims).omit({
  id: true,
  claimId: true,
  createdAt: true,
  updatedAt: true,
}).extend({
  // Date fields - all optional with proper coercion
  recDate: z.coerce.date().optional().nullable(),
  dateOfAdmission: z.coerce.date().optional().nullable(),
  dateOfDischarge: z.coerce.date().optional().nullable(),
  policyStartDate: z.coerce.date().optional().nullable(),
  neftDate: z.coerce.date().optional().nullable(),
  claimSentDate: z.coerce.date().optional().nullable(),
  queryRaisedDate: z.coerce.date().optional().nullable(),
  
  // Query/Response date fields - all optional
  firstQueryRaiseByInsuranceTeamDate: z.coerce.date().optional().nullable(),
  firstQueryIntimationByLmfDate: z.coerce.date().optional().nullable(),
  firstResponseFromClientDate: z.coerce.date().optional().nullable(),
  firstDocSubmissionByLmfDate: z.coerce.date().optional().nullable(),
  secondQueryRaiseByInsuranceTeamDate: z.coerce.date().optional().nullable(),
  secondQueryIntimationByLmfDate: z.coerce.date().optional().nullable(),
  secondResponseFromClientDate: z.coerce.date().optional().nullable(),
  secondDocSubmissionByLmfDate: z.coerce.date().optional().nullable(),
  
  // Query/Response text fields - all optional (similar to life insurance)
  firstQueryRaiseByInsuranceTeam: z.string().optional().nullable(),
  firstQueryIntimationByLmf: z.string().optional().nullable(),
  firstResponseFromClient: z.string().optional().nullable(),
  firstDocSubmissionByLmf: z.string().optional().nullable(),
  secondQueryRaiseByInsuranceTeam: z.string().optional().nullable(),
  secondQueryIntimationByLmf: z.string().optional().nullable(),
  secondResponseFromClient: z.string().optional().nullable(),
  secondDocSubmissionByLmf: z.string().optional().nullable(),
  
  // Numeric fields with proper coercion
  days: z.coerce.number().optional().nullable(),
  daysHospitalized: z.coerce.number().optional().nullable(),
  neftAmount: z.coerce.number().optional().nullable(),
  moJustifiedDays: z.coerce.number().optional().nullable(),
  
  // String fields - all optional
  insurerName: z.string().optional().nullable(),
  state: z.string().optional().nullable(),
  branch: z.string().optional().nullable(),
  bucket: z.string().optional().nullable(),
  clientId: z.coerce.string().optional().nullable(),
  loanId: z.coerce.string().optional().nullable(),
  centarName: z.string().optional().nullable(),
  clientName: z.string().optional().nullable(),
  nameOfInsuredPerson: z.string().optional().nullable(),
  clientSpouse: z.string().optional().nullable(),
  spouseName: z.string().optional().nullable(),
  claimAmount: z.coerce.string().optional().nullable(),
  policyNumber: z.string().optional().nullable(),
  claimStatus: z.string().optional().nullable(),
  instructionReferenceNumber: z.string().optional().nullable(),
  customerReferenceNumber: z.string().optional().nullable(),
  requiredDocuments: z.string().optional().nullable(),
  finalRemarks: z.string().optional().nullable(),
  remark1: z.string().optional().nullable(),
  me: z.string().optional().nullable(),
  documentUp: z.string().optional().nullable(),
  docBunchAg2: z.string().optional().nullable(),
  hn: z.string().optional().nullable(),
  name: z.string().optional().nullable(),
  loanStatus: z.string().optional().nullable(),
  finfluxBranch: z.string().optional().nullable(),
  remark: z.string().optional().nullable(),
  newLoanStatus: z.string().optional().nullable(),
}).partial();

// Hospicase form validation schema with proper mandatory/non-mandatory field rules
export const hospicaseFormSchema = createInsertSchema(hospicaseClaims).omit({
  id: true,
  claimId: true,
  createdAt: true,
  updatedAt: true,
}).extend({
  // Date fields - all optional with proper coercion
  recDate: z.coerce.date().optional().nullable(),
  dateOfAdmission: z.coerce.date().optional().nullable(),
  dateOfDischarge: z.coerce.date().optional().nullable(),
  policyStartDate: z.coerce.date().optional().nullable(),
  neftDate: z.coerce.date().optional().nullable(),
  claimSentDate: z.coerce.date().optional().nullable(),
  queryRaisedDate: z.coerce.date().optional().nullable(),
  
  // Query/Response date fields - all optional
  firstQueryRaiseByInsuranceTeamDate: z.coerce.date().optional().nullable(),
  firstQueryIntimationByLmfDate: z.coerce.date().optional().nullable(),
  firstResponseFromClientDate: z.coerce.date().optional().nullable(),
  firstDocSubmissionByLmfDate: z.coerce.date().optional().nullable(),
  secondQueryRaiseByInsuranceTeamDate: z.coerce.date().optional().nullable(),
  secondQueryIntimationByLmfDate: z.coerce.date().optional().nullable(),
  secondResponseFromClientDate: z.coerce.date().optional().nullable(),
  secondDocSubmissionByLmfDate: z.coerce.date().optional().nullable(),
  
  // Query/Response text fields - all optional (similar to life insurance)
  firstQueryRaiseByInsuranceTeam: z.string().optional().nullable(),
  firstQueryIntimationByLmf: z.string().optional().nullable(),
  firstResponseFromClient: z.string().optional().nullable(),
  firstDocSubmissionByLmf: z.string().optional().nullable(),
  secondQueryRaiseByInsuranceTeam: z.string().optional().nullable(),
  secondQueryIntimationByLmf: z.string().optional().nullable(),
  secondResponseFromClient: z.string().optional().nullable(),
  secondDocSubmissionByLmf: z.string().optional().nullable(),
  
  // Numeric fields with proper coercion
  days: z.coerce.number().optional().nullable(),
  daysHospitalized: z.coerce.number().optional().nullable(),
  neftAmount: z.coerce.number().optional().nullable(),
  moJustifiedDays: z.coerce.number().optional().nullable(),
  
  // String fields - all optional
  insurerName: z.string().optional().nullable(),
  state: z.string().optional().nullable(),
  branch: z.string().optional().nullable(),
  bucket: z.string().optional().nullable(),
  clientId: z.coerce.string().optional().nullable(),
  loanId: z.coerce.string().optional().nullable(),
  centarName: z.string().optional().nullable(),
  clientName: z.string().optional().nullable(),
  nameOfInsuredPerson: z.string().optional().nullable(),
  clientSpouse: z.string().optional().nullable(),
  spouseName: z.string().optional().nullable(),
  claimAmount: z.coerce.string().optional().nullable(),
  policyNumber: z.string().optional().nullable(),
  claimStatus: z.string().optional().nullable(),
  instructionReferenceNumber: z.string().optional().nullable(),
  customerReferenceNumber: z.string().optional().nullable(),
  requiredDocuments: z.string().optional().nullable(),
  finalRemarks: z.string().optional().nullable(),
  remark1: z.string().optional().nullable(),
  me: z.string().optional().nullable(),
  documentUp: z.string().optional().nullable(),
  docBunchAg2: z.string().optional().nullable(),
  hn: z.string().optional().nullable(),
  name: z.string().optional().nullable(),
  loanStatus: z.string().optional().nullable(),
  finfluxBranch: z.string().optional().nullable(),
  remark: z.string().optional().nullable(),
  newLoanStatus: z.string().optional().nullable(),
});

export const insertAuditLogSchema = createInsertSchema(auditLogs).omit({
  id: true,
  timestamp: true,
});

export const insertMasterSheetSchema = createInsertSchema(masterSheetEntries).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
}).extend({
  dateOfBirth: z.coerce.date().optional().nullable(),
  disbursedDate: z.coerce.date().optional().nullable(),
  // Handle numeric fields that come from Excel
  clientAge: z.coerce.number().optional().nullable(),
  loanAmount: z.coerce.number().optional().nullable(),
  // Handle text fields that might be numbers in Excel
  clientId: z.coerce.string().optional().nullable(),
  loanId: z.coerce.string().optional().nullable(),
  centerId: z.coerce.string().optional().nullable(),
}).partial();

export const insertImportLogSchema = createInsertSchema(importLogs).omit({
  id: true,
  timestamp: true,
});

// Update schemas
export const updateLifeInsuranceSchema = createInsertSchema(lifeInsurancePolicies).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
}).extend({
  // Use custom date transformer that handles empty strings
  docReceivedDate: dateTransform,
  deathDate: dateTransform,
  loanDisbursementDate: dateTransform,
  iclCreatedDate: dateTransform,
  claimSentDate: dateTransform,
  firstQueryRaiseByInsuranceTeam: z.string().optional().nullable(),
  firstQueryIntimationByLmf: z.string().optional().nullable(),
  firstResponseFromClient: z.string().optional().nullable(),
  firstDocSubmissionByLmf: z.string().optional().nullable(),
  secondQueryRaiseByInsuranceTeam: z.string().optional().nullable(),
  secondQueryIntimationByLmf: z.string().optional().nullable(),
  secondResponseFromClient: z.string().optional().nullable(),
  secondDocSubmissionByLmf: z.string().optional().nullable(),
  chequeSentDate: dateTransform,
  neftDate: dateTransform,
  insuranceLoanClosedDate: dateTransform,
  clientNeftDate: dateTransform,
  // Handle numeric fields that come from Excel
  age: z.coerce.number().optional().nullable(),
  loanAmount: z.coerce.number().optional().nullable(),
  posAtTimeOfDeath: z.coerce.number().optional().nullable(),
  clientInsuredAmt: z.coerce.number().optional().nullable(),
  claimAmount: z.coerce.number().optional().nullable(),
  days: z.coerce.number().optional().nullable(),
  // Handle text fields that might be numbers in Excel
  clientId: z.coerce.string().optional().nullable(),
  loanId: z.coerce.string().optional().nullable(),
  covidVishwasLoanId: z.coerce.string().optional().nullable(),
  centerId: z.coerce.string().optional().nullable(),
  insuranceLoanId: z.coerce.string().optional().nullable(),
  bankAccountNo: z.coerce.string().optional().nullable(),
  revisedPaymentLightClient: z.coerce.string().optional().nullable(),
  amountMissMatchCovidVishwas: z.coerce.string().optional().nullable(),
}).partial();

export const updateHospicaseSchema = createInsertSchema(hospicaseClaims).omit({
  id: true,
  claimId: true,
  createdAt: true,
  updatedAt: true,
}).extend({
  // Use custom date transformer that handles empty strings
  recDate: dateTransform,
  dateOfAdmission: dateTransform,
  dateOfDischarge: dateTransform,
  policyStartDate: dateTransform,
  neftDate: dateTransform,
  claimSentDate: dateTransform,
  queryRaisedDate: dateTransform,
  // Handle numeric fields properly - claimAmount is stored as text in DB but neftAmount as decimal
  claimAmount: z.union([z.string(), z.number()]).transform(val => String(val)).optional().nullable(),
  neftAmount: z.coerce.number().optional().nullable(),
}).partial();

// Login schema
export const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

// Types
export type User = typeof users.$inferSelect;
export type InsertUser = z.infer<typeof insertUserSchema>;
export type LifeInsurancePolicy = typeof lifeInsurancePolicies.$inferSelect;
export type InsertLifeInsurance = z.infer<typeof insertLifeInsuranceSchema>;
export type UpdateLifeInsurance = z.infer<typeof updateLifeInsuranceSchema>;
export type HospicaseClaim = typeof hospicaseClaims.$inferSelect;
export type InsertHospicase = z.infer<typeof insertHospicaseSchema>;
export type UpdateHospicase = z.infer<typeof updateHospicaseSchema>;
export type MasterSheetEntry = typeof masterSheetEntries.$inferSelect;
export type InsertMasterSheet = z.infer<typeof insertMasterSheetSchema>;
export type AuditLog = typeof auditLogs.$inferSelect;
export type InsertAuditLog = z.infer<typeof insertAuditLogSchema>;
export type ImportLog = typeof importLogs.$inferSelect;
export type InsertImportLog = z.infer<typeof insertImportLogSchema>;
export type LoginRequest = z.infer<typeof loginSchema>;
