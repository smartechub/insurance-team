import { 
  users, 
  lifeInsurancePolicies, 
  hospicaseClaims, 
  masterSheetEntries,
  auditLogs, 
  importLogs,
  type User, 
  type InsertUser,
  type LifeInsurancePolicy,
  type InsertLifeInsurance,
  type UpdateLifeInsurance,
  type HospicaseClaim,
  type InsertHospicase,
  type UpdateHospicase,
  type MasterSheetEntry,
  type InsertMasterSheet,
  type AuditLog,
  type InsertAuditLog,
  type ImportLog,
  type InsertImportLog
} from "@shared/schema";
import { db } from "./db";
import { eq, and, or, like, desc, count, sql, gte, lte } from "drizzle-orm";

export interface IStorage {
  // Users
  getUser(id: number): Promise<User | undefined>;
  getUserByEmail(email: string): Promise<User | undefined>;
  getUsers(filters?: any): Promise<User[]>;
  createUser(user: InsertUser): Promise<User>;
  updateUser(id: number, user: Partial<InsertUser>): Promise<User | undefined>;
  deleteUser(id: number): Promise<boolean>;
  
  // Life Insurance
  getLifeInsurancePolicies(filters?: any): Promise<LifeInsurancePolicy[]>;
  getLifeInsurancePoliciesWithPagination(filters?: any, limit?: number, offset?: number): Promise<{ policies: LifeInsurancePolicy[], total: number }>;
  getLifeInsurancePolicy(id: number): Promise<LifeInsurancePolicy | undefined>;
  getLifeInsurancePolicyByPolicyId(policyId: string): Promise<LifeInsurancePolicy | undefined>;
  createLifeInsurancePolicy(policy: InsertLifeInsurance): Promise<LifeInsurancePolicy>;
  updateLifeInsurancePolicy(id: number, policy: UpdateLifeInsurance): Promise<LifeInsurancePolicy | undefined>;
  deleteLifeInsurancePolicy(id: number): Promise<boolean>;
  getLifeInsuranceStats(): Promise<{ total: number; active: number; pending: number; expired: number; claimed: number }>;
  
  // Hospicase
  getHospicaseClaims(filters?: any): Promise<HospicaseClaim[]>;
  getHospicaseClaimsWithPagination(filters?: any, limit?: number, offset?: number): Promise<{ claims: HospicaseClaim[], total: number }>;
  getHospicaseClaim(id: number): Promise<HospicaseClaim | undefined>;
  getHospicaseClaimByClaimId(claimId: string): Promise<HospicaseClaim | undefined>;
  createHospicaseClaim(claim: InsertHospicase): Promise<HospicaseClaim>;
  updateHospicaseClaim(id: number, claim: UpdateHospicase): Promise<HospicaseClaim | undefined>;
  deleteHospicaseClaim(id: number): Promise<boolean>;
  getHospicaseStats(): Promise<{ total: number; pending: number; approved: number; settled: number; rejected: number }>;
  
  // Master Sheet
  getMasterSheetEntries(filters?: any): Promise<MasterSheetEntry[]>;
  getMasterSheetEntriesWithPagination(filters?: any, limit?: number, offset?: number): Promise<{ entries: MasterSheetEntry[], total: number }>;
  getMasterSheetEntry(id: number): Promise<MasterSheetEntry | undefined>;
  createMasterSheetEntry(entry: InsertMasterSheet): Promise<MasterSheetEntry>;
  updateMasterSheetEntry(id: number, entry: InsertMasterSheet): Promise<MasterSheetEntry | undefined>;
  deleteMasterSheetEntry(id: number): Promise<boolean>;
  getMasterSheetByClientAndLoan(clientId: string, loanId: string): Promise<MasterSheetEntry | undefined>;
  getMasterSheetByLoanId(loanId: string): Promise<MasterSheetEntry | undefined>;
  
  // Audit Logs
  getAuditLogs(filters?: any): Promise<AuditLog[]>;
  getAuditLogsWithPagination(filters?: any, limit?: number, offset?: number): Promise<{ logs: AuditLog[], total: number }>;
  createAuditLog(log: InsertAuditLog): Promise<AuditLog>;
  
  // Import Logs
  getImportLogs(): Promise<ImportLog[]>;
  createImportLog(log: InsertImportLog): Promise<ImportLog>;
}

export class MemStorage implements IStorage {
  private users: Map<number, User> = new Map();
  private lifeInsurancePolicies: Map<number, LifeInsurancePolicy> = new Map();
  private hospicaseClaims: Map<number, HospicaseClaim> = new Map();
  private masterSheetEntries: Map<number, MasterSheetEntry> = new Map();
  private auditLogs: Map<number, AuditLog> = new Map();
  private importLogs: Map<number, ImportLog> = new Map();
  
  private currentUserId = 1;
  private currentLifeInsuranceId = 1;
  private currentHospicaseId = 1;
  private currentMasterSheetId = 1;
  private currentAuditLogId = 1;
  private currentImportLogId = 1;

  constructor() {
    // Create default admin user
    this.createUser({
      email: "admin@insurance.com",
      password: "$2b$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi", // password
      name: "Admin User",
      role: "admin",
      isActive: true,
    });
  }

