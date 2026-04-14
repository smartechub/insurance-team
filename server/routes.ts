import type { Express } from "express";
import { createServer, type Server } from "http";
import bcrypt from "bcrypt";
import multer from "multer";
import * as XLSX from "xlsx";
import path from "path";
import fs from "fs";
import { storage } from "./storage";
import { authenticate, authorize, authorizePermission, authorizeAnyPermission, generateToken, AuthRequest } from "./middleware/auth";
import { PERMISSIONS } from "@shared/permissions";
import { sendPolicyUpdateEmail, sendClaimUpdateEmail } from "./services/email";
import { logAuditEvent, getClientIP } from "./services/audit";
import { 
  loginSchema, 
  insertUserSchema,
  insertLifeInsuranceSchema,
  updateLifeInsuranceSchema,
  insertHospicaseSchema,
  updateHospicaseSchema,
  insertMasterSheetSchema
} from "@shared/schema";
import { z } from "zod";
import { 
  mapStateValue, 
  mapBranchValue, 
  mapHospicaseInsurerValue, 
  mapLifeInsurerValue,
  mapDpdBucketValue,
  mapDeceasedPersonValue,
  mapInsuredPersonValue,
  mapLifeClaimStatusValue,
  mapHospicaseClaimStatusValue,
  mapIclStatusValue,
  mapLifeFinalRemarksValue,
  mapHospicaseFinalRemarksValue
} from "./utils/valueMappers";
import { 
  getStateLabel, 
  getBranchLabel, 
  getLifeInsurerLabel, 
  getHospicaseInsurerLabel,
  getLifeClaimStatusLabel, 
  getHospicaseClaimStatusLabel,
  getLifeFinalRemarksLabel, 
  getHospicaseFinalRemarksLabel,
  getDeceasedPersonLabel, 
  getDpdBucketLabel, 
  getIclStatusLabel, 
  getRecoNonRecoLabel,
  getInsuredPersonLabel
} from "./utils/valueMappers";

const upload = multer({ 
  storage: multer.memoryStorage(),
  limits: { fileSize: 100 * 1024 * 1024 }, // 100MB limit - increased for larger import files
});

// Common Excel date parsing function used by both life insurance and hospicash imports
// All dates are treated in IST (Indian Standard Time) context
const parseExcelDate = (value: any) => {
  if (!value) return null;
  
  // If it's already a Date object, return it
  if (value instanceof Date) return value;
  
  // If it's a number (Excel serial date), convert it
  if (typeof value === 'number') {
    // Excel serial date conversion for IST context
    // Excel epoch: January 1, 1900 (but Excel incorrectly treats 1900 as leap year)
    // We use December 30, 1899 as epoch and create date at noon to avoid timezone issues
    const excelEpoch = new Date(1899, 11, 30, 12, 0, 0, 0); // December 30, 1899 at noon IST
    const daysSinceEpoch = value;
    const resultDate = new Date(excelEpoch.getTime() + daysSinceEpoch * 24 * 60 * 60 * 1000);
    // Ensure the result is also at noon to maintain consistency
    return new Date(resultDate.getFullYear(), resultDate.getMonth(), resultDate.getDate(), 12, 0, 0, 0);
  }
  
  // If it's a string, try to parse it in IST context
  if (typeof value === 'string') {
    // Try different date formats
    const formats = [
      /^\d{2}-\d{2}-\d{2}$/, // DD-MM-YY
      /^\d{2}-\d{2}-\d{4}$/, // DD-MM-YYYY
      /^\d{4}-\d{2}-\d{2}$/, // YYYY-MM-DD
    ];
    
    for (const format of formats) {
      if (format.test(value)) {
        if (value.includes('-')) {
          const parts = value.split('-');
          if (parts[0].length === 2 && parts[2].length === 2) {
            // DD-MM-YY format, convert YY to 20YY - create at noon to avoid timezone issues
            const year = parseInt(parts[2]) + 2000;
            return new Date(year, parseInt(parts[1]) - 1, parseInt(parts[0]), 12, 0, 0, 0);
          } else if (parts[0].length === 2 && parts[2].length === 4) {
            // DD-MM-YYYY format - create at noon to avoid timezone issues
            return new Date(parseInt(parts[2]), parseInt(parts[1]) - 1, parseInt(parts[0]), 12, 0, 0, 0);
          } else if (parts[0].length === 4) {
            // YYYY-MM-DD format - create at noon to avoid timezone issues
            return new Date(parseInt(parts[0]), parseInt(parts[1]) - 1, parseInt(parts[2]), 12, 0, 0, 0);
          }
        }
      }
    }
    
    // Fallback to standard Date parsing
    const parsed = new Date(value);
    return isNaN(parsed.getTime()) ? null : parsed;
  }
  
  return null;
};

// Helper function to check for duplicate loan ID within the same module only
const checkDuplicateLoanId = async (loanId: string | number, excludeId?: number, module?: string): Promise<{ isDuplicate: boolean, foundIn: string[] }> => {
  const foundIn: string[] = [];
  
  // Convert loanId to string and check if it's empty
  const loanIdStr = String(loanId || '').trim();
  if (!loanIdStr) {
    return { isDuplicate: false, foundIn };
  }

  // Only check within the same module - each module can have unique loan IDs within itself
  // but the same loan ID can exist across different modules for different insurance types
  
  if (module === 'master') {
    const masterEntry = await storage.getMasterSheetByLoanId(loanIdStr);
    if (masterEntry && (!excludeId || masterEntry.id !== excludeId)) {
      foundIn.push('Master Sheet');
    }
  }

  if (module === 'life-insurance') {
    const lifeInsurancePolicies = await storage.getLifeInsurancePolicies({ search: loanIdStr });
    const lifeInsuranceMatch = lifeInsurancePolicies.find(policy => 
      policy.loanId === loanIdStr && (!excludeId || policy.id !== excludeId)
    );
    if (lifeInsuranceMatch) {
      foundIn.push('Life Insurance');
    }
  }

  if (module === 'hospicase') {
    const hospicaseClaims = await storage.getHospicaseClaims({ search: loanIdStr });
    const hospicaseMatch = hospicaseClaims.find(claim => 
      claim.loanId === loanIdStr && (!excludeId || claim.id !== excludeId)
    );
    if (hospicaseMatch) {
      foundIn.push('Hospicase');
    }
  }

  return { isDuplicate: foundIn.length > 0, foundIn };
};

