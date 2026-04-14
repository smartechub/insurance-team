import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { X } from "lucide-react";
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
  getRecoNonRecoLabel 
} from "@/lib/displayUtils";

interface ViewModalProps {
  isOpen: boolean;
  onClose: () => void;
  data: any;
  type: "life-insurance" | "hospicase" | "user";
}

export function ViewModal({ isOpen, onClose, data, type }: ViewModalProps) {
  if (!data) return null;

  const formatDate = (dateString: string | null) => {
    if (!dateString) return "Not specified";
    try {
      return new Date(dateString).toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "2-digit",
        year: "numeric"
      });
    } catch {
      return "Invalid date";
    }
  };

  const formatCurrency = (amount: string | number | null) => {
    if (!amount) return "Not specified";
    const numAmount = typeof amount === "string" ? parseFloat(amount) : amount;
    return `₹${numAmount.toLocaleString("en-IN")}`;
  };

  const renderField = (label: string, value: any, type: "text" | "date" | "currency" | "status" = "text") => {
    let displayValue = value || "Not specified";
    
    switch (type) {
      case "date":
        displayValue = formatDate(value);
        break;
      case "currency":
        displayValue = formatCurrency(value);
        break;
      case "status":
        displayValue = value ? (
          <Badge variant={value === "pending" ? "secondary" : value === "approved" ? "default" : "destructive"}>
            {value.charAt(0).toUpperCase() + value.slice(1)}
          </Badge>
        ) : "Not specified";
        break;
    }

    return (
      <div className="grid grid-cols-3 gap-4 py-2">
        <div className="font-medium text-sm text-gray-600">{label}:</div>
        <div className="col-span-2 text-sm">{displayValue}</div>
      </div>
    );
  };

  const renderLifeInsuranceFields = () => (
    <div className="space-y-1">
      <h3 className="font-semibold text-lg mb-3">Life Insurance Policy Details</h3>
      
      <div className="space-y-2">
        <h4 className="font-medium text-base text-blue-600">Basic Information</h4>
        {renderField("Document Received Date", data.docReceivedDate, "date")}
        {renderField("Insurer Name", getLifeInsurerLabel(data.insurerName))}
        {renderField("Reco/Non-Reco", getRecoNonRecoLabel(data.recoNonReco))}
        {renderField("State", getStateLabel(data.state))}
        {renderField("Branch", getBranchLabel(data.branch))}
        {renderField("Client ID", data.clientId)}
        {renderField("Loan ID", data.loanId)}
        {renderField("COVID Vishwas Loan ID", data.covidVishwasLoanId)}
        {renderField("Center ID", data.centerId)}
        {renderField("Insurance Loan ID", data.insuranceLoanId)}
      </div>

      <Separator />

      <div className="space-y-2">
        <h4 className="font-medium text-base text-blue-600">Personal Information</h4>
        {renderField("Client Name", data.clientName)}
        {renderField("Husband Name", data.husbandName)}
        {renderField("Centre Name", data.centreName)}
        {renderField("Deceased Person", getDeceasedPersonLabel(data.deceasedPerson))}
        {renderField("Deceased Person Name", data.deceasedPersonName)}
        {renderField("Age", data.age)}
        {renderField("Death Date", data.deathDate, "date")}
        {renderField("Cause of Death", data.causeOfDeath)}
      </div>

      <Separator />

      <div className="space-y-2">
        <h4 className="font-medium text-base text-blue-600">Financial Information</h4>
        {renderField("Loan Amount", data.loanAmount, "currency")}
        {renderField("Loan Name", data.loanName)}
        {renderField("Fund Source", data.fundSource)}
        {renderField("Loan Disbursement Date", data.loanDisbursementDate, "date")}
        {renderField("Loan Purpose", data.loanPurpose)}
        {renderField("POS at Time of Death", data.posAtTimeOfDeath, "currency")}
        {renderField("Client Insured Amount", data.clientInsuredAmt, "currency")}
        {renderField("Claim Amount", data.claimAmount, "currency")}
        {renderField("ICL Created Date", data.iclCreatedDate, "date")}
        {renderField("Days", data.days)}
        {renderField("Bucket", data.bucket)}
      </div>

      <Separator />

      <div className="space-y-2">
        <h4 className="font-medium text-base text-blue-600">Documentation & Processing</h4>
        {renderField("KYC", data.kyc)}
        {renderField("Bank Passbook", data.bankPassbook)}
        {renderField("Claim Sent Date", data.claimSentDate, "date")}
        {renderField("COI", data.coi)}
        {renderField("Beneficiary Name", data.beneficiaryName)}
        {renderField("Bank Name", data.bankName)}
        {renderField("Bank Account No", data.bankAccountNo)}
        {renderField("IFSC Code", data.ifscCode)}
        {renderField("Cheque/NEFT", data.chequeNeft)}
        {renderField("Cheque Sent Date", data.chequeSentDate, "date")}
        {renderField("NEFT Date", data.neftDate, "date")}
        {renderField("ICL Status", getIclStatusLabel(data.iclStatus))}
        {renderField("Insurance Loan Closed Date", data.insuranceLoanClosedDate, "date")}
        {renderField("Claim Status", getLifeClaimStatusLabel(data.claimStatus), "status")}
      </div>

      <Separator />

      <div className="space-y-2">
        <h4 className="font-medium text-base text-blue-600">Remarks & Additional Information</h4>
        {renderField("Remark 1", data.remark1)}
        {renderField("Final Remarks", getLifeFinalRemarksLabel(data.remark2))}
        {renderField("Team's Remark", data.remark3)}
        {renderField("Client NEFT Date", data.clientNeftDate, "date")}
        {renderField("Revised Payment Light Client", data.revisedPaymentLightClient)}
        {renderField("Amount Miss Match COVID Vishwas", data.amountMissMatchCovidVishwas)}
        {renderField("Finflux Branch", data.finfluxBranch)}
        {renderField("Loan Status", data.loanStatus)}
      </div>
    </div>
  );

  const renderHospicaseFields = () => (
    <div className="space-y-1">
      <h3 className="font-semibold text-lg mb-3">Hospital Claims Details</h3>
      
      <div className="space-y-2">
        <h4 className="font-medium text-base text-blue-600">Basic Information</h4>
        {renderField("Insurer Name", getHospicaseInsurerLabel(data.insurerName))}
        {renderField("Insured Person", data.insuredPerson)}
        {renderField("Days", data.days)}
        {renderField("Bucket", getDpdBucketLabel(data.bucket))}
        {renderField("State", getStateLabel(data.state))}
        {renderField("Branch", getBranchLabel(data.branch))}
        {renderField("Client ID", data.clientId)}
        {renderField("Loan ID", data.loanId)}
        {renderField("Centar Name", data.centarName)}
      </div>

      <Separator />

      <div className="space-y-2">
        <h4 className="font-medium text-base text-blue-600">Personal Information</h4>
        {renderField("Client Name", data.clientName)}
        {renderField("Name of Insured Person", data.nameOfInsuredPerson)}
        {renderField("Client - Spouse", data.clientSpouse)}
        {renderField("Spouse Name", data.spouseName)}
      </div>

      <Separator />

      <div className="space-y-2">
        <h4 className="font-medium text-base text-blue-600">Hospital Information</h4>
        {renderField("Date of Admission", data.dateOfAdmission, "date")}
        {renderField("Date of Discharge", data.dateOfDischarge, "date")}
        {renderField("Days Hospitalized", data.daysHospitalized)}
        {renderField("Claim Amount", data.claimAmount, "currency")}
        {renderField("Policy Start Date", data.policyStartDate, "date")}
        {renderField("Policy Number", data.policyNumber)}
        {renderField("Claim Status", data.claimStatus, "status")}
      </div>

      <Separator />

      <div className="space-y-2">
        <h4 className="font-medium text-base text-blue-600">Payment Information</h4>
        {renderField("Instruction Reference Number", data.instructionReferenceNumber)}
        {renderField("Customer Reference Number", data.customerReferenceNumber)}
        {renderField("NEFT Date", data.neftDate, "date")}
        {renderField("NEFT Amount", data.neftAmount, "currency")}
      </div>

      <Separator />

      <div className="space-y-2">
        <h4 className="font-medium text-base text-blue-600">Documentation & Remarks</h4>
        {renderField("Required Documents", data.requiredDocuments)}
        {renderField("Final Remarks", data.finalRemarks)}
        {renderField("Remark 1", data.remark1)}
        {renderField("ME", data.me)}
        {renderField("Document Up", data.documentUp)}
        {renderField("DOC Bunch+AG2", data.docBunchAg2)}
        {renderField("HN", data.hn)}
        {renderField("Name", data.name)}
        {renderField("Loan Status", data.loanStatus)}
        {renderField("Finflux Branch", data.finfluxBranch)}
        {renderField("Remark", data.remark)}
        {renderField("New Loan Status", data.newLoanStatus)}
        {renderField("MO Justified Days", data.moJustifiedDays)}
      </div>
    </div>
  );

  const renderUserFields = () => (
    <div className="space-y-1">
      <h3 className="font-semibold text-lg mb-3">User Details</h3>
      
      <div className="space-y-2">
        {renderField("Name", data.name)}
        {renderField("Email", data.email)}
        {renderField("Role", data.role)}
        {renderField("Status", data.isActive ? "Active" : "Inactive", "status")}
        {renderField("Created At", data.createdAt, "date")}
        {renderField("Updated At", data.updatedAt, "date")}
      </div>
    </div>
  );

  const getTitle = () => {
    switch (type) {
      case "life-insurance":
        return "Life Insurance Policy Details";
      case "hospicase":
        return "Hospital Claims Details";
      case "user":
        return "User Details";
      default:
        return "Details";
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[80vh] overflow-hidden">
        <DialogHeader>
          <DialogTitle className="flex items-center justify-between">
            {getTitle()}
            <Button variant="ghost" size="icon" onClick={onClose}>
              <X className="h-4 w-4" />
            </Button>
          </DialogTitle>
        </DialogHeader>
        
        <ScrollArea className="max-h-[60vh] pr-4">
          <div className="space-y-4">
            {type === "life-insurance" && renderLifeInsuranceFields()}
            {type === "hospicase" && renderHospicaseFields()}
            {type === "user" && renderUserFields()}
          </div>
        </ScrollArea>
      </DialogContent>
    </Dialog>
  );
}