  // Users
  async getUser(id: number): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(user => user.email === email);
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = this.currentUserId++;
    const now = new Date();
    const user: User = {
      ...insertUser,
      id,
      role: insertUser.role || "viewer",
      isActive: insertUser.isActive ?? true,
      createdAt: now,
      updatedAt: now,
    };
    this.users.set(id, user);
    return user;
  }

  async updateUser(id: number, updateUser: Partial<InsertUser>): Promise<User | undefined> {
    const user = this.users.get(id);
    if (!user) return undefined;
    
    const updatedUser = { ...user, ...updateUser, updatedAt: new Date() };
    this.users.set(id, updatedUser);
    return updatedUser;
  }

  async getUsers(filters?: any): Promise<User[]> {
    let filteredUsers = Array.from(this.users.values());
    
    if (filters?.search) {
      filteredUsers = filteredUsers.filter(user => 
        user.name.toLowerCase().includes(filters.search.toLowerCase()) ||
        user.email.toLowerCase().includes(filters.search.toLowerCase())
      );
    }
    
    if (filters?.role && filters.role !== "all") {
      filteredUsers = filteredUsers.filter(user => user.role === filters.role);
    }
    
    if (filters?.status && filters.status !== "all") {
      const isActive = filters.status === "active";
      filteredUsers = filteredUsers.filter(user => user.isActive === isActive);
    }
    
    return filteredUsers.sort((a, b) => b.createdAt!.getTime() - a.createdAt!.getTime());
  }

  async deleteUser(id: number): Promise<boolean> {
    return this.users.delete(id);
  }

  // Life Insurance
  async getLifeInsurancePolicies(filters?: any): Promise<LifeInsurancePolicy[]> {
    let policies = Array.from(this.lifeInsurancePolicies.values());
    
    if (filters?.status) {
      policies = policies.filter(p => p.status === filters.status);
    }
    if (filters?.state) {
      policies = policies.filter(p => p.state === filters.state);
    }
    if (filters?.branch) {
      policies = policies.filter(p => p.branch === filters.branch);
    }
    if (filters?.search) {
      const searchTerm = filters.search.toLowerCase();
      policies = policies.filter(p => 
        p.clientName.toLowerCase().includes(searchTerm) ||
        p.clientEmail.toLowerCase().includes(searchTerm) ||
        p.policyId.toLowerCase().includes(searchTerm)
      );
    }
    
    return policies.sort((a, b) => b.createdAt!.getTime() - a.createdAt!.getTime());
  }

  async getLifeInsurancePoliciesWithPagination(filters?: any, limit: number = 50, offset: number = 0): Promise<{ policies: LifeInsurancePolicy[], total: number }> {
    const allPolicies = await this.getLifeInsurancePolicies(filters);
    const total = allPolicies.length;
    const policies = allPolicies.slice(offset, offset + limit);
    return { policies, total };
  }

  async getLifeInsurancePolicy(id: number): Promise<LifeInsurancePolicy | undefined> {
    return this.lifeInsurancePolicies.get(id);
  }

  async getLifeInsurancePolicyByPolicyId(policyId: string): Promise<LifeInsurancePolicy | undefined> {
    return Array.from(this.lifeInsurancePolicies.values()).find(p => p.policyId === policyId);
  }

  async createLifeInsurancePolicy(insertPolicy: InsertLifeInsurance): Promise<LifeInsurancePolicy> {
    const id = this.currentLifeInsuranceId++;
    const now = new Date();
    const policyId = `LI-${now.getFullYear()}-${String(id).padStart(3, '0')}`;
    
    const policy: LifeInsurancePolicy = {
      ...insertPolicy,
      id,
      policyId,
      status: insertPolicy.status || "pending",
      phone: insertPolicy.phone || null,
      address: insertPolicy.address || null,
      createdAt: now,
      updatedAt: now,
    };
    
    this.lifeInsurancePolicies.set(id, policy);
    return policy;
  }

  async updateLifeInsurancePolicy(id: number, updatePolicy: UpdateLifeInsurance): Promise<LifeInsurancePolicy | undefined> {
    const policy = this.lifeInsurancePolicies.get(id);
    if (!policy) return undefined;
    
    const updatedPolicy = { ...policy, ...updatePolicy, updatedAt: new Date() };
    this.lifeInsurancePolicies.set(id, updatedPolicy);
    return updatedPolicy;
  }

  async deleteLifeInsurancePolicy(id: number): Promise<boolean> {
    return this.lifeInsurancePolicies.delete(id);
  }

  async getLifeInsuranceStats(): Promise<{ total: number; active: number; pending: number; expired: number; claimed: number }> {
    const policies = Array.from(this.lifeInsurancePolicies.values());
    return {
      total: policies.length,
      active: policies.filter(p => p.status === 'active').length,
      pending: policies.filter(p => p.status === 'pending').length,
      expired: policies.filter(p => p.status === 'expired').length,
      claimed: policies.filter(p => p.status === 'claimed').length,
    };
  }

  // Hospicase
  async getHospicaseClaims(filters?: any): Promise<HospicaseClaim[]> {
    let claims = Array.from(this.hospicaseClaims.values());
    
    if (filters?.search) {
      const searchTerm = filters.search.toLowerCase();
      claims = claims.filter(c => 
        c.patientName.toLowerCase().includes(searchTerm) ||
        c.hospital.toLowerCase().includes(searchTerm) ||
        c.claimId.toLowerCase().includes(searchTerm) ||
        c.treatment.toLowerCase().includes(searchTerm)
      );
    }
    
    if (filters?.claimId) {
      claims = claims.filter(c => c.claimId.toLowerCase().includes(filters.claimId.toLowerCase()));
    }
    
    if (filters?.patientName) {
      claims = claims.filter(c => c.patientName.toLowerCase().includes(filters.patientName.toLowerCase()));
    }
    
    if (filters?.clientId) {
      claims = claims.filter(c => c.clientId.toLowerCase().includes(filters.clientId.toLowerCase()));
    }
    
    if (filters?.loanId) {
      claims = claims.filter(c => c.loanId.toLowerCase().includes(filters.loanId.toLowerCase()));
    }
    
    if (filters?.insurerName) {
      claims = claims.filter(c => c.insurerName.toLowerCase().includes(filters.insurerName.toLowerCase()));
    }
    
    if (filters?.state && filters.state !== "all") {
      claims = claims.filter(c => c.state === filters.state);
    }
    
    if (filters?.branch && filters.branch !== "all") {
      claims = claims.filter(c => c.branch === filters.branch);
    }
    
    if (filters?.hospital && filters.hospital !== "all") {
      claims = claims.filter(c => c.hospital === filters.hospital);
    }
    
    if (filters?.treatment) {
      claims = claims.filter(c => c.treatment.toLowerCase().includes(filters.treatment.toLowerCase()));
    }
    
    if (filters?.claimStatus && filters.claimStatus !== "all") {
      claims = claims.filter(c => c.status === filters.claimStatus);
    }
    
    if (filters?.settlementStatus && filters.settlementStatus !== "all") {
      claims = claims.filter(c => c.settlementStatus === filters.settlementStatus);
    }
    
    if (filters?.bucket && filters.bucket !== "all") {
      claims = claims.filter(c => c.bucket === filters.bucket);
    }
    
    if (filters?.days) {
      claims = claims.filter(c => c.days === parseInt(filters.days));
    }
    
    if (filters?.claimAmountFrom) {
      claims = claims.filter(c => c.claimAmount >= parseFloat(filters.claimAmountFrom));
    }
    
    if (filters?.claimAmountTo) {
      claims = claims.filter(c => c.claimAmount <= parseFloat(filters.claimAmountTo));
    }
    
    if (filters?.admissionDateFrom) {
      const fromDate = new Date(filters.admissionDateFrom);
      claims = claims.filter(c => new Date(c.admissionDate) >= fromDate);
    }
    
    if (filters?.admissionDateTo) {
      const toDate = new Date(filters.admissionDateTo);
      claims = claims.filter(c => new Date(c.admissionDate) <= toDate);
    }
    
    if (filters?.dischargeDateFrom) {
      const fromDate = new Date(filters.dischargeDateFrom);
      claims = claims.filter(c => c.dischargeDate && new Date(c.dischargeDate) >= fromDate);
    }
    
    if (filters?.dischargeDateTo) {
      const toDate = new Date(filters.dischargeDateTo);
      claims = claims.filter(c => c.dischargeDate && new Date(c.dischargeDate) <= toDate);
    }
    
    return claims.sort((a, b) => b.createdAt!.getTime() - a.createdAt!.getTime());
  }

  async getHospicaseClaimsWithPagination(filters?: any, limit: number = 50, offset: number = 0): Promise<{ claims: HospicaseClaim[], total: number }> {
    const allClaims = await this.getHospicaseClaims(filters);
    const total = allClaims.length;
    const claims = allClaims.slice(offset, offset + limit);
    return { claims, total };
  }

  async getHospicaseClaim(id: number): Promise<HospicaseClaim | undefined> {
    return this.hospicaseClaims.get(id);
  }

  async getHospicaseClaimByClaimId(claimId: string): Promise<HospicaseClaim | undefined> {
    return Array.from(this.hospicaseClaims.values()).find(c => c.claimId === claimId);
  }

  async createHospicaseClaim(insertClaim: InsertHospicase): Promise<HospicaseClaim> {
    const id = this.currentHospicaseId++;
    const now = new Date();
    const claimId = `HC-${now.getFullYear()}-${String(id).padStart(3, '0')}`;
    
    const claim: HospicaseClaim = {
      ...insertClaim,
      id,
      claimId,
      status: insertClaim.status || "pending",
      patientEmail: insertClaim.patientEmail || null,
      dischargeDate: insertClaim.dischargeDate || null,
      createdAt: now,
      updatedAt: now,
    };
    
    this.hospicaseClaims.set(id, claim);
    return claim;
  }

  async updateHospicaseClaim(id: number, updateClaim: UpdateHospicase): Promise<HospicaseClaim | undefined> {
    const claim = this.hospicaseClaims.get(id);
    if (!claim) return undefined;
    
    const updatedClaim = { ...claim, ...updateClaim, updatedAt: new Date() };
    this.hospicaseClaims.set(id, updatedClaim);
    return updatedClaim;
  }

  async deleteHospicaseClaim(id: number): Promise<boolean> {
    return this.hospicaseClaims.delete(id);
  }

  async getHospicaseStats(): Promise<{ total: number; pending: number; approved: number; settled: number; rejected: number }> {
    const claims = Array.from(this.hospicaseClaims.values());
    return {
      total: claims.length,
      pending: claims.filter(c => c.status === 'pending').length,
      approved: claims.filter(c => c.status === 'approved').length,
      settled: claims.filter(c => c.status === 'settled').length,
      rejected: claims.filter(c => c.status === 'rejected').length,
    };
  }

  // Master Sheet
  async getMasterSheetEntries(filters?: any): Promise<MasterSheetEntry[]> {
    let entries = Array.from(this.masterSheetEntries.values());
    
    if (filters?.search) {
      const searchTerm = filters.search.toLowerCase();
      entries = entries.filter(entry => 
        entry.clientName?.toLowerCase().includes(searchTerm) ||
        entry.clientId?.toLowerCase().includes(searchTerm) ||
        entry.loanId?.toLowerCase().includes(searchTerm) ||
        entry.spouseName?.toLowerCase().includes(searchTerm) ||
        entry.centerId?.toLowerCase().includes(searchTerm) ||
        entry.centreName?.toLowerCase().includes(searchTerm) ||
        entry.loanName?.toLowerCase().includes(searchTerm) ||
        entry.fundName?.toLowerCase().includes(searchTerm) ||
        entry.loanPurpose?.toLowerCase().includes(searchTerm)
      );
    }
    
    if (filters?.state && filters.state !== "all") {
      entries = entries.filter(entry => entry.state === filters.state);
    }
    
    if (filters?.branch && filters.branch !== "all") {
      entries = entries.filter(entry => entry.branchName === filters.branch);
    }
    
    if (filters?.clientId) {
      entries = entries.filter(entry => 
        entry.clientId?.toLowerCase().includes(filters.clientId.toLowerCase())
      );
    }
    
    if (filters?.loanId) {
      entries = entries.filter(entry => 
        entry.loanId?.toLowerCase().includes(filters.loanId.toLowerCase())
      );
    }
    
    if (filters?.clientName) {
      entries = entries.filter(entry => 
        entry.clientName?.toLowerCase().includes(filters.clientName.toLowerCase())
      );
    }
    
    if (filters?.centerId) {
      entries = entries.filter(entry => 
        entry.centerId?.toLowerCase().includes(filters.centerId.toLowerCase())
      );
    }
    
    if (filters?.centreName) {
      entries = entries.filter(entry => 
        entry.centreName?.toLowerCase().includes(filters.centreName.toLowerCase())
      );
    }
    
    if (filters?.loanName) {
      entries = entries.filter(entry => 
        entry.loanName?.toLowerCase().includes(filters.loanName.toLowerCase())
      );
    }
    
    if (filters?.fundName) {
      entries = entries.filter(entry => 
        entry.fundName?.toLowerCase().includes(filters.fundName.toLowerCase())
      );
    }
    
    if (filters?.loanPurpose) {
      entries = entries.filter(entry => 
        entry.loanPurpose?.toLowerCase().includes(filters.loanPurpose.toLowerCase())
      );
    }
    
    return entries.sort((a, b) => b.createdAt!.getTime() - a.createdAt!.getTime());
  }

  async getMasterSheetEntriesWithPagination(filters?: any, limit: number = 50, offset: number = 0): Promise<{ entries: MasterSheetEntry[], total: number }> {
    const allEntries = await this.getMasterSheetEntries(filters);
    const total = allEntries.length;
    const entries = allEntries.slice(offset, offset + limit);
    return { entries, total };
  }

  async getMasterSheetEntry(id: number): Promise<MasterSheetEntry | undefined> {
    return this.masterSheetEntries.get(id);
  }

  async getMasterSheetByClientAndLoan(clientId: string, loanId: string): Promise<MasterSheetEntry | undefined> {
    for (const entry of this.masterSheetEntries.values()) {
      if (entry.clientId === clientId && entry.loanId === loanId) {
        return entry;
      }
    }
    return undefined;
  }

  async getMasterSheetByLoanId(loanId: string): Promise<MasterSheetEntry | undefined> {
    for (const entry of this.masterSheetEntries.values()) {
      if (entry.loanId === loanId) {
        return entry;
      }
    }
    return undefined;
  }

  async createMasterSheetEntry(insertEntry: InsertMasterSheet): Promise<MasterSheetEntry> {
    const id = this.currentMasterSheetId++;
    const now = new Date();
    
    const entry: MasterSheetEntry = {
      ...insertEntry,
      id,
      createdAt: now,
      updatedAt: now,
    };
    
    this.masterSheetEntries.set(id, entry);
    return entry;
  }

  async updateMasterSheetEntry(id: number, updateEntry: InsertMasterSheet): Promise<MasterSheetEntry | undefined> {
    const entry = this.masterSheetEntries.get(id);
    if (!entry) return undefined;
    
    const updatedEntry = { ...entry, ...updateEntry, updatedAt: new Date() };
    this.masterSheetEntries.set(id, updatedEntry);
    return updatedEntry;
  }

  async deleteMasterSheetEntry(id: number): Promise<boolean> {
    return this.masterSheetEntries.delete(id);
  }

  // Audit Logs
  async getAuditLogs(filters?: any): Promise<AuditLog[]> {
    let logs = Array.from(this.auditLogs.values());
    
    if (filters?.userEmail) {
      logs = logs.filter(log => log.userEmail === filters.userEmail);
    }
    if (filters?.action) {
      logs = logs.filter(log => log.action === filters.action);
    }
    if (filters?.module) {
      logs = logs.filter(log => log.module === filters.module);
    }
    if (filters?.dateFrom) {
      logs = logs.filter(log => log.timestamp! >= new Date(filters.dateFrom));
    }
    if (filters?.dateTo) {
      logs = logs.filter(log => log.timestamp! <= new Date(filters.dateTo));
    }
    
    return logs.sort((a, b) => b.timestamp!.getTime() - a.timestamp!.getTime());
  }

  async getAuditLogsWithPagination(filters?: any, limit: number = 50, offset: number = 0): Promise<{ logs: AuditLog[], total: number }> {
    const allLogs = await this.getAuditLogs(filters);
    const total = allLogs.length;
    const logs = allLogs.slice(offset, offset + limit);
    return { logs, total };
  }

  async createAuditLog(insertLog: InsertAuditLog): Promise<AuditLog> {
    const id = this.currentAuditLogId++;
    const log: AuditLog = {
      ...insertLog,
      id,
      userId: insertLog.userId || null,
      recordId: insertLog.recordId || null,
      details: insertLog.details || null,
      ipAddress: insertLog.ipAddress || null,
      timestamp: new Date(),
    };
    
    this.auditLogs.set(id, log);
    return log;
  }

  // Import Logs
  async getImportLogs(): Promise<ImportLog[]> {
    return Array.from(this.importLogs.values()).sort((a, b) => b.timestamp!.getTime() - a.timestamp!.getTime());
  }

  async createImportLog(insertLog: InsertImportLog): Promise<ImportLog> {
    const id = this.currentImportLogId++;
    const log: ImportLog = {
      ...insertLog,
      id,
      userId: insertLog.userId || null,
      timestamp: new Date(),
    };
    
    this.importLogs.set(id, log);
    return log;
  }
}