export async function registerRoutes(app: Express): Promise<Server> {
  // Authentication routes
  app.post("/api/auth/login", async (req, res) => {
    try {
      const { email, password } = loginSchema.parse(req.body);
      
      const user = await storage.getUserByEmail(email);
      if (!user || !user.isActive) {
        return res.status(401).json({ message: "Invalid credentials" });
      }

      const isPasswordValid = await bcrypt.compare(password, user.password);
      if (!isPasswordValid) {
        return res.status(401).json({ message: "Invalid credentials" });
      }

      const token = generateToken(user.id);
      
      await logAuditEvent(user, "login", "auth", undefined, "User logged in", getClientIP(req));

      res.json({ 
        token, 
        user: { 
          id: user.id, 
          email: user.email, 
          name: user.name, 
          role: user.role 
        } 
      });
    } catch (error) {
      res.status(400).json({ message: "Invalid request" });
    }
  });

  app.post("/api/auth/register", async (req, res) => {
    try {
      const userData = insertUserSchema.parse(req.body);
      
      const existingUser = await storage.getUserByEmail(userData.email);
      if (existingUser) {
        return res.status(409).json({ message: "User already exists" });
      }

      const hashedPassword = await bcrypt.hash(userData.password, 10);
      const user = await storage.createUser({
        ...userData,
        password: hashedPassword,
      });

      const token = generateToken(user.id);
      
      res.status(201).json({ 
        token, 
        user: { 
          id: user.id, 
          email: user.email, 
          name: user.name, 
          role: user.role 
        } 
      });
    } catch (error) {
      res.status(400).json({ message: "Invalid request" });
    }
  });

  app.get("/api/auth/me", authenticate, async (req: AuthRequest, res) => {
    res.json({ 
      user: { 
        id: req.user!.id, 
        email: req.user!.email, 
        name: req.user!.name, 
        role: req.user!.role 
      } 
    });
  });

  // Dashboard routes
  app.get("/api/dashboard/stats", authenticate, async (req: AuthRequest, res) => {
    try {
      const lifeInsuranceStats = await storage.getLifeInsuranceStats();
      const hospicaseStats = await storage.getHospicaseStats();
      
      await logAuditEvent(req.user!, "view", "dashboard", undefined, "Viewed dashboard stats", getClientIP(req));

      res.json({
        lifeInsurance: lifeInsuranceStats,
        hospicase: hospicaseStats,
      });
    } catch (error) {
      res.status(500).json({ message: "Internal server error" });
    }
  });

  // Life Insurance routes
  app.get("/api/life-insurance", authenticate, authorizePermission(PERMISSIONS.LIFE_INSURANCE_VIEW), async (req: AuthRequest, res) => {
    try {
      const page = parseInt(req.query.page as string) || 1;
      const limit = parseInt(req.query.limit as string) || 50;
      const offset = (page - 1) * limit;

      const filters = {
        claimStatus: req.query.claimStatus as string,
        state: req.query.state as string,
        branch: req.query.branch as string,
        search: req.query.search as string,
      };

      const result = await storage.getLifeInsurancePoliciesWithPagination(filters, limit, offset);
      
      await logAuditEvent(req.user!, "view", "life_insurance", undefined, "Viewed life insurance policies", getClientIP(req));

      res.json({
        data: result.policies,
        pagination: {
          page,
          limit,
          total: result.total,
          totalPages: Math.ceil(result.total / limit),
          hasNext: page * limit < result.total,
          hasPrev: page > 1
        }
      });
    } catch (error) {
      res.status(500).json({ message: "Internal server error" });
    }
  });

  // Life Insurance template download endpoint - MUST come before /:id route
  app.get("/api/life-insurance/template", authenticate, async (req: AuthRequest, res) => {
    try {
      // Create template data with selected fields (removed 11 columns as requested)
      const templateHeaders = [
        "Doc Received Date", "Insurer Name", "State", "Branch", 
        "Client ID", "Loan ID", "Center ID", "Insurance Loan ID",
        "Client Name", "Spouse Name", "Centre Name", "Deceased Person", "Deceased Person Name",
        "Age", "Date of Death", "Loan Amount", "Loan Name", "Fund Source",
        "Loan Disbursement Date", "Loan Purpose", "POS at Time of Death Light", "Client Insured Amount",
        "Claim Amount", "ICL Created Date", "DPD Days Life", "DPD Bucket Life",
        "Date of Claim Sent", "1st Query Raise by Insurance Team", "1st Query Raise by Insurance Team Date",
        "1st Query Intimation by LMF", "1st Query Intimation by LMF Date", "1st Response from Client",
        "1st Response from Client Date", "1st Document Submission by LMF", "1st Document Submission by LMF Date",
        "2nd Query Raise by Insurance Team", "2nd Query Raise by Insurance Team Date", "2nd Query Intimation by LMF",
        "2nd Query Intimation by LMF Date", "2nd Response from Client", "2nd Response from Client Date",
        "2nd Document Submission by LMF", "2nd Document Submission by LMF Date", "COI", "Beneficiary Name",
        "Bank Name", "Bank Account No", "IFSC Code", "NEFT Light",
        "ICL Status", "Date of Insurance Loan Closed", "Claim Status", "Remark 1",
        "Client NEFT Date", "Loan Status", "Team's Remark", "Final Remarks"
      ];

      // Create sample data row matching the reduced template (46 fields)
      const sampleData = [
        "2024-01-15", "Star Health", "Maharashtra", "Pune", "123456", "654321", "CTR001", "INS001",
        "John Doe", "Jane Doe", "Pune Center", "Self", "John Doe", "35", "2024-01-10", "500000", "Personal Loan",
        "Bank", "2023-06-15", "Medical", "450000", "500000", "500000", "2024-01-12", "5", "Bucket A",
        "2024-01-13", "Query about documentation", "2024-01-14", "Sent query to client", "2024-01-15",
        "Client responded", "2024-01-16", "Documents submitted", "2024-01-17", "Second query raised", "2024-01-18", "Second query sent", "2024-01-19", 
        "Second response received", "2024-01-20", "Second documents submitted", "2024-01-21", "Available", "Jane Doe", "HDFC Bank", "1234567890", "HDFC0001234", "2024-01-15",
        "Pending", "2024-01-16", "pending", "Initial claim", "2024-01-17",
        "Active", "Team reviewed and approved", "Claim processed successfully"
      ];

      // Create Excel workbook
      const worksheet = XLSX.utils.aoa_to_sheet([templateHeaders, sampleData]);
      const workbook = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(workbook, worksheet, "Life Insurance Template");

      // Generate Excel buffer
      const buffer = XLSX.write(workbook, { type: "buffer", bookType: "xlsx" });

      res.setHeader("Content-Type", "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet");
      res.setHeader("Content-Disposition", 'attachment; filename="life-insurance-template.xlsx"');
      res.send(buffer);
    } catch (error) {
      console.error("Template error:", error);
      res.status(500).json({ message: "Template download failed" });
    }
  });

  app.get("/api/life-insurance/:id", authenticate, authorizePermission(PERMISSIONS.LIFE_INSURANCE_VIEW), async (req: AuthRequest, res) => {
    try {
      const id = parseInt(req.params.id);
      const policy = await storage.getLifeInsurancePolicy(id);
      
      if (!policy) {
        return res.status(404).json({ message: "Policy not found" });
      }

      await logAuditEvent(req.user!, "view", "life_insurance", policy.id?.toString(), "Viewed policy details", getClientIP(req), policy.loanId, policy.clientId);

      res.json(policy);
    } catch (error) {
      res.status(500).json({ message: "Internal server error" });
    }
  });

  app.post("/api/life-insurance", authenticate, authorizePermission(PERMISSIONS.LIFE_INSURANCE_CREATE), async (req: AuthRequest, res) => {
    try {
      const policyData = insertLifeInsuranceSchema.parse(req.body);
      
      // Check for duplicate loan ID across all modules
      if (policyData.loanId) {
        const duplicateCheck = await checkDuplicateLoanId(policyData.loanId, undefined, 'life-insurance');
        if (duplicateCheck.isDuplicate) {
          return res.status(400).json({ 
            message: `Loan ID "${policyData.loanId}" already exists in: ${duplicateCheck.foundIn.join(', ')}`,
            duplicateIn: duplicateCheck.foundIn
          });
        }
      }
      
      const policy = await storage.createLifeInsurancePolicy(policyData);
      
      await logAuditEvent(req.user!, "create", "life_insurance", policy.id?.toString(), "Created new policy", getClientIP(req), policy.loanId, policy.clientId);

      res.status(201).json(policy);
    } catch (error) {
      console.error("Life insurance creation error:", error);
      if (error instanceof z.ZodError) {
        return res.status(400).json({ 
          message: "Validation error", 
          errors: error.errors.map(e => `${e.path.join('.')}: ${e.message}`)
        });
      }
      if (error instanceof Error) {
        return res.status(400).json({ message: error.message });
      }
      res.status(500).json({ message: "Failed to create life insurance policy" });
    }
  });

  app.put("/api/life-insurance/:id", authenticate, authorizePermission(PERMISSIONS.LIFE_INSURANCE_EDIT), async (req: AuthRequest, res) => {
    try {
      const id = parseInt(req.params.id);
      const policyData = updateLifeInsuranceSchema.parse(req.body);
      
      const existingPolicy = await storage.getLifeInsurancePolicy(id);
      if (!existingPolicy) {
        return res.status(404).json({ message: "Policy not found" });
      }

      // Check for duplicate loan ID within life insurance (excluding current entry)
      if (policyData.loanId) {
        const duplicateCheck = await checkDuplicateLoanId(policyData.loanId, id, 'life-insurance');
        if (duplicateCheck.isDuplicate) {
          return res.status(400).json({ 
            message: `Loan ID "${policyData.loanId}" already exists in: ${duplicateCheck.foundIn.join(', ')}`,
            duplicateIn: duplicateCheck.foundIn
          });
        }
      }

      const updatedPolicy = await storage.updateLifeInsurancePolicy(id, policyData);
      
      if (policyData.status && policyData.status !== existingPolicy.status) {
        await sendPolicyUpdateEmail(
          existingPolicy.clientEmail,
          existingPolicy.policyId,
          existingPolicy.clientName,
          existingPolicy.status,
          policyData.status
        );
      }

      await logAuditEvent(
        req.user!, 
        "edit", 
        "life_insurance", 
        existingPolicy.id?.toString(), 
        `Updated policy: ${JSON.stringify(policyData)}`, 
        getClientIP(req),
        existingPolicy.loanId,
        existingPolicy.clientId
      );

      res.json(updatedPolicy);
    } catch (error) {
      console.error("Life insurance update error:", error);
      if (error instanceof z.ZodError) {
        return res.status(400).json({ 
          message: "Validation error", 
          errors: error.errors.map((e: any) => `${e.path.join('.')}: ${e.message}`)
        });
      }
      if (error instanceof Error) {
        return res.status(400).json({ message: error.message });
      }
      res.status(500).json({ message: "Failed to update life insurance policy" });
    }
  });

  app.delete("/api/life-insurance/:id", authenticate, authorizePermission(PERMISSIONS.LIFE_INSURANCE_DELETE), async (req: AuthRequest, res) => {
    try {
      const id = parseInt(req.params.id);
      const policy = await storage.getLifeInsurancePolicy(id);
      
      if (!policy) {
        return res.status(404).json({ message: "Policy not found" });
      }

      const deleted = await storage.deleteLifeInsurancePolicy(id);
      
      if (deleted) {
        await logAuditEvent(req.user!, "delete", "life_insurance", policy.id?.toString(), "Deleted policy", getClientIP(req), policy.loanId, policy.clientId);
        res.json({ message: "Policy deleted successfully" });
      } else {
        res.status(404).json({ message: "Policy not found" });
      }
    } catch (error) {
      res.status(500).json({ message: "Internal server error" });
    }
  });

  // Life Insurance import/export
  app.post("/api/life-insurance/import", authenticate, authorizePermission(PERMISSIONS.LIFE_INSURANCE_IMPORT), upload.single("file"), async (req: AuthRequest, res) => {
    try {
      if (!req.file) {
        return res.status(400).json({ message: "No file uploaded" });
      }

      const workbook = XLSX.read(req.file.buffer, { type: "buffer" });
      const sheetName = workbook.SheetNames[0];
      const worksheet = workbook.Sheets[sheetName];
      const data = XLSX.utils.sheet_to_json(worksheet);

      let successCount = 0;
      let errorCount = 0;

      // Using common parseExcelDate function

      // Map CSV columns to database schema - updated for reduced template (removed 11 columns)
      const mapRowToSchema = (row: any) => {
        return {
          docReceivedDate: parseExcelDate(row["Doc Received Date"]),
          insurerName: mapLifeInsurerValue(row["Insurer Name"]),
          recoNonReco: null, // Removed from template but keep null for database compatibility
          state: mapStateValue(row["State"]),
          branch: mapBranchValue(row["Branch"]),
          clientId: row["Client ID"] ? String(row["Client ID"]) : null,
          loanId: row["Loan ID"] ? String(row["Loan ID"]) : null,
          covidVishwasLoanId: null, // Removed from template but keep null for database compatibility
          centerId: row["Center ID"] ? String(row["Center ID"]) : null,
          insuranceLoanId: row["Insurance Loan ID"] ? String(row["Insurance Loan ID"]) : null,
          clientName: row["Client Name"] ? String(row["Client Name"]) : null,
          husbandName: row["Spouse Name"] ? String(row["Spouse Name"]) : null,
          centreName: row["Centre Name"] ? String(row["Centre Name"]) : null,
          deceasedPerson: mapDeceasedPersonValue(row["Deceased Person"]),
          deceasedPersonName: row["Deceased Person Name"] ? String(row["Deceased Person Name"]) : null,
          age: row["Age"] ? parseInt(String(row["Age"])) : null,
          deathDate: parseExcelDate(row["Date of Death"]),
          causeOfDeath: null, // Removed from template but keep null for database compatibility
          loanAmount: row["Loan Amount"] ? parseFloat(String(row["Loan Amount"])) : null,
          loanName: row["Loan Name"] ? String(row["Loan Name"]) : null,
          fundSource: row["Fund Source"] ? String(row["Fund Source"]) : null,
          loanDisbursementDate: parseExcelDate(row["Loan Disbursement Date"]),
          loanPurpose: row["Loan Purpose"] ? String(row["Loan Purpose"]) : null,
          posAtTimeOfDeath: row["POS at Time of Death Light"] ? parseFloat(String(row["POS at Time of Death Light"])) : null,
          clientInsuredAmt: row["Client Insured Amount"] ? parseFloat(String(row["Client Insured Amount"])) : null,
          claimAmount: row["Claim Amount"] ? parseFloat(String(row["Claim Amount"])) : null,
          iclCreatedDate: parseExcelDate(row["ICL Created Date"]),
          days: row["DPD Days Life"] ? parseInt(String(row["DPD Days Life"])) : null,
          bucket: mapDpdBucketValue(row["DPD Bucket Life"]),
          kyc: null, // Removed from template but keep null for database compatibility
          bankPassbook: null, // Removed from template but keep null for database compatibility
          claimSentDate: parseExcelDate(row["Date of Claim Sent"]),
          // Query/Response tracking fields - aligned with form
          firstQueryRaiseByInsuranceTeam: row["1st Query Raise by Insurance Team"] ? String(row["1st Query Raise by Insurance Team"]) : null,
          firstQueryRaiseByInsuranceTeamDate: parseExcelDate(row["1st Query Raise by Insurance Team Date"]),
          firstQueryIntimationByLmf: row["1st Query Intimation by LMF"] ? String(row["1st Query Intimation by LMF"]) : null,
          firstQueryIntimationByLmfDate: parseExcelDate(row["1st Query Intimation by LMF Date"]),
          firstResponseFromClient: row["1st Response from Client"] ? String(row["1st Response from Client"]) : null,
          firstResponseFromClientDate: parseExcelDate(row["1st Response from Client Date"]),
          firstDocSubmissionByLmf: row["1st Document Submission by LMF"] ? String(row["1st Document Submission by LMF"]) : null,
          firstDocSubmissionByLmfDate: parseExcelDate(row["1st Document Submission by LMF Date"]),
          secondQueryRaiseByInsuranceTeam: row["2nd Query Raise by Insurance Team"] ? String(row["2nd Query Raise by Insurance Team"]) : null,
          secondQueryRaiseByInsuranceTeamDate: parseExcelDate(row["2nd Query Raise by Insurance Team Date"]),
          secondQueryIntimationByLmf: row["2nd Query Intimation by LMF"] ? String(row["2nd Query Intimation by LMF"]) : null,
          secondQueryIntimationByLmfDate: parseExcelDate(row["2nd Query Intimation by LMF Date"]),
          secondResponseFromClient: row["2nd Response from Client"] ? String(row["2nd Response from Client"]) : null,
          secondResponseFromClientDate: parseExcelDate(row["2nd Response from Client Date"]),
          secondDocSubmissionByLmf: row["2nd Document Submission by LMF"] ? String(row["2nd Document Submission by LMF"]) : null,
          secondDocSubmissionByLmfDate: parseExcelDate(row["2nd Document Submission by LMF Date"]),
          coi: row["COI"] ? String(row["COI"]) : null,
          beneficiaryName: row["Beneficiary Name"] ? String(row["Beneficiary Name"]) : null,
          bankName: row["Bank Name"] ? String(row["Bank Name"]) : null,
          bankAccountNo: row["Bank Account No"] ? String(row["Bank Account No"]) : null,
          ifscCode: row["IFSC Code"] ? String(row["IFSC Code"]) : null,
          chequeNeft: null, // Removed from template but keep null for database compatibility
          chequeSentDate: null, // Removed from template but keep null for database compatibility
          neftDate: parseExcelDate(row["NEFT Light"]),
          iclStatus: mapIclStatusValue(row["ICL Status"]),
          insuranceLoanClosedDate: parseExcelDate(row["Date of Insurance Loan Closed"]),
          claimStatus: mapLifeClaimStatusValue(row["Claim Status"]) || "pending",
          remark1: row["Remark 1"] ? String(row["Remark 1"]) : null,
          remark2: mapLifeFinalRemarksValue(row["Final Remarks"]),
          remark3: row["Team's Remark"] ? String(row["Team's Remark"]) : null,
          clientNeftDate: parseExcelDate(row["Client NEFT Date"]),
          revisedPaymentLightClient: null, // Removed from template but keep null for database compatibility
          me: null, // Removed from template but keep null for database compatibility
          amountMissMatchCovidVishwas: null, // Removed from template but keep null for database compatibility
          finfluxBranch: null, // Removed from template but keep null for database compatibility
          loanStatus: row["Loan Status"] ? String(row["Loan Status"]) : null,
        };
      };

      for (const row of data) {
        try {
          console.log("Processing row:", row);
          const mappedData = mapRowToSchema(row);
          console.log("Mapped data:", mappedData);
          
          // Check for duplicate loan ID across all modules
          if (mappedData.loanId) {
            const duplicateCheck = await checkDuplicateLoanId(mappedData.loanId, undefined, 'life-insurance');
            if (duplicateCheck.isDuplicate) {
              throw new Error(`Loan ID "${mappedData.loanId}" already exists in: ${duplicateCheck.foundIn.join(', ')}`);
            }
          }
          
          const policyData = insertLifeInsuranceSchema.parse(mappedData);
          console.log("Parsed data:", policyData);
          await storage.createLifeInsurancePolicy(policyData);
          successCount++;
        } catch (error) {
          console.error("Row processing error:", error);
          console.error("Row data:", row);
          errorCount++;
        }
      }

      await storage.createImportLog({
        userId: req.user!.id,
        userEmail: req.user!.email,
        module: "life_insurance",
        fileName: req.file.originalname,
        recordCount: data.length,
        successCount,
        errorCount,
      });

      await logAuditEvent(req.user!, "import", "life_insurance", undefined, `Imported ${successCount} policies`, getClientIP(req));

      res.json({ successCount, errorCount, totalCount: data.length });
    } catch (error) {
      res.status(500).json({ message: "Import failed" });
    }
  });



  app.get("/api/life-insurance-export", authenticate, async (req: AuthRequest, res) => {
    try {
      console.log("Life Insurance export started...");
      
      const policies = await storage.getLifeInsurancePolicies({});
      console.log(`Found ${policies.length} life insurance policies`);
      
      // Export fields matching the updated template (removed 11 columns)
      const exportData = policies.map(policy => ({
        "Doc Received Date": policy.docReceivedDate,
        "Insurer Name": getLifeInsurerLabel(policy.insurerName),
        "State": getStateLabel(policy.state),
        "Branch": getBranchLabel(policy.branch),
        "Client ID": policy.clientId,
        "Loan ID": policy.loanId,
        "Center ID": policy.centerId,
        "Insurance Loan ID": policy.insuranceLoanId,
        "Client Name": policy.clientName,
        "Spouse Name": policy.husbandName,
        "Centre Name": policy.centreName,
        "Deceased Person": getDeceasedPersonLabel(policy.deceasedPerson),
        "Deceased Person Name": policy.deceasedPersonName,
        "Age": policy.age,
        "Date of Death": policy.deathDate,
        "Loan Amount": policy.loanAmount,
        "Loan Name": policy.loanName,
        "Fund Source": policy.fundSource,
        "Loan Disbursement Date": policy.loanDisbursementDate,
        "Loan Purpose": policy.loanPurpose,
        "POS at Time of Death Light": policy.posAtTimeOfDeath,
        "Client Insured Amount": policy.clientInsuredAmt,
        "Claim Amount": policy.claimAmount,
        "ICL Created Date": policy.iclCreatedDate,
        "DPD Days Life": policy.days,
        "DPD Bucket Life": getDpdBucketLabel(policy.bucket),
        "Date of Claim Sent": policy.claimSentDate,
        "1st Query Raise by Insurance Team": policy.firstQueryRaiseByInsuranceTeam,
        "1st Query Raise by Insurance Team Date": policy.firstQueryRaiseByInsuranceTeamDate,
        "1st Query Intimation by LMF": policy.firstQueryIntimationByLmf,
        "1st Query Intimation by LMF Date": policy.firstQueryIntimationByLmfDate,
        "1st Response from Client": policy.firstResponseFromClient,
        "1st Response from Client Date": policy.firstResponseFromClientDate,
        "1st Document Submission by LMF": policy.firstDocSubmissionByLmf,
        "1st Document Submission by LMF Date": policy.firstDocSubmissionByLmfDate,
        "2nd Query Raise by Insurance Team": policy.secondQueryRaiseByInsuranceTeam,
        "2nd Query Raise by Insurance Team Date": policy.secondQueryRaiseByInsuranceTeamDate,
        "2nd Query Intimation by LMF": policy.secondQueryIntimationByLmf,
        "2nd Query Intimation by LMF Date": policy.secondQueryIntimationByLmfDate,
        "2nd Response from Client": policy.secondResponseFromClient,
        "2nd Response from Client Date": policy.secondResponseFromClientDate,
        "2nd Document Submission by LMF": policy.secondDocSubmissionByLmf,
        "2nd Document Submission by LMF Date": policy.secondDocSubmissionByLmfDate,
        "COI": policy.coi,
        "Beneficiary Name": policy.beneficiaryName,
        "Bank Name": policy.bankName,
        "Bank Account No": policy.bankAccountNo,
        "IFSC Code": policy.ifscCode,
        "NEFT Light": policy.neftDate,
        "ICL Status": getIclStatusLabel(policy.iclStatus),
        "Date of Insurance Loan Closed": policy.insuranceLoanClosedDate,
        "Claim Status": getLifeClaimStatusLabel(policy.claimStatus),
        "Remark 1": policy.remark1,
        "Client NEFT Date": policy.clientNeftDate,
        "Loan Status": policy.loanStatus,
        "Team's Remark": policy.remark3,
        "Final Remarks": getLifeFinalRemarksLabel(policy.remark2)
      }));
      
      const worksheet = XLSX.utils.json_to_sheet(exportData);
      const workbook = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(workbook, worksheet, "Life Insurance Policies");
      
      const buffer = XLSX.write(workbook, { type: "buffer", bookType: "xlsx" });

      res.setHeader("Content-Type", "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet");
      res.setHeader("Content-Disposition", `attachment; filename="life-insurance-${new Date().toISOString().split('T')[0]}.xlsx"`);
      res.send(buffer);
    } catch (error) {
      console.error("Life Insurance export error:", error);
      res.status(500).json({ message: "Export failed", error: error instanceof Error ? error.message : "Unknown error" });
    }
  });

  // Hospicase template download endpoint - MUST come before /:id route
  app.get("/api/hospicase/template", authenticate, async (req: AuthRequest, res) => {
    try {
      // Create template data with ALL fields from Add New Claim form - 51 fields total
      const templateHeaders = [
        "Doc Received Date", "Insurer Name", "State", "Branch Name", "Client ID", "Loan ID", 
        "Centre Name", "Client Name", "Name of Insured Person", "Insured Person", "Spouse Name",
        "Date of Admission", "Date of Discharge", "Days (Admitted)", "Claim Amount", 
        "Loan Disbursement Date", "Policy No.", "Beneficiary Name", "DPD Days", "DPD Bucket",
        "Bank Name", "Bank Account No.", "IFSC Code", "Claim Sent Date",
        "1st Query Raise by Insurance Team", "1st Query Raise by Insurance Team Date",
        "1st Query Intimation by LMF", "1st Query Intimation by LMF Date", 
        "1st Response from Client", "1st Response from Client Date",
        "1st Document Submission by LMF", "1st Document Submission by LMF Date",
        "2nd Query Raise by Insurance Team", "2nd Query Raise by Insurance Team Date",
        "2nd Query Intimation by LMF", "2nd Query Intimation by LMF Date",
        "2nd Response from Client", "2nd Response from Client Date", 
        "2nd Document Submission by LMF", "2nd Document Submission by LMF Date",
        "Claim Status", "UTR No.", "NEFT Date", "NEFT Amount", "Required Documents", 
        "Remark 1", "Final Remarks", "Team's Remark", "Loan Status", "Query Raised Date"
      ];

      // Create sample data row with all 50 fields
      const sampleData = [
        "2024-01-15", "Star Health", "Maharashtra", "Pune", "123456", "654321", 
        "Pune Center", "John Doe", "John Doe", "Self", "Jane Doe",
        "2024-01-15", "2024-01-20", "5", "50000", 
        "2023-06-15", "POL12345", "John Doe", "5", "Bucket A",
        "HDFC Bank", "1234567890", "HDFC0001234", "2024-01-13",
        "Query about documentation", "2024-01-14", "Sent query to client", "2024-01-15",
        "Client responded", "2024-01-16", "Documents submitted", "2024-01-17",
        "Second query raised", "2024-01-18", "Second query sent", "2024-01-19",
        "Second response received", "2024-01-20", "Second documents submitted", "2024-01-21",
        "Approved", "UTR123456", "2024-01-18", "48000", "All documents received", 
        "Initial review", "Claim processed successfully", "Team reviewed and approved", "Active", "2024-01-12"
      ];

      // Create CSV content
      const csvContent = [templateHeaders.join(','), sampleData.join(',')].join('\n');

      res.setHeader('Content-Type', 'text/csv');
      res.setHeader('Content-Disposition', 'attachment; filename="hospicase-template.csv"');
      res.send(csvContent);
    } catch (error) {
      console.error("Hospicase template error:", error);
      res.status(500).json({ message: "Template download failed" });
    }
  });

  // Hospicase routes
  app.get("/api/hospicase", authenticate, authorizePermission(PERMISSIONS.HOSPICASE_VIEW), async (req: AuthRequest, res) => {
    try {
      const page = parseInt(req.query.page as string) || 1;
      const limit = parseInt(req.query.limit as string) || 50;
      const offset = (page - 1) * limit;

      const filters = {
        search: req.query.search as string,
        claimId: req.query.claimId as string,
        patientName: req.query.patientName as string,
        clientId: req.query.clientId as string,
        loanId: req.query.loanId as string,
        insurerName: req.query.insurerName as string,
        state: req.query.state as string,
        branch: req.query.branch as string,
        hospital: req.query.hospital as string,
        treatment: req.query.treatment as string,
        claimStatus: req.query.claimStatus as string,
        admissionDateFrom: req.query.admissionDateFrom as string,
        admissionDateTo: req.query.admissionDateTo as string,
        dischargeDateFrom: req.query.dischargeDateFrom as string,
        dischargeDateTo: req.query.dischargeDateTo as string,
        claimAmountFrom: req.query.claimAmountFrom as string,
        claimAmountTo: req.query.claimAmountTo as string,
        settlementStatus: req.query.settlementStatus as string,
        bucket: req.query.bucket as string,
        days: req.query.days as string,
      };

      const result = await storage.getHospicaseClaimsWithPagination(filters, limit, offset);
      
      await logAuditEvent(req.user!, "view", "hospicase", undefined, "Viewed hospicase claims", getClientIP(req));

      res.json({
        data: result.claims,
        pagination: {
          page,
          limit,
          total: result.total,
          totalPages: Math.ceil(result.total / limit),
          hasNext: page * limit < result.total,
          hasPrev: page > 1
        }
      });
    } catch (error) {
      res.status(500).json({ message: "Internal server error" });
    }
  });

  app.get("/api/hospicase/:id", authenticate, authorizePermission(PERMISSIONS.HOSPICASE_VIEW), async (req: AuthRequest, res) => {
    try {
      const id = parseInt(req.params.id);
      const claim = await storage.getHospicaseClaim(id);
      
      if (!claim) {
        return res.status(404).json({ message: "Claim not found" });
      }

      await logAuditEvent(req.user!, "view", "hospicase", claim.claimId, "Viewed claim details", getClientIP(req), claim.loanId, claim.clientId);

      res.json(claim);
    } catch (error) {
      res.status(500).json({ message: "Internal server error" });
    }
  });

  app.post("/api/hospicase", authenticate, authorizePermission(PERMISSIONS.HOSPICASE_CREATE), async (req: AuthRequest, res) => {
    try {
      let claimData = insertHospicaseSchema.parse(req.body);
      
      
      // Auto-calculate days hospitalized if both dates are provided
      if (claimData.dateOfAdmission && claimData.dateOfDischarge) {
        const admissionDate = new Date(claimData.dateOfAdmission);
        const dischargeDate = new Date(claimData.dateOfDischarge);
        
        if (admissionDate && dischargeDate && dischargeDate >= admissionDate) {
          const timeDiff = dischargeDate.getTime() - admissionDate.getTime();
          const daysDiff = Math.ceil(timeDiff / (1000 * 3600 * 24)) + 1;
          claimData = { ...claimData, daysHospitalized: daysDiff };
        }
      }
      
      const claim = await storage.createHospicaseClaim(claimData);
      
      await logAuditEvent(req.user!, "create", "hospicase", claim.claimId, "Created new claim", getClientIP(req), claim.loanId, claim.clientId);

      res.status(201).json(claim);
    } catch (error) {
      console.error("Hospicase creation error:", error);
      if (error instanceof z.ZodError) {
        return res.status(400).json({ 
          message: "Validation error", 
          errors: error.errors.map((e: any) => `${e.path.join('.')}: ${e.message}`)
        });
      }
      if (error instanceof Error) {
        return res.status(400).json({ message: error.message });
      }
      res.status(500).json({ message: "Failed to create hospicase claim" });
    }
  });

  app.put("/api/hospicase/:id", authenticate, authorizePermission(PERMISSIONS.HOSPICASE_EDIT), async (req: AuthRequest, res) => {
    try {
      const id = parseInt(req.params.id);
      let claimData = updateHospicaseSchema.parse(req.body);
      
      // Auto-calculate days hospitalized if both dates are provided
      if (claimData.dateOfAdmission && claimData.dateOfDischarge) {
        const admissionDate = new Date(claimData.dateOfAdmission);
        const dischargeDate = new Date(claimData.dateOfDischarge);
        
        if (admissionDate && dischargeDate && dischargeDate >= admissionDate) {
          const timeDiff = dischargeDate.getTime() - admissionDate.getTime();
          const daysDiff = Math.ceil(timeDiff / (1000 * 3600 * 24)) + 1;
          claimData = { ...claimData, daysHospitalized: daysDiff };
        }
      }
      
      const existingClaim = await storage.getHospicaseClaim(id);
      if (!existingClaim) {
        return res.status(404).json({ message: "Claim not found" });
      }

      // Check for duplicate loan ID within hospicase (excluding current entry)
      if (claimData.loanId) {
        const duplicateCheck = await checkDuplicateLoanId(claimData.loanId, id, 'hospicase');
        if (duplicateCheck.isDuplicate) {
          return res.status(400).json({ 
            message: `Loan ID "${claimData.loanId}" already exists in: ${duplicateCheck.foundIn.join(', ')}`,
            duplicateIn: duplicateCheck.foundIn
          });
        }
      }

      const updatedClaim = await storage.updateHospicaseClaim(id, claimData);
      
      if (claimData.status && claimData.status !== existingClaim.status && existingClaim.patientEmail) {
        await sendClaimUpdateEmail(
          existingClaim.patientEmail,
          existingClaim.claimId,
          existingClaim.patientName,
          existingClaim.status,
          claimData.status
        );
      }

      await logAuditEvent(
        req.user!, 
        "edit", 
        "hospicase", 
        existingClaim.claimId, 
        `Updated claim: ${JSON.stringify(claimData)}`, 
        getClientIP(req),
        existingClaim.loanId || undefined,
        existingClaim.clientId || undefined
      );

      res.json(updatedClaim);
    } catch (error) {
      console.error("Hospicase update error:", error);
      if (error instanceof z.ZodError) {
        return res.status(400).json({ 
          message: "Validation error", 
          errors: error.errors.map((e: any) => `${e.path.join('.')}: ${e.message}`)
        });
      }
      if (error instanceof Error) {
        return res.status(400).json({ message: error.message });
      }
      res.status(500).json({ message: "Failed to update hospicase claim" });
    }
  });

  app.delete("/api/hospicase/:id", authenticate, authorizePermission(PERMISSIONS.HOSPICASE_DELETE), async (req: AuthRequest, res) => {
    try {
      const id = parseInt(req.params.id);
      const claim = await storage.getHospicaseClaim(id);
      
      if (!claim) {
        return res.status(404).json({ message: "Claim not found" });
      }

      const deleted = await storage.deleteHospicaseClaim(id);
      
      if (deleted) {
        await logAuditEvent(req.user!, "delete", "hospicase", claim.claimId, "Deleted claim", getClientIP(req), claim.loanId, claim.clientId);
        res.json({ message: "Claim deleted successfully" });
      } else {
        res.status(404).json({ message: "Claim not found" });
      }
    } catch (error) {
      res.status(500).json({ message: "Internal server error" });
    }
  });

  // Hospicase import/export
  app.post("/api/hospicase/import", authenticate, authorizePermission(PERMISSIONS.HOSPICASE_IMPORT), upload.single("file"), async (req: AuthRequest, res) => {
    try {
      if (!req.file) {
        return res.status(400).json({ message: "No file uploaded" });
      }

      const workbook = XLSX.read(req.file.buffer, { type: "buffer" });
      const sheetName = workbook.SheetNames[0];
      const worksheet = workbook.Sheets[sheetName];
      const data = XLSX.utils.sheet_to_json(worksheet);
      
      console.log("Raw data from Excel:", data);

      let successCount = 0;
      let errorCount = 0;

      // Using common parseExcelDate function

      // Map CSV columns to database schema - aligned with Add Claim form fields
      const mapRowToSchema = (row: any) => {
        const dateOfAdmissionStr = parseExcelDate(row["Date of Admission"]);
        const dateOfDischargeStr = parseExcelDate(row["Date of Discharge"]);
        
        // Prioritize Excel value for Days (Admitted), only calculate if not provided
        let daysHospitalized = null;
        if (row["Days (Admitted)"]) {
          // Use the Excel value first - this is the authoritative source
          daysHospitalized = parseInt(String(row["Days (Admitted)"]));
        } else if (dateOfAdmissionStr && dateOfDischargeStr) {
          // Only auto-calculate if Excel value is not provided
          const dateOfAdmission = new Date(dateOfAdmissionStr);
          const dateOfDischarge = new Date(dateOfDischargeStr);
          const timeDiff = dateOfDischarge.getTime() - dateOfAdmission.getTime();
          daysHospitalized = Math.ceil(timeDiff / (1000 * 3600 * 24)) + 1; // Add 1 to include both admission and discharge days
        }
        
        return {
          recDate: parseExcelDate(row["Doc Received Date"]),
          insurerName: mapHospicaseInsurerValue(row["Insurer Name"]) || "Unknown",
          state: mapStateValue(row["State"]) || "Unknown",
          branch: mapBranchValue(row["Branch Name"]) || "Unknown",
          clientId: row["Client ID"] ? String(row["Client ID"]) : "Unknown",
          loanId: row["Loan ID"] ? String(row["Loan ID"]) : "Unknown",
          centarName: row["Centre Name"] ? String(row["Centre Name"]) : null,
          clientName: row["Client Name"] ? String(row["Client Name"]) : "Unknown",
          nameOfInsuredPerson: row["Name of Insured Person"] ? String(row["Name of Insured Person"]) : "Unknown",
          clientSpouse: mapInsuredPersonValue(row["Insured Person"]),
          spouseName: row["Spouse Name"] ? String(row["Spouse Name"]) : null,
          dateOfAdmission: dateOfAdmissionStr,
          dateOfDischarge: dateOfDischargeStr,
          daysHospitalized,
          claimAmount: row["Claim Amount"] ? String(row["Claim Amount"]) : "0",
          policyStartDate: parseExcelDate(row["Loan Disbursement Date"]),
          policyNumber: row["Policy No."] ? String(row["Policy No."]) : "N/A",
          name: row["Beneficiary Name"] ? String(row["Beneficiary Name"]) : null,
          days: row["DPD Days"] ? parseInt(String(row["DPD Days"])) : null,
          bucket: mapDpdBucketValue(row["DPD Bucket"]),
          finfluxBranch: row["Bank Name"] ? String(row["Bank Name"]) : null,
          instructionReferenceNumber: row["Bank Account No."] ? String(row["Bank Account No."]) : null,
          customerReferenceNumber: row["IFSC Code"] ? String(row["IFSC Code"]) : null,
          // Query/Response tracking fields - aligned with form
          firstQueryRaiseByInsuranceTeam: row["1st Query Raise by Insurance Team"] ? String(row["1st Query Raise by Insurance Team"]) : null,
          firstQueryRaiseByInsuranceTeamDate: parseExcelDate(row["1st Query Raise by Insurance Team Date"]),
          firstQueryIntimationByLmf: row["1st Query Intimation by LMF"] ? String(row["1st Query Intimation by LMF"]) : null,
          firstQueryIntimationByLmfDate: parseExcelDate(row["1st Query Intimation by LMF Date"]),
          firstResponseFromClient: row["1st Response from Client"] ? String(row["1st Response from Client"]) : null,
          firstResponseFromClientDate: parseExcelDate(row["1st Response from Client Date"]),
          firstDocSubmissionByLmf: row["1st Document Submission by LMF"] ? String(row["1st Document Submission by LMF"]) : null,
          firstDocSubmissionByLmfDate: parseExcelDate(row["1st Document Submission by LMF Date"]),
          secondQueryRaiseByInsuranceTeam: row["2nd Query Raise by Insurance Team"] ? String(row["2nd Query Raise by Insurance Team"]) : null,
          secondQueryRaiseByInsuranceTeamDate: parseExcelDate(row["2nd Query Raise by Insurance Team Date"]),
          secondQueryIntimationByLmf: row["2nd Query Intimation by LMF"] ? String(row["2nd Query Intimation by LMF"]) : null,
          secondQueryIntimationByLmfDate: parseExcelDate(row["2nd Query Intimation by LMF Date"]),
          secondResponseFromClient: row["2nd Response from Client"] ? String(row["2nd Response from Client"]) : null,
          secondResponseFromClientDate: parseExcelDate(row["2nd Response from Client Date"]),
          secondDocSubmissionByLmf: row["2nd Document Submission by LMF"] ? String(row["2nd Document Submission by LMF"]) : null,
          secondDocSubmissionByLmfDate: parseExcelDate(row["2nd Document Submission by LMF Date"]),
          claimStatus: mapHospicaseClaimStatusValue(row["Claim Status"]) || "pending",
          hn: row["UTR No."] ? String(row["UTR No."]) : null,
          neftDate: parseExcelDate(row["NEFT Date"]),
          neftAmount: row["NEFT Amount"] ? parseFloat(String(row["NEFT Amount"])) : null,
          requiredDocuments: row["Required Documents"] ? String(row["Required Documents"]) : null,
          remark1: row["Remark 1"] ? String(row["Remark 1"]) : null,
          finalRemarks: mapHospicaseFinalRemarksValue(row["Final Remarks"]),
          remark: row["Team's Remark"] ? String(row["Team's Remark"]) : null,
          loanStatus: row["Loan Status"] ? String(row["Loan Status"]) : null,
          // Add missing date field mappings to fix date offset issues
          claimSentDate: parseExcelDate(row["Claim Sent Date"]),
          queryRaisedDate: parseExcelDate(row["Query Raised Date"]),
          // Additional legacy fields for backward compatibility
          documentUp: row["Document UP"] ? String(row["Document UP"]) : null,
          docBunchAg2: row["DOC Bunch+AG2"] ? String(row["DOC Bunch+AG2"]) : null,
          me: row["ME"] ? String(row["ME"]) : null,
          newLoanStatus: row["New Loan Status"] ? String(row["New Loan Status"]) : null,
          moJustifiedDays: row["MO (Justified Days)"] ? parseInt(String(row["MO (Justified Days)"])) : null,
        };
      };

      for (const row of data) {
        try {
          console.log("Processing row:", row);
          const mappedData = mapRowToSchema(row);
          console.log("Mapped data:", mappedData);
          
          
          const claimData = insertHospicaseSchema.parse(mappedData);
          console.log("Parsed data:", claimData);
          await storage.createHospicaseClaim(claimData);
          successCount++;
        } catch (error) {
          console.error("Row processing error:", error);
          console.error("Row data:", row);
          errorCount++;
        }
      }

      await storage.createImportLog({
        userId: req.user!.id,
        userEmail: req.user!.email,
        module: "hospicase",
        fileName: req.file.originalname,
        recordCount: data.length,
        successCount,
        errorCount,
      });

      await logAuditEvent(req.user!, "import", "hospicase", undefined, `Imported ${successCount} claims`, getClientIP(req));

      res.json({ successCount, errorCount, totalCount: data.length });
    } catch (error) {
      res.status(500).json({ message: "Import failed" });
    }
  });



  app.get("/api/hospicase-export", authenticate, async (req: AuthRequest, res) => {
    try {
      console.log("Hospicase export started...");
      
      const claims = await storage.getHospicaseClaims({});
      console.log(`Found ${claims.length} hospicase claims`);
      
      // Export ALL fields from Add New Claim form - matches template exactly
      const exportData = claims.map(claim => ({
        "Doc Received Date": claim.recDate,
        "Insurer Name": getHospicaseInsurerLabel(claim.insurerName),
        "State": getStateLabel(claim.state),
        "Branch Name": getBranchLabel(claim.branch),
        "Client ID": claim.clientId,
        "Loan ID": claim.loanId,
        "Centre Name": claim.centarName,
        "Client Name": claim.clientName,
        "Name of Insured Person": claim.nameOfInsuredPerson,
        "Insured Person": getInsuredPersonLabel(claim.clientSpouse),
        "Spouse Name": claim.spouseName,
        "Date of Admission": claim.dateOfAdmission,
        "Date of Discharge": claim.dateOfDischarge,
        "Days (Admitted)": claim.daysHospitalized,
        "Claim Amount": claim.claimAmount,
        "Loan Disbursement Date": claim.policyStartDate,
        "Policy No.": claim.policyNumber,
        "Beneficiary Name": claim.name,
        "DPD Days": claim.days,
        "DPD Bucket": getDpdBucketLabel(claim.bucket),
        "Bank Name": claim.finfluxBranch,
        "Bank Account No.": claim.instructionReferenceNumber,
        "IFSC Code": claim.customerReferenceNumber,
        "Claim Sent Date": claim.claimSentDate,
        "1st Query Raise by Insurance Team": claim.firstQueryRaiseByInsuranceTeam,
        "1st Query Raise by Insurance Team Date": claim.firstQueryRaiseByInsuranceTeamDate,
        "1st Query Intimation by LMF": claim.firstQueryIntimationByLmf,
        "1st Query Intimation by LMF Date": claim.firstQueryIntimationByLmfDate,
        "1st Response from Client": claim.firstResponseFromClient,
        "1st Response from Client Date": claim.firstResponseFromClientDate,
        "1st Document Submission by LMF": claim.firstDocSubmissionByLmf,
        "1st Document Submission by LMF Date": claim.firstDocSubmissionByLmfDate,
        "2nd Query Raise by Insurance Team": claim.secondQueryRaiseByInsuranceTeam,
        "2nd Query Raise by Insurance Team Date": claim.secondQueryRaiseByInsuranceTeamDate,
        "2nd Query Intimation by LMF": claim.secondQueryIntimationByLmf,
        "2nd Query Intimation by LMF Date": claim.secondQueryIntimationByLmfDate,
        "2nd Response from Client": claim.secondResponseFromClient,
        "2nd Response from Client Date": claim.secondResponseFromClientDate,
        "2nd Document Submission by LMF": claim.secondDocSubmissionByLmf,
        "2nd Document Submission by LMF Date": claim.secondDocSubmissionByLmfDate,
        "Claim Status": getHospicaseClaimStatusLabel(claim.claimStatus),
        "UTR No.": claim.hn,
        "NEFT Date": claim.neftDate,
        "NEFT Amount": claim.neftAmount,
        "Required Documents": claim.requiredDocuments,
        "Remark 1": claim.remark1,
        "Final Remarks": getHospicaseFinalRemarksLabel(claim.finalRemarks),
        "Team's Remark": claim.remark,
        "Loan Status": claim.loanStatus,
        "Query Raised Date": claim.queryRaisedDate
      }));
      
      const worksheet = XLSX.utils.json_to_sheet(exportData);
      const workbook = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(workbook, worksheet, "Hospicase Claims");
      
      const buffer = XLSX.write(workbook, { type: "buffer", bookType: "xlsx" });

      res.setHeader("Content-Type", "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet");
      res.setHeader("Content-Disposition", `attachment; filename="hospicase-claims-${new Date().toISOString().split('T')[0]}.xlsx"`);
      res.send(buffer);
    } catch (error) {
      console.error("Hospicase export error:", error);
      res.status(500).json({ message: "Export failed", error: error instanceof Error ? error.message : "Unknown error" });
    }
  });

  // Master Sheet routes
  app.get("/api/master-sheet", authenticate, authorizePermission(PERMISSIONS.MASTER_SHEET_VIEW), async (req: AuthRequest, res) => {
    try {
      const page = parseInt(req.query.page as string) || 1;
      const limit = parseInt(req.query.limit as string) || 50;
      const offset = (page - 1) * limit;

      const filters = {
        search: req.query.search as string,
        state: req.query.state as string,
        branch: req.query.branch as string,
      };

      const result = await storage.getMasterSheetEntriesWithPagination(filters, limit, offset);
      
      await logAuditEvent(req.user!, "view", "master_sheet", undefined, "Viewed master sheet entries", getClientIP(req));

      res.json({
        data: result.entries,
        pagination: {
          page,
          limit,
          total: result.total,
          totalPages: Math.ceil(result.total / limit),
          hasNext: page * limit < result.total,
          hasPrev: page > 1
        }
      });
    } catch (error) {
      res.status(500).json({ message: "Internal server error" });
    }
  });

  // Auto-population endpoint for getting Master Sheet data by Client ID and Loan ID
  app.get("/api/master-sheet/lookup", authenticate, async (req: AuthRequest, res) => {
    try {
      const { clientId, loanId } = req.query;
      
      // Support lookup by both clientId+loanId or just loanId
      if (!loanId) {
        return res.status(400).json({ message: "Loan ID is required" });
      }

      let entry;
      if (clientId) {
        // Lookup by both clientId and loanId (existing functionality)
        entry = await storage.getMasterSheetByClientAndLoan(clientId as string, loanId as string);
      } else {
        // Lookup by just loanId (new functionality for Hospicase)
        entry = await storage.getMasterSheetByLoanId(loanId as string);
      }
      
      if (!entry) {
        return res.status(404).json({ message: "No matching Master Sheet entry found" });
      }

      await logAuditEvent(req.user!, "view", "master_sheet", entry.id, `Looked up entry for Client ID: ${clientId}, Loan ID: ${loanId}`, getClientIP(req));

      res.json(entry);
    } catch (error) {
      res.status(500).json({ message: "Internal server error" });
    }
  });

  // Template download route - must come before the :id route to avoid conflict
  app.get("/api/master-sheet/template", authenticate, authorizePermission(PERMISSIONS.MASTER_SHEET_CREATE), async (req: AuthRequest, res) => {
    try {
      console.log("Template download request received from user:", req.user?.email);
      
      // Template data with proper field names aligned with Add Entry form
      const templateHeaders = [
        "State", "Branch Name", "Client ID", "Loan ID", "Client Name", 
        "Spouse Name", "Center ID", "Centre Name", "Client Age", "Date of Birth",
        "Loan Amount", "Loan Name", "Disbursed Date", "Fund Name", "Loan Purpose"
      ];

      // Create sample data row
      const sampleData = [
        "Maharashtra", "Pune", "123456", "654321", "John Doe", 
        "Jane Doe", "CTR001", "Pune Center", "35", "1988-06-15",
        "500000", "Personal Loan", "2023-06-15", "Bank Fund", "Medical"
      ];

      // Create Excel workbook with headers and sample data
      const worksheet = XLSX.utils.aoa_to_sheet([templateHeaders, sampleData]);
      const workbook = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(workbook, worksheet, "Master Sheet Template");
      
      const buffer = XLSX.write(workbook, { type: "buffer", bookType: "xlsx" });
      
      res.setHeader("Content-Type", "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet");
      res.setHeader("Content-Disposition", "attachment; filename=\"master_sheet_template.xlsx\"");
      res.send(buffer);
      
      await logAuditEvent(req.user, "download", "master_sheet", undefined, "Downloaded Master Sheet template", getClientIP(req));
    } catch (error) {
      console.error("Template download error:", error);
      res.status(500).json({ message: "Template download failed", error: String(error) });
    }
  });

  app.get("/api/master-sheet/:id", authenticate, authorizePermission(PERMISSIONS.MASTER_SHEET_VIEW), async (req: AuthRequest, res) => {
    try {
      const id = parseInt(req.params.id);
      const entry = await storage.getMasterSheetEntry(id);
      
      if (!entry) {
        return res.status(404).json({ message: "Entry not found" });
      }

      res.json(entry);
    } catch (error) {
      res.status(500).json({ message: "Internal server error" });
    }
  });

  app.post("/api/master-sheet", authenticate, authorizePermission(PERMISSIONS.MASTER_SHEET_CREATE), async (req: AuthRequest, res) => {
    try {
      const validatedData = insertMasterSheetSchema.parse(req.body);
      
      // Check for duplicate loan ID across all modules
      if (validatedData.loanId) {
        const duplicateCheck = await checkDuplicateLoanId(validatedData.loanId, undefined, 'master');
        if (duplicateCheck.isDuplicate) {
          return res.status(400).json({ 
            message: `Loan ID "${validatedData.loanId}" already exists in: ${duplicateCheck.foundIn.join(', ')}`,
            duplicateIn: duplicateCheck.foundIn
          });
        }
      }
      
      const entry = await storage.createMasterSheetEntry(validatedData);
      
      await logAuditEvent(req.user!, "create", "master_sheet", entry.id.toString(), `Created master sheet entry: ${entry.clientName}`, getClientIP(req));

      res.status(201).json(entry);
    } catch (error) {
      console.error("Master sheet creation error:", error);
      if (error instanceof z.ZodError) {
        return res.status(400).json({ 
          message: "Validation error", 
          errors: error.errors.map((e: any) => `${e.path.join('.')}: ${e.message}`)
        });
      }
      if (error instanceof Error) {
        return res.status(400).json({ message: error.message });
      }
      res.status(500).json({ message: "Failed to create master sheet entry" });
    }
  });

  app.put("/api/master-sheet/:id", authenticate, authorizePermission(PERMISSIONS.MASTER_SHEET_EDIT), async (req: AuthRequest, res) => {
    try {
      const id = parseInt(req.params.id);
      const validatedData = insertMasterSheetSchema.parse(req.body);
      
      const entry = await storage.getMasterSheetEntry(id);
      if (!entry) {
        return res.status(404).json({ message: "Entry not found" });
      }

      // Check for duplicate loan ID within master sheet (excluding current entry)
      if (validatedData.loanId) {
        const duplicateCheck = await checkDuplicateLoanId(validatedData.loanId, id, 'master');
        if (duplicateCheck.isDuplicate) {
          return res.status(400).json({ 
            message: `Loan ID "${validatedData.loanId}" already exists in: ${duplicateCheck.foundIn.join(', ')}`,
            duplicateIn: duplicateCheck.foundIn
          });
        }
      }

      const updatedEntry = await storage.updateMasterSheetEntry(id, validatedData);
      
      await logAuditEvent(req.user!, "update", "master_sheet", entry.id.toString(), `Updated master sheet entry: ${entry.clientName}`, getClientIP(req));

      res.json(updatedEntry);
    } catch (error) {
      console.error("Master sheet update error:", error);
      if (error instanceof z.ZodError) {
        return res.status(400).json({ 
          message: "Validation error", 
          errors: error.errors.map((e: any) => `${e.path.join('.')}: ${e.message}`)
        });
      }
      if (error instanceof Error) {
        return res.status(400).json({ message: error.message });
      }
      res.status(500).json({ message: "Failed to update master sheet entry" });
    }
  });

  app.delete("/api/master-sheet/:id", authenticate, authorizePermission(PERMISSIONS.MASTER_SHEET_DELETE), async (req: AuthRequest, res) => {
    try {
      const id = parseInt(req.params.id);
      const entry = await storage.getMasterSheetEntry(id);
      
      if (!entry) {
        return res.status(404).json({ message: "Entry not found" });
      }

      const deleted = await storage.deleteMasterSheetEntry(id);
      
      if (deleted) {
        await logAuditEvent(req.user!, "delete", "master_sheet", entry.id.toString(), "Deleted master sheet entry", getClientIP(req));
        res.json({ message: "Entry deleted successfully" });
      } else {
        res.status(404).json({ message: "Entry not found" });
      }
    } catch (error) {
      res.status(500).json({ message: "Internal server error" });
    }
  });

  // Master Sheet import/export
  app.post("/api/master-sheet/import", authenticate, authorizePermission(PERMISSIONS.MASTER_SHEET_IMPORT), upload.single("file"), async (req: AuthRequest, res) => {
    try {
      if (!req.file) {
        return res.status(400).json({ message: "No file uploaded" });
      }

      const skipDuplicates = req.body.skipDuplicates === 'true';
      const validateData = req.body.validateData === 'true';

      const workbook = XLSX.read(req.file.buffer, { type: "buffer" });
      const sheetName = workbook.SheetNames[0];
      const worksheet = workbook.Sheets[sheetName];
      const data = XLSX.utils.sheet_to_json(worksheet);

      let successCount = 0;
      let errorCount = 0;
      let skippedCount = 0;

      console.log("Raw master sheet data from Excel:", data.slice(0, 2)); // Log first 2 rows for debugging
      
      // Log all column headers from the first row to debug field mapping
      if (data.length > 0) {
        const firstRow = data[0] as any;
        console.log("Available column headers:", Object.keys(firstRow));
      }

      for (const row of data) {
        try {
          // Map Excel column names to database fields
          const rowData = row as any;
          console.log("Processing master sheet row:", rowData);
          
          // Debug specific field extraction
          console.log("Client ID variations found:", {
            "Client ID": rowData["Client ID"],
            "Client Id": rowData["Client Id"], 
            "client_id": rowData["client_id"],
            "clientId": rowData["clientId"]
          });
          console.log("Loan ID variations found:", {
            "Loan ID": rowData["Loan ID"],
            "Loan Id": rowData["Loan Id"],
            "loan_id": rowData["loan_id"], 
            "loanId": rowData["loanId"]
          });
          
          const mappedData = {
            state: rowData["State"] || rowData["state"] || "",
            branchName: rowData["Branch Name"] || rowData["branch_name"] || rowData["branchName"] || "",
            clientId: rowData["Client ID"] || rowData["Client Id"] || rowData["client_id"] || rowData["clientId"] || "",
            loanId: rowData["Loan ID"] || rowData["Loan Id"] || rowData["loan_id"] || rowData["loanId"] || "",
            clientName: rowData["Client Name"] || rowData["client_name"] || rowData["clientName"] || "",
            spouseName: rowData["Spouse name"] || rowData["Spouse Name"] || rowData["spouse_name"] || rowData["spouseName"] || "",
            centerId: rowData["Center ID"] || rowData["CenterId"] || rowData["Center Id"] || rowData["center_id"] || rowData["centerId"] || "",
            centreName: rowData["Centre Name"] || rowData["Center Name"] || rowData["centre_name"] || rowData["center_name"] || rowData["centreName"] || "",
            clientAge: rowData["Client age"] || rowData["Client Age"] || rowData["client_age"] || rowData["clientAge"] ? parseInt(String(rowData["Client age"] || rowData["Client Age"] || rowData["client_age"] || rowData["clientAge"])) : null,
            dateOfBirth: rowData["Date of Birth"] || rowData["date_of_birth"] || rowData["dateOfBirth"] ? new Date(rowData["Date of Birth"] || rowData["date_of_birth"] || rowData["dateOfBirth"]) : null,
            loanAmount: rowData["Loan Amount"] || rowData["loan_amount"] || rowData["loanAmount"] ? parseFloat(String(rowData["Loan Amount"] || rowData["loan_amount"] || rowData["loanAmount"])) : null,
            loanName: rowData["Loan Name"] || rowData["loan_name"] || rowData["loanName"] || "",
            disbursedDate: rowData["Disbursed Date"] || rowData["disbursed_date"] || rowData["disbursedDate"] ? new Date(rowData["Disbursed Date"] || rowData["disbursed_date"] || rowData["disbursedDate"]) : null,
            fundName: rowData["Fund name"] || rowData["Fund Name"] || rowData["fund_name"] || rowData["fundName"] || "",
            loanPurpose: rowData["Loan purpose"] || rowData["Loan Purpose"] || rowData["loan_purpose"] || rowData["loanPurpose"] || "",
          };
          
          console.log("Mapped master sheet data:", mappedData);

          if (validateData) {
            insertMasterSheetSchema.parse(mappedData);
          }

          // Check for duplicate loan ID across all modules
          if (mappedData.loanId) {
            const duplicateCheck = await checkDuplicateLoanId(mappedData.loanId, undefined, 'master');
            if (duplicateCheck.isDuplicate) {
              if (skipDuplicates) {
                console.log(`Skipping duplicate loan ID: ${mappedData.loanId} found in: ${duplicateCheck.foundIn.join(', ')}`);
                skippedCount++;
                continue;
              } else {
                throw new Error(`Loan ID "${mappedData.loanId}" already exists in: ${duplicateCheck.foundIn.join(', ')}`);
              }
            }
          }

          await storage.createMasterSheetEntry(mappedData);
          successCount++;
        } catch (error) {
          console.error("Row processing error:", error);
          errorCount++;
        }
      }

      await storage.createImportLog({
        userId: req.user!.id,
        userEmail: req.user!.email,
        module: "master_sheet",
        fileName: req.file.originalname,
        recordCount: data.length,
        successCount,
        errorCount,
      });

      await logAuditEvent(req.user!, "import", "master_sheet", undefined, `Imported ${successCount} entries, skipped ${skippedCount} duplicates`, getClientIP(req));

      res.json({ 
        success: true,
        imported: successCount,
        skipped: skippedCount,
        errors: errorCount,
        total: data.length 
      });
    } catch (error) {
      console.error("Import error:", error);
      res.status(500).json({ success: false, error: "Import failed" });
    }
  });

  // Test route for debugging
  app.get("/api/test-template", (req, res) => {
    res.json({ message: "Test route working" });
  });

  // Test xlsx generation without auth
  app.get("/api/test-xlsx", async (req, res) => {
    try {
      console.log("Testing XLSX generation");
      const data = [{ name: "Test", value: "123" }];
      const worksheet = XLSX.utils.json_to_sheet(data);
      const workbook = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(workbook, worksheet, "Test");
      const buffer = XLSX.write(workbook, { type: "buffer", bookType: "xlsx" });
      
      res.setHeader("Content-Type", "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet");
      res.setHeader("Content-Disposition", "attachment; filename=\"test.xlsx\"");
      res.send(buffer);
    } catch (error) {
      console.error("XLSX test error:", error);
      res.status(500).json({ error: String(error) });
    }
  });

  // Working export endpoints that replicate the successful test pattern
  app.get("/api/test-export", authenticate, async (req: AuthRequest, res) => {
    try {
      console.log("Testing real data export...");
      
      // Get real data from database
      const entries = await storage.getMasterSheetEntries({});
      console.log(`Found ${entries.length} master sheet entries`);
      
      // Create simple data structure for export
      const exportData = entries.map(entry => ({
        id: entry.id,
        state: entry.state,
        clientName: entry.clientName,
        clientId: entry.clientId,
        loanId: entry.loanId,
        branchName: entry.branchName,
        createdAt: entry.createdAt
      }));
      
      const worksheet = XLSX.utils.json_to_sheet(exportData);
      const workbook = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(workbook, worksheet, "Test Export");
      
      const buffer = XLSX.write(workbook, { type: "buffer", bookType: "xlsx" });
      
      res.setHeader("Content-Type", "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet");
      res.setHeader("Content-Disposition", "attachment; filename=\"test-export.xlsx\"");
      res.send(buffer);
      
    } catch (error) {
      console.error("Test export error:", error);
      res.status(500).json({ message: "Test export failed", error: error instanceof Error ? error.message : "Unknown error" });
    }
  });

  // Working master sheet export with proper columns
  app.get("/api/master-sheet-export", authenticate, async (req: AuthRequest, res) => {
    try {
      console.log("Master Sheet export started...");
      
      const filters = {
        search: req.query.search as string,
        state: req.query.state as string,
        branch: req.query.branch as string,
      };
      
      const entries = await storage.getMasterSheetEntries(filters);
      console.log(`Found ${entries.length} master sheet entries`);
      
      // Format data with proper Master Sheet column headers
      const exportData = entries.map(entry => ({
        'ID': entry.id,
        'State': entry.state || '',
        'Branch Name': entry.branchName || '',
        'Client ID': entry.clientId || '',
        'Loan ID': entry.loanId || '',
        'Client Name': entry.clientName || '',
        'Spouse Name': entry.spouseName || '',
        'Center ID': entry.centerId || '',
        'Centre Name': entry.centreName || '',
        'Client Age': entry.clientAge || '',
        'Date of Birth': entry.dateOfBirth || '',
        'Loan Amount': entry.loanAmount || '',
        'Loan Name': entry.loanName || '',
        'Disbursed Date': entry.disbursedDate || '',
        'Fund Name': entry.fundName || '',
        'Loan Purpose': entry.loanPurpose || '',
        'Created At': entry.createdAt ? new Date(entry.createdAt).toLocaleDateString() : ''
      }));
      
      const worksheet = XLSX.utils.json_to_sheet(exportData);
      const workbook = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(workbook, worksheet, "Master Sheet");
      
      const buffer = XLSX.write(workbook, { type: "buffer", bookType: "xlsx" });

      res.setHeader("Content-Type", "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet");
      res.setHeader("Content-Disposition", `attachment; filename="master-sheet-${new Date().toISOString().split('T')[0]}.xlsx"`);
      res.send(buffer);
    } catch (error) {
      console.error("Master sheet export error:", error);
      res.status(500).json({ message: "Export failed", error: error instanceof Error ? error.message : "Unknown error" });
    }
  });

  // Working hospicase export with proper columns
  app.get("/api/hospicase-export", authenticate, async (req: AuthRequest, res) => {
    try {
      console.log("Hospicase export...");
      
      const claims = await storage.getHospicaseClaims({});
      console.log(`Found ${claims.length} hospicase claims`);
      
      // Format data with proper Hospicase column headers and human-readable labels
      const exportData = claims.map(claim => ({
        'ID': claim.id,
        'Claim ID': claim.claimId || '',
        'Name': claim.name || '',
        'Insurer Name': getHospicaseInsurerLabel(claim.insurerName),
        'State': getStateLabel(claim.state),
        'Branch': getBranchLabel(claim.branch),
        'Client ID': claim.clientId || '',
        'Loan ID': claim.loanId || '',
        'Client Name': claim.clientName || '',
        'Center Name': claim.centarName || '',
        'Name of Insured Person': claim.nameOfInsuredPerson || '',
        'Client Spouse': getInsuredPersonLabel(claim.clientSpouse),
        'Spouse Name': claim.spouseName || '',
        'Claim Amount': claim.claimAmount || '',
        'Days': claim.days || '',
        'Days Hospitalized': claim.daysHospitalized || '',
        'Bucket': getDpdBucketLabel(claim.bucket),
        'Policy Number': claim.policyNumber || '',
        'Claim Status': getHospicaseClaimStatusLabel(claim.claimStatus),
        'Final Remarks': getHospicaseFinalRemarksLabel(claim.finalRemarks),
        'Rec Date': claim.recDate ? new Date(claim.recDate).toLocaleDateString() : '',
        'Date of Admission': claim.dateOfAdmission ? new Date(claim.dateOfAdmission).toLocaleDateString() : '',
        'Date of Discharge': claim.dateOfDischarge ? new Date(claim.dateOfDischarge).toLocaleDateString() : '',
        'Policy Start Date': claim.policyStartDate ? new Date(claim.policyStartDate).toLocaleDateString() : '',
        'NEFT Date': claim.neftDate ? new Date(claim.neftDate).toLocaleDateString() : '',
        'NEFT Amount': claim.neftAmount || '',
        'Created At': claim.createdAt ? new Date(claim.createdAt).toLocaleDateString() : ''
      }));
      
      const worksheet = XLSX.utils.json_to_sheet(exportData);
      const workbook = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(workbook, worksheet, "Hospicase Claims");
      
      const buffer = XLSX.write(workbook, { type: "buffer", bookType: "xlsx" });

      res.setHeader("Content-Type", "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet");
      res.setHeader("Content-Disposition", `attachment; filename="hospicase-claims-${new Date().toISOString().split('T')[0]}.xlsx"`);
      res.send(buffer);
    } catch (error) {
      console.error("Hospicase export error:", error);
      res.status(500).json({ message: "Export failed", error: error instanceof Error ? error.message : "Unknown error" });
    }
  });


  // Working life insurance export with proper columns
  app.get("/api/life-insurance-export", authenticate, async (req: AuthRequest, res) => {
    try {
      console.log("Life Insurance export...");
      
      
      const policies = await storage.getLifeInsurancePolicies({});
      console.log(`Found ${policies.length} life insurance policies`);
      
      // Format data with proper Life Insurance column headers and human-readable labels
      const exportData = policies.map(policy => ({
          'ID': policy.id,
          'Sr No': policy.srNo || '',
          'Doc Received Date': policy.docReceivedDate || '',
          'Insurer Name': getLifeInsurerLabel(policy.insurerName),
          'Reco/Non-Reco': getRecoNonRecoLabel(policy.recoNonReco),
          'State': getStateLabel(policy.state),
          'Branch': getBranchLabel(policy.branch),
          'Client ID': policy.clientId || '',
          'Loan ID': policy.loanId || '',
          'Client Name': policy.clientName || '',
          'Husband Name': policy.husbandName || '',
          'Centre Name': policy.centreName || '',
          'Center ID': policy.centerId || '',
          'Deceased Person': getDeceasedPersonLabel(policy.deceasedPerson),
          'Deceased Person Name': policy.deceasedPersonName || '',
          'Age': policy.age || '',
          'Death Date': policy.deathDate || '',
          'Cause of Death': policy.causeOfDeath || '',
          'Loan Amount': policy.loanAmount || '',
          'POS at Time of Death': policy.posAtTimeOfDeath || '',
          'Loan Name': policy.loanName || '',
          'Client Insured Amount': policy.clientInsuredAmt || '',
          'Claim Amount': policy.claimAmount || '',
          'Claim Status': getLifeClaimStatusLabel(policy.claimStatus),
          'Days': policy.days || '',
          'ICL Status': getIclStatusLabel(policy.iclStatus),
          'ICL Created Date': policy.iclCreatedDate || '',
          'Claim Sent Date': policy.claimSentDate || '',
          'Cheque Sent Date': policy.chequeSentDate || '',
          'NEFT Date': policy.neftDate || '',
          'Insurance Loan Closed Date': policy.insuranceLoanClosedDate || '',
          'Remark 1': policy.remark1 || '',
          'Final Remarks': getLifeFinalRemarksLabel(policy.remark2),
          'Team\'s Remark': policy.remark3 || '',
          'Client NEFT Date': policy.clientNeftDate || '',
          'Created At': policy.createdAt ? new Date(policy.createdAt).toLocaleDateString() : ''
        }));
      
      const worksheet = XLSX.utils.json_to_sheet(exportData);
      const workbook = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(workbook, worksheet, "Life Insurance Policies");
      
      const buffer = XLSX.write(workbook, { type: "buffer", bookType: "xlsx" });

      res.setHeader("Content-Type", "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet");
      res.setHeader("Content-Disposition", `attachment; filename="life-insurance-${new Date().toISOString().split('T')[0]}.xlsx"`);
      res.send(buffer);
    } catch (error) {
      console.error("Life insurance export error:", error);
      res.status(500).json({ message: "Export failed", error: error instanceof Error ? error.message : "Unknown error" });
    }
  });

  // Working Master Sheet Export (replicating test pattern)
  app.get("/api/master-sheet/export-working", authenticate, authorizePermission(PERMISSIONS.MASTER_SHEET_EXPORT), async (req: AuthRequest, res) => {
    try {
      console.log("Working Master Sheet export started...");
      
      // Use the exact same pattern that worked in test export
      const entries = await storage.getMasterSheetEntries({});
      console.log(`Found ${entries.length} master sheet entries`);
      
      // Use the exact same data mapping that worked
      const exportData = entries.map(entry => ({
        id: entry.id,
        state: entry.state,
        clientName: entry.clientName,
        clientId: entry.clientId,
        loanId: entry.loanId,
        branchName: entry.branchName,
        centerId: entry.centerId,
        centreName: entry.centreName,
        loanAmount: entry.loanAmount,
        loanName: entry.loanName,
        fundName: entry.fundName,
        loanPurpose: entry.loanPurpose,
        spouseName: entry.spouseName,
        createdAt: entry.createdAt
      }));
      
      const worksheet = XLSX.utils.json_to_sheet(exportData);
      const workbook = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(workbook, worksheet, "Master Sheet");
      
      const buffer = XLSX.write(workbook, { type: "buffer", bookType: "xlsx" });
      
      res.setHeader("Content-Type", "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet");
      res.setHeader("Content-Disposition", `attachment; filename="master-sheet-${new Date().toISOString().split('T')[0]}.xlsx"`);
      res.send(buffer);
    } catch (error) {
      console.error("Working Master Sheet export error:", error);
      res.status(500).json({ message: "Export failed", error: error instanceof Error ? error.message : "Unknown error" });
    }
  });



  app.get("/api/master-sheet/export", authenticate, async (req: AuthRequest, res) => {
    try {
      console.log("Master Sheet export started...");
      
      // Use EXACT same pattern as working test export
      const entries = await storage.getMasterSheetEntries({});
      console.log(`Found ${entries.length} master sheet entries`);
      
      // Use same data mapping as working test
      const exportData = entries.map(entry => ({
        id: entry.id,
        state: entry.state,
        clientName: entry.clientName,
        clientId: entry.clientId,
        loanId: entry.loanId,
        branchName: entry.branchName,
        centerId: entry.centerId,
        centreName: entry.centreName,
        loanAmount: entry.loanAmount,
        loanName: entry.loanName,
        fundName: entry.fundName,
        loanPurpose: entry.loanPurpose,
        spouseName: entry.spouseName,
        createdAt: entry.createdAt
      }));
      
      const worksheet = XLSX.utils.json_to_sheet(exportData);
      const workbook = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(workbook, worksheet, "Master Sheet");
      
      const buffer = XLSX.write(workbook, { type: "buffer", bookType: "xlsx" });

      res.setHeader("Content-Type", "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet");
      res.setHeader("Content-Disposition", `attachment; filename="master-sheet-${new Date().toISOString().split('T')[0]}.xlsx"`);
      res.send(buffer);
    } catch (error) {
      console.error("Master Sheet export error:", error);
      res.status(500).json({ message: "Export failed", error: error instanceof Error ? error.message : "Unknown error" });
    }
  });

  // User management routes
  // Get all users (admin only)
  app.get("/api/users", authenticate, authorizePermission(PERMISSIONS.USER_VIEW), async (req: AuthRequest, res) => {
    try {
      const { search, role, status } = req.query;
      
      const filters: any = {};
      if (search) filters.search = search;
      if (role && role !== "all") filters.role = role;
      if (status && status !== "all") filters.status = status;
      
      const users = await storage.getUsers(filters);
      
      // Remove password from response
      const safeUsers = users.map(({ password, ...user }) => user);
      
      res.json(safeUsers);
    } catch (error) {
      console.error("Error fetching users:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  // Get user by ID (admin only)
  app.get("/api/users/:id", authenticate, authorize(["admin"]), async (req: AuthRequest, res) => {
    try {
      const userId = parseInt(req.params.id);
      const user = await storage.getUser(userId);
      
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }
      
      // Remove password from response
      const { password, ...safeUser } = user;
      res.json(safeUser);
    } catch (error) {
      console.error("Error fetching user:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  // Create user (admin only)
  app.post("/api/users", authenticate, authorizePermission(PERMISSIONS.USER_CREATE), async (req: AuthRequest, res) => {
    try {
      const validatedData = insertUserSchema.parse(req.body);
      
      // Check if user already exists
      const existingUser = await storage.getUserByEmail(validatedData.email);
      if (existingUser) {
        return res.status(400).json({ 
          message: "Email address is already registered",
          error: "DUPLICATE_EMAIL" 
        });
      }
      
      // Hash password before storing
      const hashedPassword = await bcrypt.hash(validatedData.password, 10);
      
      const newUser = await storage.createUser({
        ...validatedData,
        password: hashedPassword,
      });
      
      // Log audit event
      await logAuditEvent(
        req.user!,
        "CREATE",
        "Users",
        newUser.id.toString(),
        `Created user: ${newUser.name} (${newUser.email})`,
        getClientIP(req)
      );
      
      // Remove password from response
      const { password, ...safeUser } = newUser;
      res.status(201).json(safeUser);
    } catch (error) {
      console.error("Error creating user:", error);
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid input data", errors: error.errors });
      }
      res.status(500).json({ message: "Internal server error" });
    }
  });

  // Update user (admin only)
  app.put("/api/users/:id", authenticate, authorizePermission(PERMISSIONS.USER_EDIT), async (req: AuthRequest, res) => {
    try {
      const userId = parseInt(req.params.id);
      const validatedData = insertUserSchema.partial().parse(req.body);
      
      // Check if user exists
      const existingUser = await storage.getUser(userId);
      if (!existingUser) {
        return res.status(404).json({ message: "User not found" });
      }
      
      // Check if email is being changed and already exists
      if (validatedData.email && validatedData.email !== existingUser.email) {
        const userWithEmail = await storage.getUserByEmail(validatedData.email);
        if (userWithEmail) {
          return res.status(400).json({ message: "User with this email already exists" });
        }
      }
      
      const updatedUser = await storage.updateUser(userId, validatedData);
      
      if (!updatedUser) {
        return res.status(404).json({ message: "User not found" });
      }
      
      // Log audit event
      await logAuditEvent(
        req.user!,
        "UPDATE",
        "Users",
        updatedUser.id.toString(),
        `Updated user: ${updatedUser.name} (${updatedUser.email})`,
        getClientIP(req)
      );
      
      // Remove password from response
      const { password, ...safeUser } = updatedUser;
      res.json(safeUser);
    } catch (error) {
      console.error("Error updating user:", error);
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid input data", errors: error.errors });
      }
      res.status(500).json({ message: "Internal server error" });
    }
  });

  // Delete user (admin only)
  app.delete("/api/users/:id", authenticate, authorizePermission(PERMISSIONS.USER_DELETE), async (req: AuthRequest, res) => {
    try {
      const userId = parseInt(req.params.id);
      
      // Prevent admin from deleting themselves
      if (userId === req.user?.id) {
        return res.status(400).json({ message: "You cannot delete your own account" });
      }
      
      // Check if user exists
      const existingUser = await storage.getUser(userId);
      if (!existingUser) {
        return res.status(404).json({ message: "User not found" });
      }
      
      const deleted = await storage.deleteUser(userId);
      
      if (!deleted) {
        return res.status(404).json({ message: "User not found" });
      }
      
      // Log audit event
      await logAuditEvent(
        req.user!,
        "DELETE",
        "Users",
        userId.toString(),
        `Deleted user: ${existingUser.name} (${existingUser.email})`,
        getClientIP(req)
      );
      
      res.json({ message: "User deleted successfully" });
    } catch (error) {
      console.error("Error deleting user:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  app.get("/api/audit-logs", authenticate, authorize(["admin", "auditor"]), async (req: AuthRequest, res) => {
    try {
      const page = parseInt(req.query.page as string) || 1;
      const limit = parseInt(req.query.limit as string) || 50;
      const offset = (page - 1) * limit;

      const filters = {
        userEmail: req.query.userEmail as string,
        action: req.query.action as string,
        module: req.query.module as string,
        dateFrom: req.query.dateFrom as string,
        dateTo: req.query.dateTo as string,
      };

      const result = await storage.getAuditLogsWithPagination(filters, limit, offset);
      
      await logAuditEvent(req.user!, "view", "audit", undefined, "Viewed audit logs", getClientIP(req));

      res.json({
        data: result.logs,
        pagination: {
          page,
          limit,
          total: result.total,
          totalPages: Math.ceil(result.total / limit),
          hasNext: page * limit < result.total,
          hasPrev: page > 1
        }
      });
    } catch (error) {
      res.status(500).json({ message: "Internal server error" });
    }
  });

  app.get("/api/audit-logs/export", authenticate, authorize(["admin", "auditor"]), async (req: AuthRequest, res) => {
    try {
      const filters = {
        userEmail: req.query.userEmail as string,
        action: req.query.action as string,
        module: req.query.module as string,
        dateFrom: req.query.dateFrom as string,
        dateTo: req.query.dateTo as string,
      };

      const logs = await storage.getAuditLogs(filters);
      
      const worksheet = XLSX.utils.json_to_sheet(logs);
      const workbook = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(workbook, worksheet, "Audit Logs");
      
      const buffer = XLSX.write(workbook, { type: "buffer", bookType: "xlsx" });
      
      await logAuditEvent(req.user!, "export", "audit", undefined, `Exported ${logs.length} audit logs`, getClientIP(req));

      res.setHeader("Content-Type", "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet");
      res.setHeader("Content-Disposition", `attachment; filename="audit-logs-${new Date().toISOString().split('T')[0]}.xlsx"`);
      res.send(buffer);
    } catch (error) {
      console.error("Audit logs export error:", error);
      res.status(500).json({ message: "Export failed", error: error instanceof Error ? error.message : "Unknown error" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
