import { useState, useEffect } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { 
  STATES, 
  BRANCHES, 
  HOSPICASE_INSURERS, 
  LIFE_INSURANCE_INSURERS, 
  INSURED_PERSON_OPTIONS, 
  DECEASED_PERSON_OPTIONS, 
  DPD_BUCKET_OPTIONS, 
  HOSPICASE_CLAIM_STATUSES, 
  LIFE_INSURANCE_CLAIM_STATUSES, 
  HOSPICASE_FINAL_REMARKS, 
  LIFE_INSURANCE_FINAL_REMARKS, 
  ICL_STATUS_OPTIONS,
  RECO_NON_RECO,
  BANK_PASSBOOK,
  ICL_STATUS,
  LOAN_STATUS
} from "@/lib/constants";
import { getAuthState } from "@/lib/auth";

interface AddEditModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (data: any) => void;
  data?: any;
  type: "life-insurance" | "hospicase" | "user";
  mode: "add" | "edit";
}

export function AddEditModal({ 
  isOpen, 
  onClose, 
  onSave, 
  data, 
  type, 
  mode 
}: AddEditModalProps) {
  const { toast } = useToast();
  const [isAutoPopulating, setIsAutoPopulating] = useState(false);
  const [formData, setFormData] = useState({
    // Common fields
    docReceivedDate: "",
    insurerName: "",
    state: "",
    branch: "",
    clientId: "",
    loanId: "",
    clientName: "",
    
    // Hospicase specific fields (new structure)
    branchName: "",
    centreName: "",
    centarName: "",
    nameOfInsuredPerson: "",
    insuredPerson: "",
    spouseName: "",
    clientSpouse: "",
    dateOfAdmission: "",
    dateOfDischarge: "",
    daysAdmitted: "",
    daysHospitalized: "",
    moJustifiedDays: "",
    claimAmount: "",
    loanDisbursementDate: "",
    policyNo: "",
    policyStartDate: "",
    policyNumber: "",
    beneficiaryName: "",
    dpdDays: "",
    dpdBucket: "",
    bankName: "",
    bankAccountNo: "",
    ifscCode: "",
    claimSentDate: "",
    claimStatus: "",
    utrNo: "",
    neftDate: "",
    neftAmount: "",
    requiredDocuments: "",
    remark1: "",
    remark: "",
    finalRemarks: "",
    teamsRemark: "",
    loanStatus: "",
    newLoanStatus: "",
    queryRaisedDate: "",
    recDate: "",
    instructionReferenceNumber: "",
    customerReferenceNumber: "",
    documentUp: "",
    docBunchAg2: "",
    hn: "",
    
    // Life Insurance specific fields (new structure)
    srNo: "",
    recoNonReco: "",
    covidVishwasLoanId: "",
    centerId: "",
    insuranceLoanId: "",
    husbandName: "",
    deceasedPerson: "",
    deceasedPersonName: "",
    age: "",
    deathDate: "",
    dateOfDeath: "",
    causeOfDeath: "",
    loanAmount: "",
    loanName: "",
    fundSource: "",
    loanPurpose: "",
    posAtTimeOfDeath: "",
    posAtTimeOfDeathLight: "",
    clientInsuredAmt: "",
    clientInsuredAmount: "",
    iclCreatedDate: "",
    days: "",
    bucket: "",
    dpdDaysLife: "", // Renamed from days
    dpdBucketLife: "", // Renamed from bucket
    kyc: "",
    bankPassbook: "",
    firstQueryRaiseByInsuranceTeam: "",
    firstQueryIntimationByLmf: "",
    firstResponseFromClient: "",
    firstDocSubmissionByLmf: "",
    secondQueryRaiseByInsuranceTeam: "",
    secondQueryIntimationByLmf: "",
    secondResponseFromClient: "",
    secondDocSubmissionByLmf: "",
    coi: "",
    chequeNeft: "",
    chequeSentDate: "",
    neftLight: "", // Renamed from neftDate
    iclStatus: "",
    insuranceLoanClosedDate: "",
    dateOfInsuranceLoanClosed: "", // Renamed from insuranceLoanClosedDate
    remark2: "",
    remark3: "",
    clientNeftDate: "",
    revisedPaymentLightClient: "",
    me: "",
    amountMissMatchCovidVishwas: "",
    finfluxBranch: "",
    
    // User specific
    name: "",
    email: "",
    password: "",
    role: "",
    isActive: true,
  });

  useEffect(() => {
    if (data) {
      setFormData({
        ...formData,
        // Life insurance comprehensive fields
        srNo: data.srNo || "",
        docReceivedDate: data.docReceivedDate || "",
        insurerName: data.insurerName || "",
        recoNonReco: data.recoNonReco || "",
        state: data.state || "",
        branch: data.branch || "",
        clientId: data.clientId || "",
        loanId: data.loanId || "",
        covidVishwasLoanId: data.covidVishwasLoanId || "",
        centerId: data.centerId || "",
        insuranceLoanId: data.insuranceLoanId || "",
        clientName: data.clientName || data.patientName || "",
        husbandName: data.husbandName || "",
        centreName: data.centreName || "",
        deceasedPerson: data.deceasedPerson || "",
        deceasedPersonName: data.deceasedPersonName || "",
        age: data.age || "",
        deathDate: data.deathDate || "",
        causeOfDeath: data.causeOfDeath || "",
        loanAmount: data.loanAmount || "",
        loanName: data.loanName || "",
        fundSource: data.fundSource || "",
        loanDisbursementDate: data.loanDisbursementDate || "",
        loanPurpose: data.loanPurpose || "",
        posAtTimeOfDeath: data.posAtTimeOfDeath || "",
        clientInsuredAmt: data.clientInsuredAmt || "",
        claimAmount: data.claimAmount || "",
        iclCreatedDate: data.iclCreatedDate || "",
        days: data.days || "",
        bucket: data.bucket || "",
        kyc: data.kyc || "",
        bankPassbook: data.bankPassbook || "",
        claimSentDate: data.claimSentDate || "",
        firstQueryRaiseByInsuranceTeam: data.firstQueryRaiseByInsuranceTeam || "",
        firstQueryIntimationByLmf: data.firstQueryIntimationByLmf || "",
        firstResponseFromClient: data.firstResponseFromClient || "",
        firstDocSubmissionByLmf: data.firstDocSubmissionByLmf || "",
        secondQueryRaiseByInsuranceTeam: data.secondQueryRaiseByInsuranceTeam || "",
        secondQueryIntimationByLmf: data.secondQueryIntimationByLmf || "",
        secondResponseFromClient: data.secondResponseFromClient || "",
        secondDocSubmissionByLmf: data.secondDocSubmissionByLmf || "",
        coi: data.coi || "",
        beneficiaryName: data.beneficiaryName || "",
        bankName: data.bankName || "",
        bankAccountNo: data.bankAccountNo || "",
        ifscCode: data.ifscCode || "",
        chequeNeft: data.chequeNeft || "",
        chequeSentDate: data.chequeSentDate || "",
        neftDate: data.neftDate || "",
        iclStatus: data.iclStatus || "",
        insuranceLoanClosedDate: data.insuranceLoanClosedDate || "",
        claimStatus: data.claimStatus || "",
        remark1: data.remark1 || "",
        remark2: data.remark2 || "",
        remark3: data.remark3 || "",
        clientNeftDate: data.clientNeftDate || "",
        revisedPaymentLightClient: data.revisedPaymentLightClient || "",
        me: data.me || "",
        amountMissMatchCovidVishwas: data.amountMissMatchCovidVishwas || "",
        finfluxBranch: data.finfluxBranch || "",
        loanStatus: data.loanStatus || "",
        
        // Hospicase specific fields
        recDate: data.recDate ? new Date(data.recDate).toISOString().split('T')[0] : "",
        centarName: data.centarName || "",
        nameOfInsuredPerson: data.nameOfInsuredPerson || "",
        clientSpouse: data.clientSpouse || "",
        spouseName: data.spouseName || "",
        dateOfAdmission: data.dateOfAdmission ? new Date(data.dateOfAdmission).toISOString().split('T')[0] : "",
        dateOfDischarge: data.dateOfDischarge ? new Date(data.dateOfDischarge).toISOString().split('T')[0] : "",
        daysHospitalized: data.daysHospitalized || "",
        policyStartDate: data.policyStartDate ? new Date(data.policyStartDate).toISOString().split('T')[0] : "",
        policyNumber: data.policyNumber || "",
        instructionReferenceNumber: data.instructionReferenceNumber || "",
        customerReferenceNumber: data.customerReferenceNumber || "",
        neftAmount: data.neftAmount || "",
        requiredDocuments: data.requiredDocuments || "",
        finalRemarks: data.finalRemarks || "",
        documentUp: data.documentUp || "",
        docBunchAg2: data.docBunchAg2 || "",
        hn: data.hn || "",
        newLoanStatus: data.newLoanStatus || "",
        moJustifiedDays: data.moJustifiedDays || "",
        
        // User specific
        name: data.name || "",
        email: data.email || "",
        password: "",
        role: data.role || "",
        isActive: data.isActive ?? true,
      });
    } else {
      // Reset to default values
      setFormData({
        ...formData,
        srNo: "",
        docReceivedDate: "",
        insurerName: "",
        recoNonReco: "",
        state: "",
        branch: "",
        clientId: "",
        loanId: "",
        covidVishwasLoanId: "",
        centerId: "",
        insuranceLoanId: "",
        clientName: "",
        husbandName: "",
        centreName: "",
        deceasedPerson: "",
        deceasedPersonName: "",
        age: "",
        deathDate: "",
        causeOfDeath: "",
        loanAmount: "",
        loanName: "",
        fundSource: "",
        loanDisbursementDate: "",
        loanPurpose: "",
        posAtTimeOfDeath: "",
        clientInsuredAmt: "",
        claimAmount: "",
        iclCreatedDate: "",
        days: "",
        bucket: "",
        kyc: "",
        bankPassbook: "",
        claimSentDate: "",
        firstQueryRaiseByInsuranceTeam: "",
        firstQueryIntimationByLmf: "",
        firstResponseFromClient: "",
        firstDocSubmissionByLmf: "",
        secondQueryRaiseByInsuranceTeam: "",
        secondQueryIntimationByLmf: "",
        secondResponseFromClient: "",
        secondDocSubmissionByLmf: "",
        coi: "",
        beneficiaryName: "",
        bankName: "",
        bankAccountNo: "",
        ifscCode: "",
        chequeNeft: "",
        chequeSentDate: "",
        neftDate: "",
        iclStatus: "",
        insuranceLoanClosedDate: "",
        claimStatus: "",
        remark1: "",
        remark2: "",
        remark3: "",
        clientNeftDate: "",
        revisedPaymentLightClient: "",
        me: "",
        amountMissMatchCovidVishwas: "",
        finfluxBranch: "",
        loanStatus: "",
        
        // Hospicase specific fields
        recDate: "",
        centarName: "",
        nameOfInsuredPerson: "",
        clientSpouse: "",
        spouseName: "",
        dateOfAdmission: "",
        dateOfDischarge: "",
        daysHospitalized: "",
        policyStartDate: "",
        policyNumber: "",
        instructionReferenceNumber: "",
        customerReferenceNumber: "",
        neftAmount: "",
        requiredDocuments: "",
        finalRemarks: "",
        documentUp: "",
        docBunchAg2: "",
        hn: "",
        newLoanStatus: "",
        moJustifiedDays: "",
        
        // User specific
        name: "",
        email: "",
        password: "",
        role: "",
        isActive: true,
      });
    }
  }, [data, isOpen]);

  // Auto-calculate days hospitalized based on admission and discharge dates
  useEffect(() => {
    if (type === "hospicase" && formData.dateOfAdmission && formData.dateOfDischarge) {
      const admissionDate = new Date(formData.dateOfAdmission);
      const dischargeDate = new Date(formData.dateOfDischarge);
      
      if (admissionDate && dischargeDate && dischargeDate >= admissionDate) {
        const timeDiff = dischargeDate.getTime() - admissionDate.getTime();
        const daysDiff = Math.ceil(timeDiff / (1000 * 3600 * 24)) + 1; // Add 1 to include both admission and discharge days
        
        setFormData(prev => ({
          ...prev,
          daysHospitalized: daysDiff.toString()
        }));
      }
    }
  }, [formData.dateOfAdmission, formData.dateOfDischarge, type]);

  // Function to map master data values to dropdown values
  const mapStateValue = (masterState: string): string => {
    // Find the state in the STATES constant by matching the label
    const state = STATES.find(s => s.label.toLowerCase() === masterState.toLowerCase());
    return state ? state.value : masterState.toLowerCase().replace(/ /g, '_');
  };

  const mapBranchValue = (masterBranch: string): string => {
    // Find the branch in the BRANCHES constant by matching the label
    const branch = BRANCHES.find(b => b.label.toLowerCase() === masterBranch.toLowerCase());
    return branch ? branch.value : masterBranch.toLowerCase().replace(/ /g, '_');
  };



  // Auto-populate from Master Sheet when loanId is entered (and optionally clientId)
  const autoPopulateFromMasterSheet = async (clientId?: string, loanId?: string) => {
    // Both Life Insurance and Hospicase: require only loanId
    const shouldAutoPopulate = (type === "life-insurance" || type === "hospicase") && loanId;
      
    if (!shouldAutoPopulate || mode === "edit") return; // Only auto-populate for new records
    
    setIsAutoPopulating(true);
    try {
      const { token } = getAuthState();
      const queryParams = new URLSearchParams();
      if (loanId) queryParams.append('loanId', loanId);
      if (clientId) queryParams.append('clientId', clientId);
      
      const response = await fetch(`/api/master-sheet/lookup?${queryParams.toString()}`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      
      if (response.ok) {
        const masterData = await response.json();
        console.log("🔴 API Response:", masterData);
        console.log("🔴 Client Name from API:", masterData.clientName);
        
        // Auto-populate common fields based on form type
        if (type === "life-insurance") {
          console.log("🔴 Updating Life Insurance form...");
          
          // Simple direct update with TypeScript bypass
          // @ts-ignore - Temporarily ignore TypeScript errors
          setFormData(prev => {
            const updatedForm = {
              ...prev,
              clientName: masterData.clientName || "",
              state: masterData.state ? mapStateValue(masterData.state) : prev.state,
              branch: masterData.branchName ? mapBranchValue(masterData.branchName) : prev.branch,
              clientId: masterData.clientId || prev.clientId,
              loanId: masterData.loanId || prev.loanId,
              centerId: masterData.centerId || prev.centerId,
              centreName: masterData.centreName || prev.centreName,
            };
            
            console.log("🔴 Updated form data:", updatedForm);
            console.log("🔴 Client name in form:", updatedForm.clientName);
            
            return updatedForm;
          });
        } else if (type === "hospicase") {
          console.log("Updating Hospicase form with client name:", masterData.clientName);
          setFormData(prev => {
            const newData = {
              ...prev,
              state: masterData.state ? mapStateValue(masterData.state) : prev.state,
              branch: masterData.branchName ? mapBranchValue(masterData.branchName) : prev.branch,
              clientId: masterData.clientId || prev.clientId,
              loanId: masterData.loanId || prev.loanId,
              clientName: masterData.clientName || prev.clientName,
              centarName: masterData.centreName || prev.centarName,
              spouseName: masterData.spouseName || prev.spouseName,
            };
            console.log("New Hospicase form data:", newData);
            return newData;
          });
        }
        
        toast({
          title: "Auto-populated",
          description: "Fields have been filled with data from Master Sheet.",
        });
      } else if (response.status === 404) {
        toast({
          title: "No data found",
          description: type === "hospicase" 
            ? "No matching Master Sheet entry found for this Loan ID." 
            : "No matching Master Sheet entry found for this Client ID and Loan ID.",
          variant: "destructive",
        });
      }
    } catch (error) {
      console.error("Auto-population error:", error);
      toast({
        title: "Auto-population failed",
        description: "Unable to fetch data from Master Sheet.",
        variant: "destructive",
      });
    } finally {
      setIsAutoPopulating(false);
    }
  };

  const handleInputChange = (field: string, value: string) => {
    console.log("🔴 handleInputChange called:", field, value);
    
    // @ts-ignore - Temporarily ignore TypeScript errors
    setFormData(prev => ({ ...prev, [field]: value }));
    
    // Trigger auto-population when loanId is entered for both Life Insurance and Hospicase
    if (field === "loanId" && (type === "life-insurance" || type === "hospicase")) {
      console.log("🔴 Loan ID changed to:", value);
      if (value && value.trim()) {
        console.log("🔴 Calling auto-populate function...");
        // Use setTimeout to ensure the state update has completed
        setTimeout(() => {
          autoPopulateFromMasterSheet(undefined, value.trim());
        }, 100);
      }
    }
  };

  const handleStateChange = (stateValue: string) => {
    setFormData(prev => ({
      ...prev,
      state: stateValue,
      branch: "" // Reset branch when state changes
    }));
  };

  // Filter branches based on selected state
  // Special handling: if editing and branch doesn't match state, include the current branch
  const filteredBranches = formData.state 
    ? (() => {
        const stateFilteredBranches = BRANCHES.filter(branch => branch.state === formData.state);
        
        // If editing and current branch doesn't belong to selected state, include it anyway
        if (mode === "edit" && formData.branch) {
          const currentBranch = BRANCHES.find(b => b.value === formData.branch);
          if (currentBranch && !stateFilteredBranches.some(b => b.value === currentBranch.value)) {
            return [...stateFilteredBranches, currentBranch];
          }
        }
        
        return stateFilteredBranches;
      })()
    : BRANCHES;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    // No mandatory field validation - removed as requested

    console.log("Form data before submission:", formData);

    // Prepare data for submission
    const submitData = type === "life-insurance" 
      ? {
          docReceivedDate: formData.docReceivedDate || null,
          insurerName: formData.insurerName || null,
          recoNonReco: formData.recoNonReco || null,
          state: formData.state || null,
          branch: formData.branch || null,
          clientId: formData.clientId || null,
          loanId: formData.loanId || null,
          covidVishwasLoanId: formData.covidVishwasLoanId || null,
          centerId: formData.centerId || null,
          insuranceLoanId: formData.insuranceLoanId || null,
          clientName: formData.clientName || null,
          husbandName: formData.husbandName || null,
          centreName: formData.centreName || null,
          deceasedPerson: formData.deceasedPerson || null,
          deceasedPersonName: formData.deceasedPersonName || null,
          age: formData.age ? parseInt(formData.age) : null,
          deathDate: formData.deathDate || null,
          causeOfDeath: formData.causeOfDeath || null,
          loanAmount: formData.loanAmount ? parseFloat(formData.loanAmount) : null,
          loanName: formData.loanName || null,
          fundSource: formData.fundSource || null,
          loanDisbursementDate: formData.loanDisbursementDate || null,
          loanPurpose: formData.loanPurpose || null,
          posAtTimeOfDeath: formData.posAtTimeOfDeath ? parseFloat(formData.posAtTimeOfDeath) : null,
          clientInsuredAmt: formData.clientInsuredAmt ? parseFloat(formData.clientInsuredAmt) : null,
          claimAmount: formData.claimAmount ? parseFloat(formData.claimAmount) : null,
          iclCreatedDate: formData.iclCreatedDate || null,
          days: formData.days ? parseInt(formData.days) : null,
          bucket: formData.bucket || null,
          kyc: formData.kyc || null,
          bankPassbook: formData.bankPassbook || null,
          claimSentDate: formData.claimSentDate || null,
          firstQueryRaiseByInsuranceTeam: formData.firstQueryRaiseByInsuranceTeam || null,
          firstQueryIntimationByLmf: formData.firstQueryIntimationByLmf || null,
          firstResponseFromClient: formData.firstResponseFromClient || null,
          firstDocSubmissionByLmf: formData.firstDocSubmissionByLmf || null,
          secondQueryRaiseByInsuranceTeam: formData.secondQueryRaiseByInsuranceTeam || null,
          secondQueryIntimationByLmf: formData.secondQueryIntimationByLmf || null,
          secondResponseFromClient: formData.secondResponseFromClient || null,
          secondDocSubmissionByLmf: formData.secondDocSubmissionByLmf || null,
          coi: formData.coi || null,
          beneficiaryName: formData.beneficiaryName || null,
          bankName: formData.bankName || null,
          bankAccountNo: formData.bankAccountNo || null,
          ifscCode: formData.ifscCode || null,
          chequeNeft: formData.chequeNeft || null,
          chequeSentDate: formData.chequeSentDate || null,
          neftDate: formData.neftDate || null,
          iclStatus: formData.iclStatus || null,
          insuranceLoanClosedDate: formData.insuranceLoanClosedDate || null,
          claimStatus: formData.claimStatus || "pending",
          remark1: formData.remark1 || null,
          remark2: formData.remark2 || null,
          remark3: formData.remark3 || null,
          clientNeftDate: formData.clientNeftDate || null,
          revisedPaymentLightClient: formData.revisedPaymentLightClient || null,
          me: formData.me || null,
          amountMissMatchCovidVishwas: formData.amountMissMatchCovidVishwas || null,
          finfluxBranch: formData.finfluxBranch || null,
          loanStatus: formData.loanStatus || null,
        }
      : type === "hospicase" 
      ? {
          insurerName: formData.insurerName || null,
          recDate: formData.recDate || null,
          days: formData.days ? parseInt(formData.days) : null,
          bucket: formData.bucket || null,
          state: formData.state || null,
          branch: formData.branch || null,
          clientId: formData.clientId || null,
          loanId: formData.loanId || null,
          centarName: formData.centarName || null,
          clientName: formData.clientName || null,
          nameOfInsuredPerson: formData.nameOfInsuredPerson || null,
          clientSpouse: formData.clientSpouse || null,
          spouseName: formData.spouseName || null,
          dateOfAdmission: formData.dateOfAdmission || null,
          dateOfDischarge: formData.dateOfDischarge || null,
          daysHospitalized: formData.daysHospitalized ? parseInt(formData.daysHospitalized) : null,
          claimAmount: formData.claimAmount || null,
          policyStartDate: formData.policyStartDate || null,
          policyNumber: formData.policyNumber || null,
          claimStatus: formData.claimStatus || "pending",
          instructionReferenceNumber: formData.instructionReferenceNumber || null,
          customerReferenceNumber: formData.customerReferenceNumber || null,
          neftDate: formData.neftDate || null,
          neftAmount: formData.neftAmount ? parseFloat(formData.neftAmount) : null,
          requiredDocuments: formData.requiredDocuments || null,
          finalRemarks: formData.finalRemarks || null,
          remark1: formData.remark1 || null,
          me: formData.me || null,
          documentUp: formData.documentUp || null,
          docBunchAg2: formData.docBunchAg2 || null,
          hn: formData.hn || null,
          name: formData.name || null,
          loanStatus: formData.loanStatus || null,
          finfluxBranch: formData.finfluxBranch || null,
          remark: formData.remark || null,
          newLoanStatus: formData.newLoanStatus || null,
          moJustifiedDays: formData.moJustifiedDays ? parseInt(formData.moJustifiedDays) : null,
        }
      : {
          name: formData.name,
          email: formData.email,
          role: formData.role,
          isActive: formData.isActive,
          ...(formData.password && { password: formData.password }),
        };

    console.log("Submit data after transformation:", submitData);
    onSave(submitData);
  };

  const title = mode === "add" 
    ? `Add New ${type === "life-insurance" ? "Life Insurance Policy" : type === "hospicase" ? "Hospicase Claim" : "User"}`
    : `Edit ${type === "life-insurance" ? "Policy" : type === "hospicase" ? "Claim" : "User"} ${data?.policyId || data?.claimId || data?.name}`;

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-6xl max-h-[85vh] overflow-hidden flex flex-col">
        <DialogHeader className="flex-shrink-0">
          <DialogTitle>{title}</DialogTitle>
        </DialogHeader>
        
        <div className="flex-1 overflow-y-auto px-1 pb-4">
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid grid-cols-2 gap-4 p-2">
            {type === "life-insurance" ? (
              <>
                <div>
                  <Label htmlFor="docReceivedDate">Doc. Received Date</Label>
                  <Input
                    id="docReceivedDate"
                    type="date"
                    value={formData.docReceivedDate}
                    onChange={(e) => handleInputChange("docReceivedDate", e.target.value)}
                  />
                </div>
                <div>
                  <Label htmlFor="insurerName">Insurer Name</Label>
                  <Input
                    id="insurerName"
                    value={formData.insurerName}
                    onChange={(e) => handleInputChange("insurerName", e.target.value)}
                  />
                </div>
                <div>
                  <Label htmlFor="recoNonReco">Reco/Non Reco</Label>
                  <Select value={formData.recoNonReco} onValueChange={(value) => handleInputChange("recoNonReco", value)}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select Type" />
                    </SelectTrigger>
                    <SelectContent>
                      {RECO_NON_RECO.map(option => (
                        <SelectItem key={option.value} value={option.value}>{option.label}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label htmlFor="state">State</Label>
                  <Select value={formData.state} onValueChange={handleStateChange}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select State" />
                    </SelectTrigger>
                    <SelectContent>
                      {STATES.map(state => (
                        <SelectItem key={state.value} value={state.value}>{state.label}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label htmlFor="branch">Branch</Label>
                  <Select value={formData.branch} onValueChange={(value) => handleInputChange("branch", value)}>
                    <SelectTrigger>
                      <SelectValue placeholder={formData.state ? "Select Branch" : "Select State First"} />
                    </SelectTrigger>
                    <SelectContent>
                      {filteredBranches.map(branch => (
                        <SelectItem key={branch.value} value={branch.value}>{branch.label}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label htmlFor="clientId">
                    Client Id
                    {isAutoPopulating && (
                      <span className="text-blue-500 text-xs ml-2">
                        Auto-populating...
                      </span>
                    )}
                  </Label>
                  <Input
                    id="clientId"
                    type="number"
                    value={formData.clientId}
                    onChange={(e) => handleInputChange("clientId", e.target.value)}
                    onInput={(e) => {
                      const target = e.target as HTMLInputElement;
                      target.value = target.value.replace(/[^0-9]/g, '');
                    }}
                    disabled={isAutoPopulating}
                  />
                </div>
                <div>
                  <Label htmlFor="loanId">
                    Loan ID
                    {mode === "add" && (
                      <span className="text-gray-500 text-xs ml-2">
                        (Enter both Client ID & Loan ID to auto-fill fields)
                      </span>
                    )}
                  </Label>
                  <Input
                    id="loanId"
                    type="number"
                    value={formData.loanId}
                    onChange={(e) => handleInputChange("loanId", e.target.value)}
                    onInput={(e) => {
                      const target = e.target as HTMLInputElement;
                      target.value = target.value.replace(/[^0-9]/g, '');
                    }}
                    disabled={isAutoPopulating}
                  />
                </div>
                <div>
                  <Label htmlFor="covidVishwasLoanId">Covid & Vishwas Loan Id</Label>
                  <Input
                    id="covidVishwasLoanId"
                    value={formData.covidVishwasLoanId}
                    onChange={(e) => handleInputChange("covidVishwasLoanId", e.target.value)}
                  />
                </div>
                <div>
                  <Label htmlFor="centerId">Center ID</Label>
                  <Input
                    id="centerId"
                    type="number"
                    value={formData.centerId}
                    onChange={(e) => handleInputChange("centerId", e.target.value)}
                    onInput={(e) => {
                      const target = e.target as HTMLInputElement;
                      target.value = target.value.replace(/[^0-9]/g, '');
                    }}
                  />
                </div>
                <div>
                  <Label htmlFor="insuranceLoanId">Insurance Loan Id</Label>
                  <Input
                    id="insuranceLoanId"
                    type="number"
                    value={formData.insuranceLoanId}
                    onChange={(e) => handleInputChange("insuranceLoanId", e.target.value)}
                    onInput={(e) => {
                      const target = e.target as HTMLInputElement;
                      target.value = target.value.replace(/[^0-9]/g, '');
                    }}
                  />
                </div>
                <div>
                  <Label htmlFor="clientName">Client Name</Label>
                  <Input
                    id="clientName"
                    value={formData.clientName || ''}
                    onChange={(e) => handleInputChange("clientName", e.target.value)}
                    placeholder="Auto-fills when Loan ID is entered"
                  />
                  <div style={{ fontSize: '10px', color: 'red', marginTop: '2px' }}>
                    Debug: clientName value = "{formData.clientName || 'EMPTY'}"
                  </div>
                </div>
                <div>
                  <Label htmlFor="husbandName">Husband Name</Label>
                  <Input
                    id="husbandName"
                    value={formData.husbandName}
                    onChange={(e) => handleInputChange("husbandName", e.target.value)}
                  />
                </div>
                <div>
                  <Label htmlFor="centreName">Centre Name</Label>
                  <Input
                    id="centreName"
                    value={formData.centreName}
                    onChange={(e) => handleInputChange("centreName", e.target.value)}
                  />
                </div>
                <div>
                  <Label htmlFor="deceasedPerson">Deceased Person</Label>
                  <Input
                    id="deceasedPerson"
                    value={formData.deceasedPerson}
                    onChange={(e) => handleInputChange("deceasedPerson", e.target.value)}
                  />
                </div>
                <div>
                  <Label htmlFor="deceasedPersonName">Deceased Person Name</Label>
                  <Input
                    id="deceasedPersonName"
                    value={formData.deceasedPersonName}
                    onChange={(e) => handleInputChange("deceasedPersonName", e.target.value)}
                  />
                </div>
                <div>
                  <Label htmlFor="age">Age</Label>
                  <Input
                    id="age"
                    type="number"
                    value={formData.age}
                    onChange={(e) => handleInputChange("age", e.target.value)}
                  />
                </div>
                <div>
                  <Label htmlFor="deathDate">Death of Date</Label>
                  <Input
                    id="deathDate"
                    type="date"
                    value={formData.deathDate}
                    onChange={(e) => handleInputChange("deathDate", e.target.value)}
                  />
                </div>
                <div>
                  <Label htmlFor="causeOfDeath">Cause of Death</Label>
                  <Input
                    id="causeOfDeath"
                    value={formData.causeOfDeath}
                    onChange={(e) => handleInputChange("causeOfDeath", e.target.value)}
                  />
                </div>
                <div>
                  <Label htmlFor="loanAmount">Loan Amount</Label>
                  <Input
                    id="loanAmount"
                    type="number"
                    step="0.01"
                    value={formData.loanAmount}
                    onChange={(e) => handleInputChange("loanAmount", e.target.value)}
                  />
                </div>
                <div>
                  <Label htmlFor="loanName">Loan Name</Label>
                  <Input
                    id="loanName"
                    value={formData.loanName}
                    onChange={(e) => handleInputChange("loanName", e.target.value)}
                  />
                </div>
                <div>
                  <Label htmlFor="fundSource">Fund Source</Label>
                  <Input
                    id="fundSource"
                    value={formData.fundSource}
                    onChange={(e) => handleInputChange("fundSource", e.target.value)}
                  />
                </div>
                <div>
                  <Label htmlFor="loanDisbursementDate">Loan Disbursement Date</Label>
                  <Input
                    id="loanDisbursementDate"
                    type="date"
                    value={formData.loanDisbursementDate}
                    onChange={(e) => handleInputChange("loanDisbursementDate", e.target.value)}
                  />
                </div>
                <div>
                  <Label htmlFor="loanPurpose">Loan Purpose</Label>
                  <Input
                    id="loanPurpose"
                    value={formData.loanPurpose}
                    onChange={(e) => handleInputChange("loanPurpose", e.target.value)}
                  />
                </div>
                <div>
                  <Label htmlFor="posAtTimeOfDeath">POS at the time of death (Light)</Label>
                  <Input
                    id="posAtTimeOfDeath"
                    type="number"
                    step="0.01"
                    value={formData.posAtTimeOfDeath}
                    onChange={(e) => handleInputChange("posAtTimeOfDeath", e.target.value)}
                  />
                </div>
                <div>
                  <Label htmlFor="clientInsuredAmt">Client Insured Amt</Label>
                  <Input
                    id="clientInsuredAmt"
                    type="number"
                    step="0.01"
                    value={formData.clientInsuredAmt}
                    onChange={(e) => handleInputChange("clientInsuredAmt", e.target.value)}
                  />
                </div>
                <div>
                  <Label htmlFor="claimAmount">Claim Amount</Label>
                  <Input
                    id="claimAmount"
                    type="number"
                    step="0.01"
                    value={formData.claimAmount}
                    onChange={(e) => handleInputChange("claimAmount", e.target.value)}
                  />
                </div>
                <div>
                  <Label htmlFor="iclCreatedDate">ICL Created Date</Label>
                  <Input
                    id="iclCreatedDate"
                    type="date"
                    value={formData.iclCreatedDate}
                    onChange={(e) => handleInputChange("iclCreatedDate", e.target.value)}
                  />
                </div>
                <div>
                  <Label htmlFor="days">Days</Label>
                  <Input
                    id="days"
                    type="number"
                    value={formData.days}
                    onChange={(e) => handleInputChange("days", e.target.value)}
                  />
                </div>
                <div>
                  <Label htmlFor="bucket">Bucket</Label>
                  <Input
                    id="bucket"
                    value={formData.bucket}
                    onChange={(e) => handleInputChange("bucket", e.target.value)}
                  />
                </div>
                <div>
                  <Label htmlFor="kyc">KYC</Label>
                  <Input
                    id="kyc"
                    value={formData.kyc}
                    onChange={(e) => handleInputChange("kyc", e.target.value)}
                  />
                </div>
                <div>
                  <Label htmlFor="bankPassbook">Bank Passbook</Label>
                  <Select value={formData.bankPassbook} onValueChange={(value) => handleInputChange("bankPassbook", value)}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select" />
                    </SelectTrigger>
                    <SelectContent>
                      {BANK_PASSBOOK.map(option => (
                        <SelectItem key={option.value} value={option.value}>{option.label}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label htmlFor="claimSentDate">Claim Sent Date</Label>
                  <Input
                    id="claimSentDate"
                    type="date"
                    value={formData.claimSentDate}
                    onChange={(e) => handleInputChange("claimSentDate", e.target.value)}
                  />
                </div>
                
                {/* Query/Response Tracking Fields */}
                <div>
                  <Label htmlFor="firstQueryRaiseByInsuranceTeam">1st - Query raise by Insurance Team to LMF</Label>
                  <Input
                    id="firstQueryRaiseByInsuranceTeam"
                    type="date"
                    value={formData.firstQueryRaiseByInsuranceTeam}
                    onChange={(e) => handleInputChange("firstQueryRaiseByInsuranceTeam", e.target.value)}
                    data-testid="input-firstQueryRaiseByInsuranceTeam"
                  />
                </div>
                <div>
                  <Label htmlFor="firstQueryIntimationByLmf">1st - Query Intimation by LMF to Client</Label>
                  <Input
                    id="firstQueryIntimationByLmf"
                    type="date"
                    value={formData.firstQueryIntimationByLmf}
                    onChange={(e) => handleInputChange("firstQueryIntimationByLmf", e.target.value)}
                    data-testid="input-firstQueryIntimationByLmf"
                  />
                </div>
                <div>
                  <Label htmlFor="firstResponseFromClient">1st - Response received from Client to LMF</Label>
                  <Input
                    id="firstResponseFromClient"
                    type="date"
                    value={formData.firstResponseFromClient}
                    onChange={(e) => handleInputChange("firstResponseFromClient", e.target.value)}
                    data-testid="input-firstResponseFromClient"
                  />
                </div>
                <div>
                  <Label htmlFor="firstDocSubmissionByLmf">1st - Document submission by LMF to Insurance Team</Label>
                  <Input
                    id="firstDocSubmissionByLmf"
                    type="date"
                    value={formData.firstDocSubmissionByLmf}
                    onChange={(e) => handleInputChange("firstDocSubmissionByLmf", e.target.value)}
                    data-testid="input-firstDocSubmissionByLmf"
                  />
                </div>
                <div>
                  <Label htmlFor="secondQueryRaiseByInsuranceTeam">2nd - Query raise by Insurance Team to LMF</Label>
                  <Input
                    id="secondQueryRaiseByInsuranceTeam"
                    type="date"
                    value={formData.secondQueryRaiseByInsuranceTeam}
                    onChange={(e) => handleInputChange("secondQueryRaiseByInsuranceTeam", e.target.value)}
                    data-testid="input-secondQueryRaiseByInsuranceTeam"
                  />
                </div>
                <div>
                  <Label htmlFor="secondQueryIntimationByLmf">2nd - Query Intimation by LMF to Client</Label>
                  <Input
                    id="secondQueryIntimationByLmf"
                    type="date"
                    value={formData.secondQueryIntimationByLmf}
                    onChange={(e) => handleInputChange("secondQueryIntimationByLmf", e.target.value)}
                    data-testid="input-secondQueryIntimationByLmf"
                  />
                </div>
                <div>
                  <Label htmlFor="secondResponseFromClient">2nd - Response received from Client to LMF</Label>
                  <Input
                    id="secondResponseFromClient"
                    type="date"
                    value={formData.secondResponseFromClient}
                    onChange={(e) => handleInputChange("secondResponseFromClient", e.target.value)}
                    data-testid="input-secondResponseFromClient"
                  />
                </div>
                <div>
                  <Label htmlFor="secondDocSubmissionByLmf">2nd - Document submission by LMF to Insurance Team</Label>
                  <Input
                    id="secondDocSubmissionByLmf"
                    type="date"
                    value={formData.secondDocSubmissionByLmf}
                    onChange={(e) => handleInputChange("secondDocSubmissionByLmf", e.target.value)}
                    data-testid="input-secondDocSubmissionByLmf"
                  />
                </div>

                <div>
                  <Label htmlFor="coi">COI</Label>
                  <Input
                    id="coi"
                    value={formData.coi}
                    onChange={(e) => handleInputChange("coi", e.target.value)}
                  />
                </div>
                <div>
                  <Label htmlFor="beneficiaryName">Beneficiary Name</Label>
                  <Input
                    id="beneficiaryName"
                    value={formData.beneficiaryName}
                    onChange={(e) => handleInputChange("beneficiaryName", e.target.value)}
                  />
                </div>
                <div>
                  <Label htmlFor="bankName">Bank Name</Label>
                  <Input
                    id="bankName"
                    value={formData.bankName}
                    onChange={(e) => handleInputChange("bankName", e.target.value)}
                  />
                </div>
                <div>
                  <Label htmlFor="bankAccountNo">Bank Account No</Label>
                  <Input
                    id="bankAccountNo"
                    value={formData.bankAccountNo}
                    onChange={(e) => handleInputChange("bankAccountNo", e.target.value)}
                  />
                </div>
                <div>
                  <Label htmlFor="ifscCode">IFSC Code</Label>
                  <Input
                    id="ifscCode"
                    value={formData.ifscCode}
                    onChange={(e) => handleInputChange("ifscCode", e.target.value)}
                  />
                </div>
                <div>
                  <Label htmlFor="chequeNeft">Cheque/NEFT</Label>
                  <Select value={formData.chequeNeft} onValueChange={(value) => handleInputChange("chequeNeft", value)}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select Type" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="cheque">Cheque</SelectItem>
                      <SelectItem value="neft">NEFT</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label htmlFor="chequeSentDate">Cheque Sent Date</Label>
                  <Input
                    id="chequeSentDate"
                    type="date"
                    value={formData.chequeSentDate}
                    onChange={(e) => handleInputChange("chequeSentDate", e.target.value)}
                  />
                </div>
                <div>
                  <Label htmlFor="neftDate">NEFT Date</Label>
                  <Input
                    id="neftDate"
                    type="date"
                    value={formData.neftDate}
                    onChange={(e) => handleInputChange("neftDate", e.target.value)}
                  />
                </div>
                <div>
                  <Label htmlFor="iclStatus">ICL Status</Label>
                  <Select value={formData.iclStatus} onValueChange={(value) => handleInputChange("iclStatus", value)}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select Status" />
                    </SelectTrigger>
                    <SelectContent>
                      {ICL_STATUS.map(option => (
                        <SelectItem key={option.value} value={option.value}>{option.label}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label htmlFor="insuranceLoanClosedDate">Insurance Loan Closed Date</Label>
                  <Input
                    id="insuranceLoanClosedDate"
                    type="date"
                    value={formData.insuranceLoanClosedDate}
                    onChange={(e) => handleInputChange("insuranceLoanClosedDate", e.target.value)}
                  />
                </div>
                <div>
                  <Label htmlFor="claimStatus">Claim Status</Label>
                  <Select value={formData.claimStatus} onValueChange={(value) => handleInputChange("claimStatus", value)}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select Status" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="pending">Pending</SelectItem>
                      <SelectItem value="approved">Approved</SelectItem>
                      <SelectItem value="settled">Settled</SelectItem>
                      <SelectItem value="rejected">Rejected</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="col-span-2">
                  <Label htmlFor="remark1">Remark 1</Label>
                  <Input
                    id="remark1"
                    value={formData.remark1}
                    onChange={(e) => handleInputChange("remark1", e.target.value)}
                  />
                </div>
                <div>
                  <Label htmlFor="remark2">Final Remarks</Label>
                  <Select value={formData.remark2} onValueChange={(value) => handleInputChange("remark2", value)}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select Final Remarks" />
                    </SelectTrigger>
                    <SelectContent>
                      {LIFE_INSURANCE_FINAL_REMARKS.map(remark => (
                        <SelectItem key={remark.value} value={remark.value}>{remark.label}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label htmlFor="remark3">Team's Remark</Label>
                  <Input
                    id="remark3"
                    value={formData.remark3}
                    onChange={(e) => handleInputChange("remark3", e.target.value)}
                  />
                </div>
                <div>
                  <Label htmlFor="clientNeftDate">Client NEFT Date</Label>
                  <Input
                    id="clientNeftDate"
                    type="date"
                    value={formData.clientNeftDate}
                    onChange={(e) => handleInputChange("clientNeftDate", e.target.value)}
                  />
                </div>
                <div>
                  <Label htmlFor="revisedPaymentLightClient">REVISED PAYMENT LIGHT & Client</Label>
                  <Input
                    id="revisedPaymentLightClient"
                    value={formData.revisedPaymentLightClient}
                    onChange={(e) => handleInputChange("revisedPaymentLightClient", e.target.value)}
                  />
                </div>
                <div>
                  <Label htmlFor="me">ME</Label>
                  <Input
                    id="me"
                    value={formData.me}
                    onChange={(e) => handleInputChange("me", e.target.value)}
                  />
                </div>
                <div>
                  <Label htmlFor="amountMissMatchCovidVishwas">Amount Miss Match of Covid & Vishwas</Label>
                  <Input
                    id="amountMissMatchCovidVishwas"
                    value={formData.amountMissMatchCovidVishwas}
                    onChange={(e) => handleInputChange("amountMissMatchCovidVishwas", e.target.value)}
                  />
                </div>
                <div>
                  <Label htmlFor="finfluxBranch">Finflux Branch</Label>
                  <Input
                    id="finfluxBranch"
                    value={formData.finfluxBranch}
                    onChange={(e) => handleInputChange("finfluxBranch", e.target.value)}
                  />
                </div>
                <div>
                  <Label htmlFor="loanStatus">Loan Status</Label>
                  <Select value={formData.loanStatus} onValueChange={(value) => handleInputChange("loanStatus", value)}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select Status" />
                    </SelectTrigger>
                    <SelectContent>
                      {LOAN_STATUS.map(option => (
                        <SelectItem key={option.value} value={option.value}>{option.label}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </>
            ) : type === "user" ? (
              <>
                <div>
                  <Label htmlFor="name">Name</Label>
                  <Input
                    id="name"
                    value={formData.name}
                    onChange={(e) => handleInputChange("name", e.target.value)}
                  />
                </div>
                <div>
                  <Label htmlFor="email">Email</Label>
                  <Input
                    id="email"
                    type="email"
                    value={formData.email}
                    onChange={(e) => handleInputChange("email", e.target.value)}
                  />
                </div>
                <div>
                  <Label htmlFor="password">{mode === "add" ? "Password" : "New Password (leave blank to keep current)"}</Label>
                  <Input
                    id="password"
                    type="password"
                    value={formData.password}
                    onChange={(e) => handleInputChange("password", e.target.value)}
                  />
                </div>
                <div>
                  <Label htmlFor="role">Role</Label>
                  <Select value={formData.role} onValueChange={(value) => handleInputChange("role", value)}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select Role" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="admin">Admin</SelectItem>
                      <SelectItem value="manager">Manager</SelectItem>
                      <SelectItem value="data_entry">Data Entry</SelectItem>
                      <SelectItem value="viewer">Viewer</SelectItem>
                      <SelectItem value="auditor">Auditor</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label htmlFor="isActive">Status</Label>
                  <Select value={formData.isActive ? "active" : "inactive"} onValueChange={(value) => setFormData({ ...formData, isActive: value === "active" })}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select Status" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="active">Active</SelectItem>
                      <SelectItem value="inactive">Inactive</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </>
            ) : (
              <>
                <div>
                  <Label htmlFor="insurerName">Insurer Name</Label>
                  <Input
                    id="insurerName"
                    value={formData.insurerName}
                    onChange={(e) => handleInputChange("insurerName", e.target.value)}
                  />
                </div>
                <div>
                  <Label htmlFor="recDate">Rec Date</Label>
                  <Input
                    id="recDate"
                    type="date"
                    value={formData.recDate}
                    onChange={(e) => handleInputChange("recDate", e.target.value)}
                  />
                </div>
                <div>
                  <Label htmlFor="days">Days</Label>
                  <Input
                    id="days"
                    type="number"
                    value={formData.days}
                    onChange={(e) => handleInputChange("days", e.target.value)}
                  />
                </div>
                <div>
                  <Label htmlFor="bucket">Bucket</Label>
                  <Input
                    id="bucket"
                    value={formData.bucket}
                    onChange={(e) => handleInputChange("bucket", e.target.value)}
                  />
                </div>
                <div>
                  <Label htmlFor="state">State</Label>
                  <Select value={formData.state} onValueChange={handleStateChange}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select State" />
                    </SelectTrigger>
                    <SelectContent>
                      {STATES.map(state => (
                        <SelectItem key={state.value} value={state.value}>{state.label}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label htmlFor="branch">Branch</Label>
                  <Select value={formData.branch} onValueChange={(value) => handleInputChange("branch", value)}>
                    <SelectTrigger>
                      <SelectValue placeholder={formData.state ? "Select Branch" : "Select State First"} />
                    </SelectTrigger>
                    <SelectContent>
                      {filteredBranches.map(branch => (
                        <SelectItem key={branch.value} value={branch.value}>{branch.label}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label htmlFor="clientId">
                    Client ID
                    {isAutoPopulating && (
                      <span className="text-blue-500 text-xs ml-2">
                        Auto-populating...
                      </span>
                    )}
                  </Label>
                  <Input
                    id="clientId"
                    value={formData.clientId}
                    onChange={(e) => {
                      const value = e.target.value.replace(/[^0-9]/g, '');
                      handleInputChange("clientId", value);
                    }}
                    disabled={isAutoPopulating}
                  />
                </div>
                <div>
                  <Label htmlFor="loanId">
                    Loan ID
                    {mode === "add" && (
                      <span className="text-gray-500 text-xs ml-2">
                        (Enter both Client ID & Loan ID to auto-fill fields)
                      </span>
                    )}
                  </Label>
                  <Input
                    id="loanId"
                    value={formData.loanId}
                    onChange={(e) => {
                      const value = e.target.value.replace(/[^0-9]/g, '');
                      handleInputChange("loanId", value);
                    }}
                    disabled={isAutoPopulating}
                  />
                </div>
                <div>
                  <Label htmlFor="centarName">Centar Name</Label>
                  <Input
                    id="centarName"
                    value={formData.centarName}
                    onChange={(e) => handleInputChange("centarName", e.target.value)}
                  />
                </div>
                <div>
                  <Label htmlFor="clientName">Client Name</Label>
                  <Input
                    id="clientName"
                    value={formData.clientName}
                    onChange={(e) => handleInputChange("clientName", e.target.value)}
                  />
                </div>
                <div>
                  <Label htmlFor="nameOfInsuredPerson">Name of Insured Person</Label>
                  <Input
                    id="nameOfInsuredPerson"
                    value={formData.nameOfInsuredPerson}
                    onChange={(e) => handleInputChange("nameOfInsuredPerson", e.target.value)}
                  />
                </div>
                <div>
                  <Label htmlFor="clientSpouse">Client - Spouse</Label>
                  <Input
                    id="clientSpouse"
                    value={formData.clientSpouse}
                    onChange={(e) => handleInputChange("clientSpouse", e.target.value)}
                  />
                </div>
                <div>
                  <Label htmlFor="spouseName">Spouse Name</Label>
                  <Input
                    id="spouseName"
                    value={formData.spouseName}
                    onChange={(e) => handleInputChange("spouseName", e.target.value)}
                  />
                </div>
                <div>
                  <Label htmlFor="dateOfAdmission">Date of Admission</Label>
                  <Input
                    id="dateOfAdmission"
                    type="date"
                    value={formData.dateOfAdmission}
                    onChange={(e) => handleInputChange("dateOfAdmission", e.target.value)}
                  />
                </div>
                <div>
                  <Label htmlFor="dateOfDischarge">Date of Discharge</Label>
                  <Input
                    id="dateOfDischarge"
                    type="date"
                    value={formData.dateOfDischarge}
                    onChange={(e) => handleInputChange("dateOfDischarge", e.target.value)}
                  />
                </div>
                <div>
                  <Label htmlFor="daysHospitalized">Days</Label>
                  <Input
                    id="daysHospitalized"
                    type="number"
                    value={formData.daysHospitalized}
                    onChange={(e) => handleInputChange("daysHospitalized", e.target.value)}
                  />
                </div>
                <div>
                  <Label htmlFor="claimAmount">Claim Amount *</Label>
                  <Input
                    id="claimAmount"
                    type="number"
                    step="0.01"
                    value={formData.claimAmount}
                    onChange={(e) => handleInputChange("claimAmount", e.target.value)}
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="policyStartDate">Policy Start Date-Enrolment Date</Label>
                  <Input
                    id="policyStartDate"
                    type="date"
                    value={formData.policyStartDate}
                    onChange={(e) => handleInputChange("policyStartDate", e.target.value)}
                  />
                </div>
                <div>
                  <Label htmlFor="policyNumber">Policy No. *</Label>
                  <Input
                    id="policyNumber"
                    value={formData.policyNumber}
                    onChange={(e) => handleInputChange("policyNumber", e.target.value)}
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="claimStatus">Claim Status *</Label>
                  <Select value={formData.claimStatus} onValueChange={(value) => handleInputChange("claimStatus", value)}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select Status" />
                    </SelectTrigger>
                    <SelectContent>
                      {HOSPICASE_CLAIM_STATUSES.map((status) => (
                        <SelectItem key={status.value} value={status.value}>
                          {status.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label htmlFor="instructionReferenceNumber">Instruction Reference Number</Label>
                  <Input
                    id="instructionReferenceNumber"
                    value={formData.instructionReferenceNumber}
                    onChange={(e) => handleInputChange("instructionReferenceNumber", e.target.value)}
                  />
                </div>
                <div>
                  <Label htmlFor="customerReferenceNumber">Customer Reference Number</Label>
                  <Input
                    id="customerReferenceNumber"
                    value={formData.customerReferenceNumber}
                    onChange={(e) => handleInputChange("customerReferenceNumber", e.target.value)}
                  />
                </div>
                <div>
                  <Label htmlFor="neftDate">NEFT Date</Label>
                  <Input
                    id="neftDate"
                    type="date"
                    value={formData.neftDate}
                    onChange={(e) => handleInputChange("neftDate", e.target.value)}
                  />
                </div>
                <div>
                  <Label htmlFor="neftAmount">Amount</Label>
                  <Input
                    id="neftAmount"
                    type="number"
                    step="0.01"
                    value={formData.neftAmount}
                    onChange={(e) => handleInputChange("neftAmount", e.target.value)}
                  />
                </div>
                <div>
                  <Label htmlFor="requiredDocuments">Required Documents</Label>
                  <Input
                    id="requiredDocuments"
                    value={formData.requiredDocuments}
                    onChange={(e) => handleInputChange("requiredDocuments", e.target.value)}
                  />
                </div>
                <div>
                  <Label htmlFor="finalRemarks">Final remarks</Label>
                  <Input
                    id="finalRemarks"
                    value={formData.finalRemarks}
                    onChange={(e) => handleInputChange("finalRemarks", e.target.value)}
                  />
                </div>
                <div>
                  <Label htmlFor="remark1">Remark1</Label>
                  <Input
                    id="remark1"
                    value={formData.remark1}
                    onChange={(e) => handleInputChange("remark1", e.target.value)}
                  />
                </div>
                <div>
                  <Label htmlFor="me">ME</Label>
                  <Input
                    id="me"
                    value={formData.me}
                    onChange={(e) => handleInputChange("me", e.target.value)}
                  />
                </div>
                <div>
                  <Label htmlFor="documentUp">Document UP</Label>
                  <Input
                    id="documentUp"
                    value={formData.documentUp}
                    onChange={(e) => handleInputChange("documentUp", e.target.value)}
                  />
                </div>
                <div>
                  <Label htmlFor="docBunchAg2">DOC Bunch+AG2</Label>
                  <Input
                    id="docBunchAg2"
                    value={formData.docBunchAg2}
                    onChange={(e) => handleInputChange("docBunchAg2", e.target.value)}
                  />
                </div>
                <div>
                  <Label htmlFor="hn">hn</Label>
                  <Input
                    id="hn"
                    value={formData.hn}
                    onChange={(e) => handleInputChange("hn", e.target.value)}
                  />
                </div>
                <div>
                  <Label htmlFor="name">Name</Label>
                  <Input
                    id="name"
                    value={formData.name}
                    onChange={(e) => handleInputChange("name", e.target.value)}
                  />
                </div>
                <div>
                  <Label htmlFor="loanStatus">Loan Status</Label>
                  <Select value={formData.loanStatus} onValueChange={(value) => handleInputChange("loanStatus", value)}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select Status" />
                    </SelectTrigger>
                    <SelectContent>
                      {LOAN_STATUS.map(status => (
                        <SelectItem key={status.value} value={status.value}>{status.label}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label htmlFor="finfluxBranch">Finflux Branch</Label>
                  <Input
                    id="finfluxBranch"
                    value={formData.finfluxBranch}
                    onChange={(e) => handleInputChange("finfluxBranch", e.target.value)}
                  />
                </div>
                <div>
                  <Label htmlFor="remark">Remark</Label>
                  <Input
                    id="remark"
                    value={formData.remark}
                    onChange={(e) => handleInputChange("remark", e.target.value)}
                  />
                </div>
                <div>
                  <Label htmlFor="newLoanStatus">New Loan Status</Label>
                  <Select value={formData.newLoanStatus} onValueChange={(value) => handleInputChange("newLoanStatus", value)}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select Status" />
                    </SelectTrigger>
                    <SelectContent>
                      {LOAN_STATUS.map(status => (
                        <SelectItem key={status.value} value={status.value}>{status.label}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label htmlFor="moJustifiedDays">MO (Justified Days)</Label>
                  <Input
                    id="moJustifiedDays"
                    type="number"
                    value={formData.moJustifiedDays}
                    onChange={(e) => handleInputChange("moJustifiedDays", e.target.value)}
                  />
                </div>
              </>
            )}
          </div>
          

          
          <div className="audit-log">
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
              <span className="font-medium">Audit Info:</span>
              This action will be logged with your user ID and timestamp.
            </div>
          </div>
          </form>
        </div>
        
        <DialogFooter className="flex-shrink-0">
          <Button type="button" variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" onClick={handleSubmit}>
            {mode === "add" ? "Create" : "Update"} {type === "life-insurance" ? "Policy" : type === "hospicase" ? "Claim" : "User"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