// PostgreSQL Storage Implementation
export class PostgreSQLStorage implements IStorage {
  private db: typeof db;
  
  constructor() {
    this.db = db;
  }
  // Users
  async getUser(id: number): Promise<User | undefined> {
    const result = await this.db.select().from(users).where(eq(users.id, id));
    return result[0];
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    const result = await this.db.select().from(users).where(eq(users.email, email));
    return result[0];
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const result = await this.db.insert(users).values(insertUser).returning();
    return result[0];
  }

  async updateUser(id: number, updateUser: Partial<InsertUser>): Promise<User | undefined> {
    const result = await this.db
      .update(users)
      .set(updateUser)
      .where(eq(users.id, id))
      .returning();
    return result[0];
  }

  async getUsers(filters?: any): Promise<User[]> {
    let query = this.db.select().from(users);
    
    if (filters?.search) {
      query = query.where(
        like(users.name, `%${filters.search}%`)
      );
    }
    
    if (filters?.role && filters.role !== "all") {
      query = query.where(eq(users.role, filters.role));
    }
    
    if (filters?.status && filters.status !== "all") {
      const isActive = filters.status === "active";
      query = query.where(eq(users.isActive, isActive));
    }
    
    return query.orderBy(desc(users.createdAt));
  }

  async deleteUser(id: number): Promise<boolean> {
    const result = await this.db
      .delete(users)
      .where(eq(users.id, id))
      .returning();
    return result.length > 0;
  }

