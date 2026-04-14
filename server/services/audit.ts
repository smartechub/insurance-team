import { storage } from "../storage";
import { InsertAuditLog, User } from "@shared/schema";

export const logAuditEvent = async (
  user: User,
  action: string,
  module: string,
  recordId?: string,
  details?: string,
  ipAddress?: string,
  loanId?: string,
  clientId?: string
) => {
  let enrichedDetails = details;
  
  // Include Loan ID and Client ID in audit log details when available
  if (loanId || clientId) {
    const additionalInfo = [];
    if (loanId) additionalInfo.push(`Loan ID: ${loanId}`);
    if (clientId) additionalInfo.push(`Client ID: ${clientId}`);
    
    enrichedDetails = details 
      ? `${details} [${additionalInfo.join(', ')}]`
      : additionalInfo.join(', ');
  }
  
  const auditLog: InsertAuditLog = {
    userId: user.id,
    userEmail: user.email,
    userRole: user.role,
    action,
    module,
    recordId,
    details: enrichedDetails,
    ipAddress,
  };

  await storage.createAuditLog(auditLog);
};

export const getClientIP = (req: any): string => {
  return req.headers['x-forwarded-for'] || 
         req.connection.remoteAddress || 
         req.socket.remoteAddress ||
         (req.connection.socket ? req.connection.socket.remoteAddress : null) ||
         '127.0.0.1';
};