  // Life Insurance
  async getLifeInsurancePolicies(filters?: any): Promise<LifeInsurancePolicy[]> {
    let query = this.db.select().from(lifeInsurancePolicies);
    const conditions = [];
    
    if (filters?.search) {
      conditions.push(
        or(
          like(lifeInsurancePolicies.clientId, `%${filters.search}%`),
          like(lifeInsurancePolicies.loanId, `%${filters.search}%`),
          like(lifeInsurancePolicies.clientName, `%${filters.search}%`),
          like(lifeInsurancePolicies.centerId, `%${filters.search}%`),
          like(lifeInsurancePolicies.centreName, `%${filters.search}%`)
        )
      );
    }
    
    if (filters?.claimStatus && filters.claimStatus !== "all") {
      conditions.push(eq(lifeInsurancePolicies.claimStatus, filters.claimStatus));
    }
    
    if (filters?.state && filters.state !== "all") {
      conditions.push(eq(lifeInsurancePolicies.state, filters.state));
    }
    
    if (filters?.branch && filters.branch !== "all") {
      conditions.push(eq(lifeInsurancePolicies.branch, filters.branch));
    }
    
    if (conditions.length > 0) {
      query = query.where(and(...conditions));
    }
    
    return query.orderBy(desc(lifeInsurancePolicies.createdAt));
  }

  async getLifeInsurancePoliciesWithPagination(filters?: any, limit: number = 50, offset: number = 0): Promise<{ policies: LifeInsurancePolicy[], total: number }> {
    // Get total count
    let countQuery = this.db.select({ count: sql<number>`count(*)` }).from(lifeInsurancePolicies);
    const conditions = [];
    
    if (filters?.search) {
      conditions.push(
        or(
          like(lifeInsurancePolicies.clientId, `%${filters.search}%`),
          like(lifeInsurancePolicies.loanId, `%${filters.search}%`),
          like(lifeInsurancePolicies.clientName, `%${filters.search}%`),
          like(lifeInsurancePolicies.centerId, `%${filters.search}%`),
          like(lifeInsurancePolicies.centreName, `%${filters.search}%`)
        )
      );
    }
    
    if (filters?.claimStatus && filters.claimStatus !== "all") {
      conditions.push(eq(lifeInsurancePolicies.claimStatus, filters.claimStatus));
    }
    
    if (filters?.state && filters.state !== "all") {
      conditions.push(eq(lifeInsurancePolicies.state, filters.state));
    }
    
    if (filters?.branch && filters.branch !== "all") {
      conditions.push(eq(lifeInsurancePolicies.branch, filters.branch));
    }
    
    if (conditions.length > 0) {
      countQuery = countQuery.where(and(...conditions));
    }
    
    const totalResult = await countQuery;
    const total = totalResult[0].count;
    
    // Get paginated data
    let dataQuery = this.db.select().from(lifeInsurancePolicies);
    if (conditions.length > 0) {
      dataQuery = dataQuery.where(and(...conditions));
    }
    
    const policies = await dataQuery
      .orderBy(desc(lifeInsurancePolicies.createdAt))
      .limit(limit)
      .offset(offset);
    
    return { policies, total };
  }

  async getLifeInsurancePolicy(id: number): Promise<LifeInsurancePolicy | undefined> {
    const result = await this.db.select().from(lifeInsurancePolicies).where(eq(lifeInsurancePolicies.id, id));
    return result[0];
  }

  async getLifeInsurancePolicyByPolicyId(policyId: string): Promise<LifeInsurancePolicy | undefined> {
    const result = await this.db.select().from(lifeInsurancePolicies).where(eq(lifeInsurancePolicies.policyId, policyId));
    return result[0];
  }

  async createLifeInsurancePolicy(insertPolicy: InsertLifeInsurance): Promise<LifeInsurancePolicy> {
    const result = await this.db.insert(lifeInsurancePolicies).values(insertPolicy).returning();
    return result[0];
  }

  async updateLifeInsurancePolicy(id: number, updatePolicy: UpdateLifeInsurance): Promise<LifeInsurancePolicy | undefined> {
    const result = await this.db
      .update(lifeInsurancePolicies)
      .set(updatePolicy)
      .where(eq(lifeInsurancePolicies.id, id))
      .returning();
    return result[0];
  }

  async deleteLifeInsurancePolicy(id: number): Promise<boolean> {
    const result = await this.db
      .delete(lifeInsurancePolicies)
      .where(eq(lifeInsurancePolicies.id, id))
      .returning();
    return result.length > 0;
  }

  async getLifeInsuranceStats(): Promise<{ total: number; active: number; pending: number; expired: number; claimed: number }> {
    const results = await this.db
      .select({
        claimStatus: lifeInsurancePolicies.claimStatus,
        count: count()
      })
      .from(lifeInsurancePolicies)
      .groupBy(lifeInsurancePolicies.claimStatus);
    
    const stats = { total: 0, active: 0, pending: 0, expired: 0, claimed: 0 };
    
    results.forEach((result: any) => {
      stats.total += result.count;
      if (result.claimStatus === "active") stats.active = result.count;
      if (result.claimStatus === "pending") stats.pending = result.count;
      if (result.claimStatus === "expired") stats.expired = result.count;
      if (result.claimStatus === "claimed") stats.claimed = result.count;
    });
    
    return stats;
  }

  // Hospicase
  async getHospicaseClaims(filters?: any): Promise<HospicaseClaim[]> {
    let query = this.db.select().from(hospicaseClaims);
    const conditions = [];
    
    if (filters?.search) {
      conditions.push(
        or(
          like(hospicaseClaims.clientId, `%${filters.search}%`),
          like(hospicaseClaims.loanId, `%${filters.search}%`),
          like(hospicaseClaims.clientName, `%${filters.search}%`),
          like(hospicaseClaims.centarName, `%${filters.search}%`),
          like(hospicaseClaims.claimId, `%${filters.search}%`)
        )
      );
    }
    
    if (filters?.claimStatus && filters.claimStatus !== "all") {
      conditions.push(eq(hospicaseClaims.claimStatus, filters.claimStatus));
    }
    
    if (filters?.state && filters.state !== "all") {
      conditions.push(eq(hospicaseClaims.state, filters.state));
    }
    
    if (filters?.branch && filters.branch !== "all") {
      conditions.push(eq(hospicaseClaims.branch, filters.branch));
    }
    
    if (filters?.claimId) {
      conditions.push(like(hospicaseClaims.claimId, `%${filters.claimId}%`));
    }
    
    if (filters?.patientName) {
      conditions.push(like(hospicaseClaims.nameOfInsuredPerson, `%${filters.patientName}%`));
    }
    
    if (filters?.clientId) {
      conditions.push(like(hospicaseClaims.clientId, `%${filters.clientId}%`));
    }
    
    if (filters?.loanId) {
      conditions.push(like(hospicaseClaims.loanId, `%${filters.loanId}%`));
    }
    
    if (filters?.insurerName) {
      conditions.push(like(hospicaseClaims.insurerName, `%${filters.insurerName}%`));
    }
    
    if (filters?.bucket && filters.bucket !== "all") {
      conditions.push(eq(hospicaseClaims.bucket, filters.bucket));
    }
    
    if (filters?.days) {
      conditions.push(eq(hospicaseClaims.days, parseInt(filters.days)));
    }
    
    if (filters?.claimAmountFrom && hospicaseClaims.claimAmount) {
      conditions.push(sql`CAST(${hospicaseClaims.claimAmount} AS NUMERIC) >= ${parseFloat(filters.claimAmountFrom)}`);
    }
    
    if (filters?.claimAmountTo && hospicaseClaims.claimAmount) {
      conditions.push(sql`CAST(${hospicaseClaims.claimAmount} AS NUMERIC) <= ${parseFloat(filters.claimAmountTo)}`);
    }
    
    if (filters?.admissionDateFrom) {
      conditions.push(gte(hospicaseClaims.dateOfAdmission, new Date(filters.admissionDateFrom)));
    }
    
    if (filters?.admissionDateTo) {
      conditions.push(lte(hospicaseClaims.dateOfAdmission, new Date(filters.admissionDateTo)));
    }
    
    if (filters?.dischargeDateFrom) {
      conditions.push(gte(hospicaseClaims.dateOfDischarge, new Date(filters.dischargeDateFrom)));
    }
    
    if (filters?.dischargeDateTo) {
      conditions.push(lte(hospicaseClaims.dateOfDischarge, new Date(filters.dischargeDateTo)));
    }
    
    if (conditions.length > 0) {
      query = query.where(and(...conditions));
    }
    
    return query.orderBy(desc(hospicaseClaims.createdAt));
  }

  async getHospicaseClaimsWithPagination(filters?: any, limit: number = 50, offset: number = 0): Promise<{ claims: HospicaseClaim[], total: number }> {
    // Get total count
    let countQuery = this.db.select({ count: sql<number>`count(*)` }).from(hospicaseClaims);
    const conditions = [];
    
    if (filters?.search) {
      conditions.push(
        or(
          like(hospicaseClaims.clientId, `%${filters.search}%`),
          like(hospicaseClaims.loanId, `%${filters.search}%`),
          like(hospicaseClaims.clientName, `%${filters.search}%`),
          like(hospicaseClaims.centarName, `%${filters.search}%`),
          like(hospicaseClaims.claimId, `%${filters.search}%`)
        )
      );
    }
    
    if (filters?.claimStatus && filters.claimStatus !== "all") {
      conditions.push(eq(hospicaseClaims.claimStatus, filters.claimStatus));
    }
    
    if (filters?.state && filters.state !== "all") {
      conditions.push(eq(hospicaseClaims.state, filters.state));
    }
    
    if (filters?.branch && filters.branch !== "all") {
      conditions.push(eq(hospicaseClaims.branch, filters.branch));
    }
    
    if (filters?.claimId) {
      conditions.push(like(hospicaseClaims.claimId, `%${filters.claimId}%`));
    }
    
    if (filters?.patientName) {
      conditions.push(like(hospicaseClaims.nameOfInsuredPerson, `%${filters.patientName}%`));
    }
    
    if (filters?.clientId) {
      conditions.push(like(hospicaseClaims.clientId, `%${filters.clientId}%`));
    }
    
    if (filters?.loanId) {
      conditions.push(like(hospicaseClaims.loanId, `%${filters.loanId}%`));
    }
    
    if (filters?.insurerName) {
      conditions.push(like(hospicaseClaims.insurerName, `%${filters.insurerName}%`));
    }
    
    if (filters?.bucket && filters.bucket !== "all") {
      conditions.push(eq(hospicaseClaims.bucket, filters.bucket));
    }
    
    if (filters?.days) {
      conditions.push(eq(hospicaseClaims.days, parseInt(filters.days)));
    }
    
    if (filters?.admissionDateFrom) {
      conditions.push(gte(hospicaseClaims.dateOfAdmission, new Date(filters.admissionDateFrom)));
    }
    
    if (filters?.admissionDateTo) {
      conditions.push(lte(hospicaseClaims.dateOfAdmission, new Date(filters.admissionDateTo)));
    }
    
    if (filters?.dischargeDateFrom) {
      conditions.push(gte(hospicaseClaims.dateOfDischarge, new Date(filters.dischargeDateFrom)));
    }
    
    if (filters?.dischargeDateTo) {
      conditions.push(lte(hospicaseClaims.dateOfDischarge, new Date(filters.dischargeDateTo)));
    }
    
    if (conditions.length > 0) {
      countQuery = countQuery.where(and(...conditions));
    }
    
    const totalResult = await countQuery;
    const total = totalResult[0].count;
    
    // Get paginated data
    let dataQuery = this.db.select().from(hospicaseClaims);
    if (conditions.length > 0) {
      dataQuery = dataQuery.where(and(...conditions));
    }
    
    const claims = await dataQuery
      .orderBy(desc(hospicaseClaims.createdAt))
      .limit(limit)
      .offset(offset);
    
    return { claims, total };
  }

  async getHospicaseClaim(id: number): Promise<HospicaseClaim | undefined> {
    const result = await this.db.select().from(hospicaseClaims).where(eq(hospicaseClaims.id, id));
    return result[0];
  }

  async getHospicaseClaimByClaimId(claimId: string): Promise<HospicaseClaim | undefined> {
    const result = await this.db.select().from(hospicaseClaims).where(eq(hospicaseClaims.claimId, claimId));
    return result[0];
  }

  async createHospicaseClaim(insertClaim: InsertHospicase): Promise<HospicaseClaim> {
    // Generate unique claim ID
    const now = new Date();
    const timestamp = now.getTime().toString().slice(-6); // Last 6 digits of timestamp
    const randomNum = Math.floor(Math.random() * 1000).toString().padStart(3, '0');
    const claimId = `HC${timestamp}${randomNum}`;
    
    // Create the claim data with generated claimId
    const claimData = {
      ...insertClaim,
      claimId,
    };
    
    const result = await this.db.insert(hospicaseClaims).values(claimData).returning();
    return result[0];
  }

  async updateHospicaseClaim(id: number, updateClaim: UpdateHospicase): Promise<HospicaseClaim | undefined> {
    const result = await this.db
      .update(hospicaseClaims)
      .set(updateClaim)
      .where(eq(hospicaseClaims.id, id))
      .returning();
    return result[0];
  }

  async deleteHospicaseClaim(id: number): Promise<boolean> {
    const result = await this.db
      .delete(hospicaseClaims)
      .where(eq(hospicaseClaims.id, id))
      .returning();
    return result.length > 0;
  }

  async getHospicaseStats(): Promise<{ total: number; pending: number; approved: number; settled: number; rejected: number }> {
    const results = await this.db
      .select({
        claimStatus: hospicaseClaims.claimStatus,
        count: count()
      })
      .from(hospicaseClaims)
      .groupBy(hospicaseClaims.claimStatus);
    
    const stats = { total: 0, pending: 0, approved: 0, settled: 0, rejected: 0 };
    
    results.forEach((result: any) => {
      stats.total += result.count;
      if (result.claimStatus === "pending") stats.pending = result.count;
      if (result.claimStatus === "approved") stats.approved = result.count;
      if (result.claimStatus === "settled") stats.settled = result.count;
      if (result.claimStatus === "rejected") stats.rejected = result.count;
    });
    
    return stats;
  }

  // Master Sheet
  async getMasterSheetEntries(filters?: any): Promise<MasterSheetEntry[]> {
    let query = this.db.select().from(masterSheetEntries);
    const conditions = [];
    
    if (filters?.search) {
      conditions.push(
        or(
          like(masterSheetEntries.clientName, `%${filters.search}%`),
          like(masterSheetEntries.clientId, `%${filters.search}%`),
          like(masterSheetEntries.loanId, `%${filters.search}%`),
          like(masterSheetEntries.spouseName, `%${filters.search}%`),
          like(masterSheetEntries.centerId, `%${filters.search}%`),
          like(masterSheetEntries.centreName, `%${filters.search}%`),
          like(masterSheetEntries.loanName, `%${filters.search}%`),
          like(masterSheetEntries.fundName, `%${filters.search}%`),
          like(masterSheetEntries.loanPurpose, `%${filters.search}%`)
        )
      );
    }
    
    if (filters?.state && filters.state !== "all") {
      conditions.push(eq(masterSheetEntries.state, filters.state));
    }
    
    if (filters?.branch && filters.branch !== "all") {
      conditions.push(eq(masterSheetEntries.branchName, filters.branch));
    }
    
    if (filters?.clientId) {
      conditions.push(like(masterSheetEntries.clientId, `%${filters.clientId}%`));
    }
    
    if (filters?.loanId) {
      conditions.push(like(masterSheetEntries.loanId, `%${filters.loanId}%`));
    }
    
    if (filters?.clientName) {
      conditions.push(like(masterSheetEntries.clientName, `%${filters.clientName}%`));
    }
    
    if (filters?.centerId) {
      conditions.push(like(masterSheetEntries.centerId, `%${filters.centerId}%`));
    }
    
    if (filters?.centreName) {
      conditions.push(like(masterSheetEntries.centreName, `%${filters.centreName}%`));
    }
    
    if (filters?.loanName) {
      conditions.push(like(masterSheetEntries.loanName, `%${filters.loanName}%`));
    }
    
    if (filters?.fundName) {
      conditions.push(like(masterSheetEntries.fundName, `%${filters.fundName}%`));
    }
    
    if (filters?.loanPurpose) {
      conditions.push(like(masterSheetEntries.loanPurpose, `%${filters.loanPurpose}%`));
    }
    
    if (conditions.length > 0) {
      query = query.where(and(...conditions));
    }
    
    return query.orderBy(desc(masterSheetEntries.createdAt));
  }

  async getMasterSheetEntriesWithPagination(filters?: any, limit: number = 50, offset: number = 0): Promise<{ entries: MasterSheetEntry[], total: number }> {
    // Get total count
    let countQuery = this.db.select({ count: sql<number>`count(*)` }).from(masterSheetEntries);
    const conditions = [];
    
    if (filters?.search) {
      conditions.push(
        or(
          like(masterSheetEntries.clientName, `%${filters.search}%`),
          like(masterSheetEntries.clientId, `%${filters.search}%`),
          like(masterSheetEntries.loanId, `%${filters.search}%`),
          like(masterSheetEntries.spouseName, `%${filters.search}%`),
          like(masterSheetEntries.centerId, `%${filters.search}%`),
          like(masterSheetEntries.centreName, `%${filters.search}%`),
          like(masterSheetEntries.loanName, `%${filters.search}%`),
          like(masterSheetEntries.fundName, `%${filters.search}%`),
          like(masterSheetEntries.loanPurpose, `%${filters.search}%`)
        )
      );
    }
    
    if (filters?.state && filters.state !== "all") {
      conditions.push(eq(masterSheetEntries.state, filters.state));
    }
    
    if (filters?.branch && filters.branch !== "all") {
      conditions.push(eq(masterSheetEntries.branchName, filters.branch));
    }
    
    if (filters?.clientId) {
      conditions.push(like(masterSheetEntries.clientId, `%${filters.clientId}%`));
    }
    
    if (filters?.loanId) {
      conditions.push(like(masterSheetEntries.loanId, `%${filters.loanId}%`));
    }
    
    if (filters?.clientName) {
      conditions.push(like(masterSheetEntries.clientName, `%${filters.clientName}%`));
    }
    
    if (filters?.centerId) {
      conditions.push(like(masterSheetEntries.centerId, `%${filters.centerId}%`));
    }
    
    if (filters?.centreName) {
      conditions.push(like(masterSheetEntries.centreName, `%${filters.centreName}%`));
    }
    
    if (filters?.loanName) {
      conditions.push(like(masterSheetEntries.loanName, `%${filters.loanName}%`));
    }
    
    if (filters?.fundName) {
      conditions.push(like(masterSheetEntries.fundName, `%${filters.fundName}%`));
    }
    
    if (filters?.loanPurpose) {
      conditions.push(like(masterSheetEntries.loanPurpose, `%${filters.loanPurpose}%`));
    }
    
    if (conditions.length > 0) {
      countQuery = countQuery.where(and(...conditions));
    }
    
    const totalResult = await countQuery;
    const total = totalResult[0].count;
    
    // Get paginated data
    let dataQuery = this.db.select().from(masterSheetEntries);
    if (conditions.length > 0) {
      dataQuery = dataQuery.where(and(...conditions));
    }
    
    const entries = await dataQuery
      .orderBy(desc(masterSheetEntries.createdAt))
      .limit(limit)
      .offset(offset);
    
    return { entries, total };
  }

  async getMasterSheetEntry(id: number): Promise<MasterSheetEntry | undefined> {
    const result = await this.db.select().from(masterSheetEntries).where(eq(masterSheetEntries.id, id));
    return result[0];
  }

  async getMasterSheetByClientAndLoan(clientId: string, loanId: string): Promise<MasterSheetEntry | undefined> {
    const result = await this.db
      .select()
      .from(masterSheetEntries)
      .where(
        and(
          eq(masterSheetEntries.clientId, clientId),
          eq(masterSheetEntries.loanId, loanId)
        )
      );
    return result[0];
  }

  async getMasterSheetByLoanId(loanId: string): Promise<MasterSheetEntry | undefined> {
    const result = await this.db
      .select()
      .from(masterSheetEntries)
      .where(eq(masterSheetEntries.loanId, loanId));
    return result[0];
  }

  async createMasterSheetEntry(insertEntry: InsertMasterSheet): Promise<MasterSheetEntry> {
    const result = await this.db.insert(masterSheetEntries).values(insertEntry).returning();
    return result[0];
  }

  async updateMasterSheetEntry(id: number, updateEntry: InsertMasterSheet): Promise<MasterSheetEntry | undefined> {
    const result = await this.db
      .update(masterSheetEntries)
      .set(updateEntry)
      .where(eq(masterSheetEntries.id, id))
      .returning();
    return result[0];
  }

  async deleteMasterSheetEntry(id: number): Promise<boolean> {
    const result = await this.db
      .delete(masterSheetEntries)
      .where(eq(masterSheetEntries.id, id))
      .returning();
    return result.length > 0;
  }

  // Audit Logs
  async getAuditLogs(filters?: any): Promise<AuditLog[]> {
    let query = this.db.select().from(auditLogs);
    
    if (filters?.userEmail) {
      query = query.where(like(auditLogs.userEmail, `%${filters.userEmail}%`));
    }
    
    if (filters?.action && filters.action !== "all") {
      query = query.where(eq(auditLogs.action, filters.action));
    }
    
    if (filters?.module && filters.module !== "all") {
      query = query.where(eq(auditLogs.module, filters.module));
    }
    
    if (filters?.dateFrom) {
      query = query.where(sql`${auditLogs.timestamp} >= ${filters.dateFrom}`);
    }
    
    if (filters?.dateTo) {
      query = query.where(sql`${auditLogs.timestamp} <= ${filters.dateTo}`);
    }
    
    return query.orderBy(desc(auditLogs.timestamp));
  }

  async getAuditLogsWithPagination(filters?: any, limit: number = 50, offset: number = 0): Promise<{ logs: AuditLog[], total: number }> {
    // Get total count
    let countQuery = this.db.select({ count: sql<number>`count(*)` }).from(auditLogs);
    const conditions = [];
    
    if (filters?.userEmail) {
      conditions.push(like(auditLogs.userEmail, `%${filters.userEmail}%`));
    }
    
    if (filters?.action && filters.action !== "all") {
      conditions.push(eq(auditLogs.action, filters.action));
    }
    
    if (filters?.module && filters.module !== "all") {
      conditions.push(eq(auditLogs.module, filters.module));
    }
    
    if (filters?.dateFrom) {
      conditions.push(sql`${auditLogs.timestamp} >= ${filters.dateFrom}`);
    }
    
    if (filters?.dateTo) {
      conditions.push(sql`${auditLogs.timestamp} <= ${filters.dateTo}`);
    }
    
    if (conditions.length > 0) {
      countQuery = countQuery.where(and(...conditions));
    }
    
    const totalResult = await countQuery;
    const total = totalResult[0].count;
    
    // Get paginated data
    let dataQuery = this.db.select().from(auditLogs);
    if (conditions.length > 0) {
      dataQuery = dataQuery.where(and(...conditions));
    }
    
    const logs = await dataQuery
      .orderBy(desc(auditLogs.timestamp))
      .limit(limit)
      .offset(offset);
    
    return { logs, total };
  }

  async createAuditLog(insertLog: InsertAuditLog): Promise<AuditLog> {
    const result = await this.db.insert(auditLogs).values(insertLog).returning();
    return result[0];
  }

  // Import Logs
  async getImportLogs(): Promise<ImportLog[]> {
    return this.db.select().from(importLogs).orderBy(desc(importLogs.timestamp));
  }

  async createImportLog(insertLog: InsertImportLog): Promise<ImportLog> {
    const result = await this.db.insert(importLogs).values(insertLog).returning();
    return result[0];
  }
}

// Use PostgreSQL for database functionality
export const storage = new PostgreSQLStorage();
