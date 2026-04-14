import { useState, useEffect } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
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
  ICL_STATUS_OPTIONS 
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

export function NewAddEditModal({ 
  isOpen, 
  onClose, 
  onSave, 
  data, 
  type, 
  mode 
}: AddEditModalProps) {
  const { toast } = useToast();
  const [isAutoPopulating, setIsAutoPopulating] = useState(false);
  
  // Initialize form data with the exact fields specified in the document
  const [formData, setFormData] = useState({
    // All form fields with default empty values to prevent controlled/uncontrolled warnings
    docReceivedDate: "",
    insurerName: "",
    state: "",
    branch: "",
    branchName: "",
    clientId: "",
    loanId: "",
    centarName: "",
    centreName: "",
    clientName: "",
    nameOfInsuredPerson: "",
    insuredPerson: "",
    clientSpouse: "",
    spouseName: "",
    dateOfAdmission: "",
    dateOfDischarge: "",
    daysAdmitted: "",
    policyNumber: "",
    policyNo: "",
    claimAmount: "",
    loanDisbursementDate: "",
    loanAmount: "",
    clientNeftAmount: "",
    neftAmount: "",
    neftDate: "",
    beneficiaryName: "",
    dpdDays: "",
    dpdBucket: "",
    bankName: "",
    bankAccountNo: "",
    ifscCode: "",
    claimSentDate: "",
    firstQueryRaiseByInsuranceTeam: "",
    firstQueryRaiseByInsuranceTeamDate: "",
    firstQueryIntimationByLmf: "",
    firstQueryIntimationByLmfDate: "",
    firstResponseFromClient: "",
    firstResponseFromClientDate: "",
    firstDocSubmissionByLmf: "",
    firstDocSubmissionByLmfDate: "",
    secondQueryRaiseByInsuranceTeam: "",
    secondQueryRaiseByInsuranceTeamDate: "",
    secondQueryIntimationByLmf: "",
    secondQueryIntimationByLmfDate: "",
    secondResponseFromClient: "",
    secondResponseFromClientDate: "",
    secondDocSubmissionByLmf: "",
    secondDocSubmissionByLmfDate: "",
    claimStatus: "",
    utrNo: "",
    requiredDocuments: "",
    remark1: "",
    finalRemarks: "",
    teamsRemark: "",
    loanStatus: "",
    queryRaisedDate: "",
    responseFromClient: "",
    responseFromClientDate: "",
    docSubmissionByLmf: "",
    docSubmissionByLmfDate: "",
    moJustifiedDays: "",
    centerId: "",
    insuranceLoanId: "",
    deceasedPerson: "",
    deceasedPersonName: "",
    age: "",
    dateOfDeath: "",
    loanName: "",
    fundSource: "",
    loanPurpose: "",
    posAtTimeOfDeathLight: "",
    clientInsuredAmount: "",
    iclCreatedDate: "",
    dpdDaysLife: "",
    dpdBucketLife: "",
    dateOfClaimSent: "",
    policyType: "",
    sumAssured: "",
    premiumAmount: "",
    maturityDate: "",
    nomineeDetails: "",
    coi: "",
    neftLight: "",
    iclStatus: "",
    dateOfInsuranceLoanClosed: "",
    clientNeftDate: "",
    name: "",
    email: "",
    password: "",
    role: "",
    isActive: true,
  });

  // Populate form data when editing
  useEffect(() => {
    if (mode === "edit" && data && isOpen) {
      // Create a safe date formatter
      const formatDate = (dateValue: any) => {
        if (!dateValue) return "";
        try {
          const date = new Date(dateValue);
          return isNaN(date.getTime()) ? "" : date.toISOString().split('T')[0];
        } catch (e) {
          return "";
        }
      };

      // Create a safe string converter
      const toString = (value: any) => {
        if (value === null || value === undefined) return "";
        return String(value);
      };

      setFormData({
        // Initialize with default empty values first to ensure all fields are defined
        docReceivedDate: "",
        insurerName: "",
        state: "",
        branch: "",
        branchName: "",
        clientId: "",
        loanId: "",
        centarName: "",
        centreName: "",
        clientName: "",
        nameOfInsuredPerson: "",
        insuredPerson: "",
        clientSpouse: "",
        spouseName: "",
        dateOfAdmission: "",
        dateOfDischarge: "",
        daysAdmitted: "",
        policyNumber: "",
        policyNo: "",
        claimAmount: "",
        loanDisbursementDate: "",
        loanAmount: "",
        clientNeftAmount: "",
        neftAmount: "",
        neftDate: "",
        beneficiaryName: "",
        dpdDays: "",
        dpdBucket: "",
        bankName: "",
        bankAccountNo: "",
        ifscCode: "",
        claimSentDate: "",
        firstQueryRaiseByInsuranceTeam: "",
        firstQueryRaiseByInsuranceTeamDate: "",
        firstQueryIntimationByLmf: "",
        firstQueryIntimationByLmfDate: "",
        firstResponseFromClient: "",
        firstResponseFromClientDate: "",
        firstDocSubmissionByLmf: "",
        firstDocSubmissionByLmfDate: "",
        secondQueryRaiseByInsuranceTeam: "",
        secondQueryRaiseByInsuranceTeamDate: "",
        secondQueryIntimationByLmf: "",
        secondQueryIntimationByLmfDate: "",
        secondResponseFromClient: "",
        secondResponseFromClientDate: "",
        secondDocSubmissionByLmf: "",
        secondDocSubmissionByLmfDate: "",
        claimStatus: "",
        utrNo: "",
        requiredDocuments: "",
        remark1: "",
        finalRemarks: "",
        teamsRemark: "",
        loanStatus: "",
        queryRaisedDate: "",
        responseFromClient: "",
        responseFromClientDate: "",
        docSubmissionByLmf: "",
        docSubmissionByLmfDate: "",
        moJustifiedDays: "",
        centerId: "",
        insuranceLoanId: "",
        deceasedPerson: "",
        deceasedPersonName: "",
        age: "",
        dateOfDeath: "",
        loanName: "",
        fundSource: "",
        loanPurpose: "",
        posAtTimeOfDeathLight: "",
        clientInsuredAmount: "",
        iclCreatedDate: "",
        dpdDaysLife: "",
        dpdBucketLife: "",
        dateOfClaimSent: "",
        policyType: "",
        sumAssured: "",
        premiumAmount: "",
        maturityDate: "",
        nomineeDetails: "",
        coi: "",
        neftLight: "",
        iclStatus: "",
        dateOfInsuranceLoanClosed: "",
        clientNeftDate: "",
        name: "",
        email: "",
        password: "",
        role: "",
        isActive: true,
        
        // Then override with actual data values, properly formatted
        // Date fields (only override if different from defaults)
        ...(data.docReceivedDate && { docReceivedDate: formatDate(data.docReceivedDate) }),
        ...(data.recDate && { docReceivedDate: formatDate(data.recDate) }), // Hospicase uses recDate
        ...(data.dateOfAdmission && { dateOfAdmission: formatDate(data.dateOfAdmission) }),
        ...(data.dateOfDischarge && { dateOfDischarge: formatDate(data.dateOfDischarge) }),
        ...(data.loanDisbursementDate && { loanDisbursementDate: formatDate(data.loanDisbursementDate) }),
        ...(data.policyStartDate && { loanDisbursementDate: formatDate(data.policyStartDate) }), // Hospicase uses policyStartDate
        ...(data.dateOfInsuranceLoanClosed && { dateOfInsuranceLoanClosed: formatDate(data.dateOfInsuranceLoanClosed) }),
        ...(data.insuranceLoanClosedDate && { dateOfInsuranceLoanClosed: formatDate(data.insuranceLoanClosedDate) }), // Life insurance field
        ...(data.clientNeftDate && { clientNeftDate: formatDate(data.clientNeftDate) }),
        ...(data.maturityDate && { maturityDate: formatDate(data.maturityDate) }),
        ...(data.neftDate && { neftDate: formatDate(data.neftDate) }),
        
        // Life Insurance specific date fields
        ...(data.deathDate && { dateOfDeath: formatDate(data.deathDate) }),
        ...(data.iclCreatedDate && { iclCreatedDate: formatDate(data.iclCreatedDate) }),
        ...(data.claimSentDate && { claimSentDate: formatDate(data.claimSentDate) }),
        ...(data.claimSentDate && { dateOfClaimSent: formatDate(data.claimSentDate) }), // Life insurance uses dateOfClaimSent
        ...(data.chequeSentDate && { chequeSentDate: formatDate(data.chequeSentDate) }),
        ...(data.neftDate && { neftLight: formatDate(data.neftDate) }), // Map neftDate to neftLight field
        
        // Query/Response tracking date fields for both modules
        ...(data.firstQueryRaiseByInsuranceTeamDate && { firstQueryRaiseByInsuranceTeamDate: formatDate(data.firstQueryRaiseByInsuranceTeamDate) }),
        ...(data.firstQueryIntimationByLmfDate && { firstQueryIntimationByLmfDate: formatDate(data.firstQueryIntimationByLmfDate) }),
        ...(data.firstResponseFromClientDate && { firstResponseFromClientDate: formatDate(data.firstResponseFromClientDate) }),
        ...(data.firstDocSubmissionByLmfDate && { firstDocSubmissionByLmfDate: formatDate(data.firstDocSubmissionByLmfDate) }),
        ...(data.secondQueryRaiseByInsuranceTeamDate && { secondQueryRaiseByInsuranceTeamDate: formatDate(data.secondQueryRaiseByInsuranceTeamDate) }),
        ...(data.secondQueryIntimationByLmfDate && { secondQueryIntimationByLmfDate: formatDate(data.secondQueryIntimationByLmfDate) }),
        ...(data.secondResponseFromClientDate && { secondResponseFromClientDate: formatDate(data.secondResponseFromClientDate) }),
        ...(data.secondDocSubmissionByLmfDate && { secondDocSubmissionByLmfDate: formatDate(data.secondDocSubmissionByLmfDate) }),
        
        // Legacy date field mappings for backward compatibility
        ...(data.responseFromClientDate && { responseFromClientDate: formatDate(data.responseFromClientDate) }),
        ...(data.docSubmissionByLmfDate && { docSubmissionByLmfDate: formatDate(data.docSubmissionByLmfDate) }),
        
        // Hospicase specific date fields
        ...(data.claimSentDate && { claimSentDate: formatDate(data.claimSentDate) }), // Use actual claimSentDate
        ...(data.queryRaisedDate && { queryRaisedDate: formatDate(data.queryRaisedDate) }), // Use actual queryRaisedDate
        
        // Numeric fields converted to strings (only override if they exist)
        ...(data.claimAmount && { claimAmount: toString(data.claimAmount) }),
        ...(data.loanAmount && { loanAmount: toString(data.loanAmount) }),
        ...(data.clientNeftAmount && { clientNeftAmount: toString(data.clientNeftAmount) }),
        ...(data.neftAmount && { neftAmount: toString(data.neftAmount) }),
        ...(data.sumAssured && { sumAssured: toString(data.sumAssured) }),
        ...(data.premiumAmount && { premiumAmount: toString(data.premiumAmount) }),
        ...(data.moJustifiedDays && { moJustifiedDays: toString(data.moJustifiedDays) }),
        // Life Insurance specific numeric fields
        ...(data.posAtTimeOfDeath && { posAtTimeOfDeathLight: toString(data.posAtTimeOfDeath) }),
        ...(data.clientInsuredAmt && { clientInsuredAmount: toString(data.clientInsuredAmt) }),
        
        // String fields (only override if they exist)
        ...(data.insurerName && { insurerName: toString(data.insurerName) }),
        ...(data.state && { state: toString(data.state) }),
        ...(data.branch && { branch: toString(data.branch) }),
        ...(data.clientId && { clientId: toString(data.clientId) }),
        ...(data.loanId && { loanId: toString(data.loanId) }),
        ...(data.centarName && { centarName: toString(data.centarName) }),
        ...(data.centreName && { centreName: toString(data.centreName) }),
        ...(data.clientName && { clientName: toString(data.clientName) }),
        ...(data.nameOfInsuredPerson && { nameOfInsuredPerson: toString(data.nameOfInsuredPerson) }),
        ...(data.clientSpouse && { clientSpouse: toString(data.clientSpouse) }),
        ...(data.spouseName && { spouseName: toString(data.spouseName) }),
        ...(data.policyNumber && { policyNumber: toString(data.policyNumber) }),
        ...(data.branchName && { branchName: toString(data.branchName) }),
        ...(data.beneficiaryName && { beneficiaryName: toString(data.beneficiaryName) }),
        ...(data.bankName && { bankName: toString(data.bankName) }),
        ...(data.bankAccountNo && { bankAccountNo: toString(data.bankAccountNo) }),
        ...(data.ifscCode && { ifscCode: toString(data.ifscCode) }),
        ...(data.claimStatus && { claimStatus: toString(data.claimStatus) }),
        ...(data.remark1 && { remark1: toString(data.remark1) }),
        ...(data.remark2 && { finalRemarks: toString(data.remark2) }), // Life insurance remark2 -> finalRemarks
        ...(data.remark3 && { teamsRemark: toString(data.remark3) }), // Life insurance remark3 -> teamsRemark
        ...(data.finalRemarks && { finalRemarks: toString(data.finalRemarks) }), // Hospicase finalRemarks
        ...(data.remark && { teamsRemark: toString(data.remark) }), // Hospicase uses 'remark' field
        ...(data.loanStatus && { loanStatus: toString(data.loanStatus) }),
        ...(data.policyType && { policyType: toString(data.policyType) }),
        ...(data.nomineeDetails && { nomineeDetails: toString(data.nomineeDetails) }),
        ...(data.coi && { coi: toString(data.coi) }),
        ...(data.neftLight && { neftLight: toString(data.neftLight) }),
        ...(data.iclStatus && { iclStatus: toString(data.iclStatus) }),
        ...(data.name && { name: toString(data.name) }),
        ...(data.email && { email: toString(data.email) }),
        ...(data.role && { role: toString(data.role) }),
        
        // Life Insurance specific fields
        ...(data.husbandName && { spouseName: toString(data.husbandName) }), // Life insurance uses husbandName
        ...(data.deceasedPerson && { deceasedPerson: toString(data.deceasedPerson) }),
        ...(data.deceasedPersonName && { deceasedPersonName: toString(data.deceasedPersonName) }),
        ...(data.age && { age: toString(data.age) }),
        ...(data.loanName && { loanName: toString(data.loanName) }),
        ...(data.fundSource && { fundSource: toString(data.fundSource) }),
        ...(data.loanPurpose && { loanPurpose: toString(data.loanPurpose) }),
        ...(data.days && { dpdDaysLife: toString(data.days) }), // Map DPD days
        ...(data.bucket && { dpdBucketLife: toString(data.bucket) }), // Map DPD bucket
        ...(data.centerId && { centerId: toString(data.centerId) }),
        ...(data.insuranceLoanId && { insuranceLoanId: toString(data.insuranceLoanId) }),
        
        // Query/Response tracking text fields - always include to prevent data loss
        ...{firstQueryRaiseByInsuranceTeam: data.firstQueryRaiseByInsuranceTeam ? toString(data.firstQueryRaiseByInsuranceTeam) : ""},
        ...{firstQueryIntimationByLmf: data.firstQueryIntimationByLmf ? toString(data.firstQueryIntimationByLmf) : ""},
        ...{firstResponseFromClient: data.firstResponseFromClient ? toString(data.firstResponseFromClient) : ""},
        ...{firstDocSubmissionByLmf: data.firstDocSubmissionByLmf ? toString(data.firstDocSubmissionByLmf) : ""},
        ...{secondQueryRaiseByInsuranceTeam: data.secondQueryRaiseByInsuranceTeam ? toString(data.secondQueryRaiseByInsuranceTeam) : ""},
        ...{secondQueryIntimationByLmf: data.secondQueryIntimationByLmf ? toString(data.secondQueryIntimationByLmf) : ""},
        ...{secondResponseFromClient: data.secondResponseFromClient ? toString(data.secondResponseFromClient) : ""},
        ...{secondDocSubmissionByLmf: data.secondDocSubmissionByLmf ? toString(data.secondDocSubmissionByLmf) : ""},
        
        // Hospicase specific fields
        ...(data.daysHospitalized && { daysAdmitted: toString(data.daysHospitalized) }),
        ...(data.utrNo && { utrNo: toString(data.utrNo) }),
        ...(data.hn && { utrNo: toString(data.hn) }), // Hospicase uses 'hn' for UTR No
        ...(data.requiredDocuments && { requiredDocuments: toString(data.requiredDocuments) }),
        // Additional hospicase field mappings for missing fields
        ...(data.branch && { branchName: toString(data.branch) }), // Map branch to branchName for hospicash
        ...(data.centarName && { centreName: toString(data.centarName) }), // Map centarName to centreName
        ...(data.clientSpouse && { insuredPerson: toString(data.clientSpouse) }), // Map clientSpouse to insuredPerson
        ...(data.policyNumber && { policyNo: toString(data.policyNumber) }), // Map policyNumber to policyNo
        ...(data.name && { beneficiaryName: toString(data.name) }), // Map name to beneficiaryName
        ...(data.days && { dpdDays: toString(data.days) }), // Map days to dpdDays
        ...(data.bucket && { dpdBucket: toString(data.bucket) }), // Map bucket to dpdBucket
        ...(data.finfluxBranch && { bankName: toString(data.finfluxBranch) }), // Map finfluxBranch to bankName
        ...(data.instructionReferenceNumber && { bankAccountNo: toString(data.instructionReferenceNumber) }), // Map instructionReferenceNumber to bankAccountNo
        ...(data.customerReferenceNumber && { ifscCode: toString(data.customerReferenceNumber) }), // Map customerReferenceNumber to ifscCode
        
        // Boolean fields
        ...(data.isActive !== undefined && { isActive: Boolean(data.isActive) }),
      });
    } else if (mode === "add" && isOpen) {
      // Reset form when adding new item
      setFormData({
        // Hospicase fields (in exact order from document)
        docReceivedDate: "",
        insurerName: "",
        state: "",
        branch: "",
        clientId: "",
        loanId: "",
        centarName: "",
        clientName: "",
        nameOfInsuredPerson: "",
        clientSpouse: "",
        spouseName: "",
        dateOfAdmission: "",
        dateOfDischarge: "",
        policyNumber: "",
        claimAmount: "",
        loanDisbursementDate: "",
        branchName: "",
        centreName: "",
        loanAmount: "",
        clientNeftAmount: "",
        neftAmount: "",
        neftDate: "",
        beneficiaryName: "",
        bankName: "",
        bankAccountNo: "",
        ifscCode: "",
        claimStatus: "",
        remark1: "",
        finalRemarks: "",
        teamsRemark: "",
        loanStatus: "",
        responseFromClient: "",
        responseFromClientDate: "",
        docSubmissionByLmf: "",
        docSubmissionByLmfDate: "",
        secondResponseFromClient: "",
        secondResponseFromClientDate: "",
        secondDocSubmissionByLmf: "",
        secondDocSubmissionByLmfDate: "",
        moJustifiedDays: "",
        
        // Life Insurance fields
        policyType: "",
        sumAssured: "",
        premiumAmount: "",
        maturityDate: "",
        nomineeDetails: "",
        coi: "",
        neftLight: "",
        iclStatus: "",
        dateOfInsuranceLoanClosed: "",
        clientNeftDate: "",
        
        // User fields
        name: "",
        email: "",
        password: "",
        role: "",
        isActive: true,
      });
    }
  }, [mode, data, isOpen]);

  // Auto-populate from Master Sheet
  const autoPopulateFromMasterSheet = async (loanId: string) => {
    if (!loanId || mode === "edit") return;
    
    setIsAutoPopulating(true);
    try {
      const { token } = getAuthState();
      const response = await fetch(`/api/master-sheet/lookup?loanId=${encodeURIComponent(loanId)}`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      
      if (response.ok) {
        const masterData = await response.json();
        
        // Map state and branch values
        const mapStateValue = (masterState: string): string => {
          const stateMapping: { [key: string]: string } = {
            'Gujarat': 'gujarat', 'Rajasthan': 'rajasthan', 'Haryana': 'haryana',
            'Madhya Pradesh': 'madhya_pradesh', 'Himachal Pradesh': 'himachal_pradesh',
            'Uttar Pradesh': 'uttar_pradesh', 'Odisha': 'odisha', 'Jharkhand': 'jharkhand',
            'Uttarakhand': 'uttarakhand'
          };
          return stateMapping[masterState] || masterState.toLowerCase().replace(/ /g, '_');
        };

        const mapBranchValue = (masterBranch: string): string => {
          const branchMapping: { [key: string]: string } = {
            'Pali': 'pali', 'Dhandhuka': 'dhandhuka', 'Udaipurwati': 'udaipurwati',
            'Bhinder': 'bhinder', 'Gandhinagar': 'gandhinagar', 'Limkheda': 'limkheda',
            'Bharatpur': 'bharatpur', 'Chhindwara': 'chhindwara', 'Gwalior': 'gwalior',
            'Moga': 'moga', 'Kangra': 'kangra', 'Ghaziabad': 'ghaziabad',
            'Keonjhar': 'keonjhar', 'Lohardaga': 'lohardaga', 'Haridwar': 'haridwar'
          };
          return branchMapping[masterBranch] || masterBranch.toLowerCase().replace(/ /g, '_');
        };
        
        // Auto-populate fields based on form type
        if (type === "hospicase") {
          setFormData(prev => ({
            ...prev,
            state: masterData.state ? mapStateValue(masterData.state) : prev.state,
            branchName: masterData.branchName || prev.branchName,
            clientId: masterData.clientId || prev.clientId,
            loanId: masterData.loanId || prev.loanId,
            centreName: masterData.centreName || prev.centreName,
            clientName: masterData.clientName || prev.clientName,
            spouseName: masterData.spouseName || prev.spouseName,
            loanDisbursementDate: masterData.disbursedDate || prev.loanDisbursementDate,
          }));
        } else if (type === "life-insurance") {
          setFormData(prev => ({
            ...prev,
            state: masterData.state ? mapStateValue(masterData.state) : prev.state,
            branch: masterData.branchName ? mapBranchValue(masterData.branchName, masterData.state) : prev.branch,
            clientId: masterData.clientId || prev.clientId,
            centerId: masterData.centerId || prev.centerId,
            centreName: masterData.centreName || prev.centreName,
            age: masterData.clientAge?.toString() || prev.age,
            loanAmount: masterData.loanAmount || prev.loanAmount,
            loanName: masterData.loanName || prev.loanName,
            fundSource: masterData.fundName || prev.fundSource,
            loanDisbursementDate: masterData.disbursedDate || prev.loanDisbursementDate,
            loanPurpose: masterData.loanPurpose || prev.loanPurpose,
          }));
        }
        
        toast({
          title: "Auto-populated",
          description: "Fields have been filled with data from Master Sheet.",
        });
      } else if (response.status === 404) {
        toast({
          title: "No data found",
          description: "No matching Master Sheet entry found for this Loan ID.",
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
    setFormData(prev => ({ ...prev, [field]: value }));
    
    // Trigger auto-population when loanId is entered
    if (field === "loanId" && (type === "life-insurance" || type === "hospicase")) {
      if (value && value.trim()) {
        autoPopulateFromMasterSheet(value.trim());
      }
    }
  };

  const handleStateChange = (stateValue: string) => {
    setFormData(prev => ({
      ...prev,
      state: stateValue,
      branch: "", // Reset branch when state changes
      branchName: "" // Reset branchName when state changes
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
    
    // Prepare data for submission based on type
    const submitData = type === "hospicase" 
      ? {
          // Hospicase submission data with new field structure
          docReceivedDate: formData.docReceivedDate || null,
          insurerName: formData.insurerName || null,
          state: formData.state || null,
          branchName: formData.branchName || null,
          clientId: formData.clientId || null,
          loanId: formData.loanId || null,
          centreName: formData.centreName || null,
          clientName: formData.clientName || null,
          nameOfInsuredPerson: formData.nameOfInsuredPerson || null,
          insuredPerson: formData.insuredPerson || null,
          spouseName: formData.spouseName || null,
          dateOfAdmission: formData.dateOfAdmission || null,
          dateOfDischarge: formData.dateOfDischarge || null,
          daysAdmitted: formData.daysAdmitted ? parseInt(formData.daysAdmitted) : null,
          claimAmount: formData.claimAmount ? parseFloat(formData.claimAmount) : null,
          loanDisbursementDate: formData.loanDisbursementDate || null,
          policyNo: formData.policyNo || null,
          beneficiaryName: formData.beneficiaryName || null,
          dpdDays: formData.dpdDays ? parseInt(formData.dpdDays) : null,
          dpdBucket: formData.dpdBucket || null,
          bankName: formData.bankName || null,
          bankAccountNo: formData.bankAccountNo || null,
          ifscCode: formData.ifscCode || null,
          claimSentDate: formData.claimSentDate || null,
          // Query/Response tracking - Value + Date pairs
          firstQueryRaiseByInsuranceTeam: formData.firstQueryRaiseByInsuranceTeam !== undefined ? formData.firstQueryRaiseByInsuranceTeam : null,
          firstQueryRaiseByInsuranceTeamDate: formData.firstQueryRaiseByInsuranceTeamDate || null,
          firstQueryIntimationByLmf: formData.firstQueryIntimationByLmf !== undefined ? formData.firstQueryIntimationByLmf : null,
          firstQueryIntimationByLmfDate: formData.firstQueryIntimationByLmfDate || null,
          firstResponseFromClient: formData.firstResponseFromClient !== undefined ? formData.firstResponseFromClient : null,
          firstResponseFromClientDate: formData.firstResponseFromClientDate || null,
          firstDocSubmissionByLmf: formData.firstDocSubmissionByLmf !== undefined ? formData.firstDocSubmissionByLmf : null,
          firstDocSubmissionByLmfDate: formData.firstDocSubmissionByLmfDate || null,
          secondQueryRaiseByInsuranceTeam: formData.secondQueryRaiseByInsuranceTeam !== undefined ? formData.secondQueryRaiseByInsuranceTeam : null,
          secondQueryRaiseByInsuranceTeamDate: formData.secondQueryRaiseByInsuranceTeamDate || null,
          secondQueryIntimationByLmf: formData.secondQueryIntimationByLmf !== undefined ? formData.secondQueryIntimationByLmf : null,
          secondQueryIntimationByLmfDate: formData.secondQueryIntimationByLmfDate || null,
          secondResponseFromClient: formData.secondResponseFromClient !== undefined ? formData.secondResponseFromClient : null,
          secondResponseFromClientDate: formData.secondResponseFromClientDate || null,
          secondDocSubmissionByLmf: formData.secondDocSubmissionByLmf !== undefined ? formData.secondDocSubmissionByLmf : null,
          secondDocSubmissionByLmfDate: formData.secondDocSubmissionByLmfDate || null,
          claimStatus: formData.claimStatus || "pending",
          utrNo: formData.utrNo || null,
          neftDate: formData.neftDate || null,
          neftAmount: formData.neftAmount ? parseFloat(formData.neftAmount) : null,
          requiredDocuments: formData.requiredDocuments || null,
          remark1: formData.remark1 || null,
          finalRemarks: formData.finalRemarks || null,
          remark: formData.teamsRemark || null, // Map teamsRemark to remark field for hospicash
          loanStatus: formData.loanStatus || null,
          queryRaisedDate: formData.queryRaisedDate || null,
        }
      : type === "life-insurance"
      ? {
          // Life Insurance submission data with new field structure
          docReceivedDate: formData.docReceivedDate || null,
          insurerName: formData.insurerName || null,
          state: formData.state || null,
          branch: formData.branch || null,
          clientId: formData.clientId || null,
          loanId: formData.loanId || null,
          centerId: formData.centerId || null,
          insuranceLoanId: formData.insuranceLoanId || null,
          clientName: formData.clientName || null,
          husbandName: formData.spouseName || null,
          centreName: formData.centreName || null,
          deceasedPerson: formData.deceasedPerson || null,
          deceasedPersonName: formData.deceasedPersonName || null,
          age: formData.age ? parseInt(formData.age) : null,
          deathDate: formData.dateOfDeath || null,
          loanAmount: formData.loanAmount ? parseFloat(formData.loanAmount) : null,
          loanName: formData.loanName || null,
          fundSource: formData.fundSource || null,
          loanDisbursementDate: formData.loanDisbursementDate || null,
          loanPurpose: formData.loanPurpose || null,
          posAtTimeOfDeath: formData.posAtTimeOfDeathLight ? parseFloat(formData.posAtTimeOfDeathLight) : null,
          clientInsuredAmt: formData.clientInsuredAmount ? parseFloat(formData.clientInsuredAmount) : null,
          claimAmount: formData.claimAmount ? parseFloat(formData.claimAmount) : null,
          iclCreatedDate: formData.iclCreatedDate || null,
          dpdDays: formData.dpdDaysLife ? parseInt(formData.dpdDaysLife) : null,
          dpdBucket: formData.dpdBucketLife || null,
          dateOfClaimSent: formData.dateOfClaimSent || null,
          firstQueryRaiseByInsuranceTeam: formData.firstQueryRaiseByInsuranceTeam !== undefined ? formData.firstQueryRaiseByInsuranceTeam : null,
          firstQueryIntimationByLmf: formData.firstQueryIntimationByLmf !== undefined ? formData.firstQueryIntimationByLmf : null,
          firstResponseFromClient: formData.firstResponseFromClient !== undefined ? formData.firstResponseFromClient : null,
          firstDocSubmissionByLmf: formData.firstDocSubmissionByLmf !== undefined ? formData.firstDocSubmissionByLmf : null,
          secondQueryRaiseByInsuranceTeam: formData.secondQueryRaiseByInsuranceTeam !== undefined ? formData.secondQueryRaiseByInsuranceTeam : null,
          secondQueryIntimationByLmf: formData.secondQueryIntimationByLmf !== undefined ? formData.secondQueryIntimationByLmf : null,
          secondResponseFromClient: formData.secondResponseFromClient !== undefined ? formData.secondResponseFromClient : null,
          secondDocSubmissionByLmf: formData.secondDocSubmissionByLmf !== undefined ? formData.secondDocSubmissionByLmf : null,
          coi: formData.coi || null,
          beneficiaryName: formData.beneficiaryName || null,
          bankName: formData.bankName || null,
          bankAccountNo: formData.bankAccountNo || null,
          ifscCode: formData.ifscCode || null,
          neftLight: formData.neftLight || null,
          iclStatus: formData.iclStatus || null,
          dateOfInsuranceLoanClosed: formData.dateOfInsuranceLoanClosed || null,
          claimStatus: formData.claimStatus || "pending",
          remark1: formData.remark1 || null,
          remark2: formData.finalRemarks || null, // Map finalRemarks back to remark2 for life insurance
          clientNeftDate: formData.clientNeftDate || null,
          remark3: formData.teamsRemark || null, // Map teamsRemark back to remark3 for life insurance
          loanStatus: formData.loanStatus || null,
        }
      : {
          // User submission data
          name: formData.name,
          email: formData.email,
          role: formData.role,
          isActive: formData.isActive,
          ...(formData.password && { password: formData.password }),
        };

    onSave(submitData);
  };

  const title = mode === "add" 
    ? `Add New ${type === "life-insurance" ? "Life Insurance Policy" : type === "hospicase" ? "Hospicase Claim" : "User"}`
    : `Edit ${type === "life-insurance" ? "Policy" : type === "hospicase" ? "Claim" : "User"}`;

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-6xl max-h-[85vh] overflow-hidden flex flex-col">
        <DialogHeader className="flex-shrink-0">
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription>
            {mode === "add" 
              ? `Fill in the details to create a new ${type === "life-insurance" ? "life insurance policy" : type === "hospicase" ? "hospicase claim" : "user"}.`
              : `Update the details for this ${type === "life-insurance" ? "life insurance policy" : type === "hospicase" ? "hospicase claim" : "user"}.`
            }
          </DialogDescription>
        </DialogHeader>
        
        <div className="flex-1 overflow-y-auto px-1 pb-4">
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid grid-cols-2 gap-4 p-2">
              
              {/* HOSPICASE FORM - Exact fields and sequence from document */}
              {type === "hospicase" && (
                <>
                  {/* 1. Doc received date */}
                  <div>
                    <Label htmlFor="docReceivedDate">Doc received date</Label>
                    <Input
                      id="docReceivedDate"
                      type="date"
                      value={formData.docReceivedDate}
                      onChange={(e) => handleInputChange("docReceivedDate", e.target.value)}
                    />
                  </div>
                  
                  {/* 2. Insurer name */}
                  <div>
                    <Label htmlFor="insurerName">Insurer name</Label>
                    <Select value={formData.insurerName} onValueChange={(value) => handleInputChange("insurerName", value)}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select Insurer" />
                      </SelectTrigger>
                      <SelectContent>
                        {HOSPICASE_INSURERS.map(insurer => (
                          <SelectItem key={insurer.value} value={insurer.value}>{insurer.label}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  
                  {/* 3. State (Auto-filled) */}
                  <div>
                    <Label htmlFor="state">State (Auto-filled)</Label>
                    <Select value={formData.state} onValueChange={handleStateChange} disabled={isAutoPopulating}>
                      <SelectTrigger>
                        <SelectValue placeholder="Auto-filled from Master" />
                      </SelectTrigger>
                      <SelectContent>
                        {STATES.map(state => (
                          <SelectItem key={state.value} value={state.value}>{state.label}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  
                  {/* 4. Branch Name (Auto-filled) */}
                  <div>
                    <Label htmlFor="branchName">Branch Name (Auto-filled)</Label>
                    <Select value={formData.branchName} onValueChange={(value) => handleInputChange("branchName", value)} disabled={isAutoPopulating}>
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
                  
                  {/* 5. Client ID (Auto-filled) */}
                  <div>
                    <Label htmlFor="clientId">Client ID (Auto-filled)</Label>
                    <Input
                      id="clientId"
                      value={formData.clientId}
                      onChange={(e) => handleInputChange("clientId", e.target.value)}
                      disabled={isAutoPopulating}
                      placeholder="Auto-filled from Master"
                    />
                  </div>
                  
                  {/* 6. Loan ID (Auto-filled) */}
                  <div>
                    <Label htmlFor="loanId">
                      Loan ID (Auto-filled)
                      {mode === "add" && (
                        <span className="text-blue-500 text-xs ml-2">
                          (Enter to auto-fill fields)
                        </span>
                      )}
                    </Label>
                    <Input
                      id="loanId"
                      value={formData.loanId}
                      onChange={(e) => handleInputChange("loanId", e.target.value)}
                      disabled={isAutoPopulating}
                    />
                  </div>
                  
                  {/* 7. Centre Name (Auto-filled) */}
                  <div>
                    <Label htmlFor="centreName">Centre Name (Auto-filled)</Label>
                    <Input
                      id="centreName"
                      value={formData.centreName}
                      onChange={(e) => handleInputChange("centreName", e.target.value)}
                      disabled={isAutoPopulating}
                      placeholder="Auto-filled from Master"
                    />
                  </div>
                  
                  {/* 8. Client Name (Auto-filled) */}
                  <div>
                    <Label htmlFor="clientName">Client Name (Auto-filled)</Label>
                    <Input
                      id="clientName"
                      value={formData.clientName}
                      onChange={(e) => handleInputChange("clientName", e.target.value)}
                      disabled={isAutoPopulating}
                      placeholder="Auto-filled from Master"
                    />
                  </div>
                  
                  {/* 9. Name of Insured Person */}
                  <div>
                    <Label htmlFor="nameOfInsuredPerson">Name of Insured Person</Label>
                    <Input
                      id="nameOfInsuredPerson"
                      value={formData.nameOfInsuredPerson}
                      onChange={(e) => handleInputChange("nameOfInsuredPerson", e.target.value)}
                    />
                  </div>
                  
                  {/* 10. Insured Person */}
                  <div>
                    <Label htmlFor="insuredPerson">Insured Person</Label>
                    <Select value={formData.insuredPerson} onValueChange={(value) => handleInputChange("insuredPerson", value)}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select Person" />
                      </SelectTrigger>
                      <SelectContent>
                        {INSURED_PERSON_OPTIONS.map(option => (
                          <SelectItem key={option.value} value={option.value}>{option.label}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  
                  {/* 11. Spouse Name */}
                  <div>
                    <Label htmlFor="spouseName">Spouse Name</Label>
                    <Input
                      id="spouseName"
                      value={formData.spouseName}
                      onChange={(e) => handleInputChange("spouseName", e.target.value)}
                    />
                  </div>
                  
                  {/* 12. Date of Admission */}
                  <div>
                    <Label htmlFor="dateOfAdmission">Date of Admission</Label>
                    <Input
                      id="dateOfAdmission"
                      type="date"
                      value={formData.dateOfAdmission}
                      onChange={(e) => handleInputChange("dateOfAdmission", e.target.value)}
                    />
                  </div>
                  
                  {/* 13. Date of Discharge */}
                  <div>
                    <Label htmlFor="dateOfDischarge">Date of Discharge</Label>
                    <Input
                      id="dateOfDischarge"
                      type="date"
                      value={formData.dateOfDischarge}
                      onChange={(e) => handleInputChange("dateOfDischarge", e.target.value)}
                    />
                  </div>
                  
                  {/* 14. Days (Admitted) */}
                  <div>
                    <Label htmlFor="daysAdmitted">Days (Admitted)</Label>
                    <Input
                      id="daysAdmitted"
                      type="number"
                      value={formData.daysAdmitted}
                      onChange={(e) => handleInputChange("daysAdmitted", e.target.value)}
                      placeholder="Calculated manually"
                    />
                  </div>
                  
                  {/* 15. Claim Amount */}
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
                  
                  {/* 16. Loan Disbursement Date */}
                  <div>
                    <Label htmlFor="loanDisbursementDate">Loan Disbursement Date (Auto from Master)</Label>
                    <Input
                      id="loanDisbursementDate"
                      type="date"
                      value={formData.loanDisbursementDate}
                      onChange={(e) => handleInputChange("loanDisbursementDate", e.target.value)}
                      disabled={isAutoPopulating}
                    />
                  </div>
                  
                  {/* 17. Policy No. */}
                  <div>
                    <Label htmlFor="policyNo">Policy No.</Label>
                    <Input
                      id="policyNo"
                      value={formData.policyNo}
                      onChange={(e) => handleInputChange("policyNo", e.target.value)}
                    />
                  </div>
                  
                  {/* 18. Beneficiary Name */}
                  <div>
                    <Label htmlFor="beneficiaryName">Beneficiary Name</Label>
                    <Input
                      id="beneficiaryName"
                      value={formData.beneficiaryName}
                      onChange={(e) => handleInputChange("beneficiaryName", e.target.value)}
                    />
                  </div>
                  
                  {/* 19. DPD Days */}
                  <div>
                    <Label htmlFor="dpdDays">DPD Days</Label>
                    <Input
                      id="dpdDays"
                      type="number"
                      value={formData.dpdDays}
                      onChange={(e) => handleInputChange("dpdDays", e.target.value)}
                    />
                  </div>
                  
                  {/* 20. DPD Bucket */}
                  <div>
                    <Label htmlFor="dpdBucket">DPD Bucket</Label>
                    <Select value={formData.dpdBucket} onValueChange={(value) => handleInputChange("dpdBucket", value)}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select DPD Bucket" />
                      </SelectTrigger>
                      <SelectContent>
                        {DPD_BUCKET_OPTIONS.map(option => (
                          <SelectItem key={option.value} value={option.value}>{option.label}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  
                  {/* 21. Bank Name */}
                  <div>
                    <Label htmlFor="bankName">Bank Name</Label>
                    <Input
                      id="bankName"
                      value={formData.bankName}
                      onChange={(e) => handleInputChange("bankName", e.target.value)}
                    />
                  </div>
                  
                  {/* 22. Bank Account No. */}
                  <div>
                    <Label htmlFor="bankAccountNo">Bank Account No.</Label>
                    <Input
                      id="bankAccountNo"
                      value={formData.bankAccountNo}
                      onChange={(e) => handleInputChange("bankAccountNo", e.target.value)}
                    />
                  </div>
                  
                  {/* 23. IFSC Code */}
                  <div>
                    <Label htmlFor="ifscCode">IFSC Code</Label>
                    <Input
                      id="ifscCode"
                      value={formData.ifscCode}
                      onChange={(e) => handleInputChange("ifscCode", e.target.value)}
                    />
                  </div>
                  
                  {/* 24. Claim Sent Date */}
                  <div>
                    <Label htmlFor="claimSentDate">Claim Sent Date</Label>
                    <Input
                      id="claimSentDate"
                      type="date"
                      value={formData.claimSentDate}
                      onChange={(e) => handleInputChange("claimSentDate", e.target.value)}
                    />
                  </div>
                  
                  {/* Query/Response Tracking Fields - HOSPICASE (Value + Date Pairs) */}
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="firstQueryRaiseByInsuranceTeam">1st - Query raise by Insurance Team (Value)</Label>
                      <Input
                        id="firstQueryRaiseByInsuranceTeam"
                        type="text"
                        value={formData.firstQueryRaiseByInsuranceTeam}
                        onChange={(e) => handleInputChange("firstQueryRaiseByInsuranceTeam", e.target.value)}
                        placeholder="Enter value"
                        data-testid="input-hospicase-firstQueryRaiseByInsuranceTeam"
                      />
                    </div>
                    <div>
                      <Label htmlFor="firstQueryRaiseByInsuranceTeamDate">1st - Query raise by Insurance Team (Date)</Label>
                      <Input
                        id="firstQueryRaiseByInsuranceTeamDate"
                        type="date"
                        value={formData.firstQueryRaiseByInsuranceTeamDate}
                        onChange={(e) => handleInputChange("firstQueryRaiseByInsuranceTeamDate", e.target.value)}
                        data-testid="input-hospicase-firstQueryRaiseByInsuranceTeamDate"
                      />
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="firstQueryIntimationByLmf">1st - Query Intimation by LMF (Value)</Label>
                      <Input
                        id="firstQueryIntimationByLmf"
                        type="text"
                        value={formData.firstQueryIntimationByLmf}
                        onChange={(e) => handleInputChange("firstQueryIntimationByLmf", e.target.value)}
                        placeholder="Enter value"
                        data-testid="input-hospicase-firstQueryIntimationByLmf"
                      />
                    </div>
                    <div>
                      <Label htmlFor="firstQueryIntimationByLmfDate">1st - Query Intimation by LMF (Date)</Label>
                      <Input
                        id="firstQueryIntimationByLmfDate"
                        type="date"
                        value={formData.firstQueryIntimationByLmfDate}
                        onChange={(e) => handleInputChange("firstQueryIntimationByLmfDate", e.target.value)}
                        data-testid="input-hospicase-firstQueryIntimationByLmfDate"
                      />
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="firstResponseFromClient">1st - Response from Client (Value)</Label>
                      <Input
                        id="firstResponseFromClient"
                        type="text"
                        value={formData.firstResponseFromClient}
                        onChange={(e) => handleInputChange("firstResponseFromClient", e.target.value)}
                        placeholder="Enter value"
                        data-testid="input-hospicase-firstResponseFromClient"
                      />
                    </div>
                    <div>
                      <Label htmlFor="firstResponseFromClientDate">1st - Response from Client (Date)</Label>
                      <Input
                        id="firstResponseFromClientDate"
                        type="date"
                        value={formData.firstResponseFromClientDate}
                        onChange={(e) => handleInputChange("firstResponseFromClientDate", e.target.value)}
                        data-testid="input-hospicase-firstResponseFromClientDate"
                      />
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="firstDocSubmissionByLmf">1st - Document submission by LMF (Value)</Label>
                      <Input
                        id="firstDocSubmissionByLmf"
                        type="text"
                        value={formData.firstDocSubmissionByLmf}
                        onChange={(e) => handleInputChange("firstDocSubmissionByLmf", e.target.value)}
                        placeholder="Enter value"
                        data-testid="input-hospicase-firstDocSubmissionByLmf"
                      />
                    </div>
                    <div>
                      <Label htmlFor="firstDocSubmissionByLmfDate">1st - Document submission by LMF (Date)</Label>
                      <Input
                        id="firstDocSubmissionByLmfDate"
                        type="date"
                        value={formData.firstDocSubmissionByLmfDate}
                        onChange={(e) => handleInputChange("firstDocSubmissionByLmfDate", e.target.value)}
                        data-testid="input-hospicase-firstDocSubmissionByLmfDate"
                      />
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="secondQueryRaiseByInsuranceTeam">2nd - Query raise by Insurance Team (Value)</Label>
                      <Input
                        id="secondQueryRaiseByInsuranceTeam"
                        type="text"
                        value={formData.secondQueryRaiseByInsuranceTeam}
                        onChange={(e) => handleInputChange("secondQueryRaiseByInsuranceTeam", e.target.value)}
                        placeholder="Enter value"
                        data-testid="input-hospicase-secondQueryRaiseByInsuranceTeam"
                      />
                    </div>
                    <div>
                      <Label htmlFor="secondQueryRaiseByInsuranceTeamDate">2nd - Query raise by Insurance Team (Date)</Label>
                      <Input
                        id="secondQueryRaiseByInsuranceTeamDate"
                        type="date"
                        value={formData.secondQueryRaiseByInsuranceTeamDate}
                        onChange={(e) => handleInputChange("secondQueryRaiseByInsuranceTeamDate", e.target.value)}
                        data-testid="input-hospicase-secondQueryRaiseByInsuranceTeamDate"
                      />
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="secondQueryIntimationByLmf">2nd - Query Intimation by LMF (Value)</Label>
                      <Input
                        id="secondQueryIntimationByLmf"
                        type="text"
                        value={formData.secondQueryIntimationByLmf}
                        onChange={(e) => handleInputChange("secondQueryIntimationByLmf", e.target.value)}
                        placeholder="Enter value"
                        data-testid="input-hospicase-secondQueryIntimationByLmf"
                      />
                    </div>
                    <div>
                      <Label htmlFor="secondQueryIntimationByLmfDate">2nd - Query Intimation by LMF (Date)</Label>
                      <Input
                        id="secondQueryIntimationByLmfDate"
                        type="date"
                        value={formData.secondQueryIntimationByLmfDate}
                        onChange={(e) => handleInputChange("secondQueryIntimationByLmfDate", e.target.value)}
                        data-testid="input-hospicase-secondQueryIntimationByLmfDate"
                      />
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="secondResponseFromClient">2nd - Response from Client (Value)</Label>
                      <Input
                        id="secondResponseFromClient"
                        type="text"
                        value={formData.secondResponseFromClient}
                        onChange={(e) => handleInputChange("secondResponseFromClient", e.target.value)}
                        placeholder="Enter value"
                        data-testid="input-hospicase-secondResponseFromClient"
                      />
                    </div>
                    <div>
                      <Label htmlFor="secondResponseFromClientDate">2nd - Response from Client (Date)</Label>
                      <Input
                        id="secondResponseFromClientDate"
                        type="date"
                        value={formData.secondResponseFromClientDate}
                        onChange={(e) => handleInputChange("secondResponseFromClientDate", e.target.value)}
                        data-testid="input-hospicase-secondResponseFromClientDate"
                      />
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="secondDocSubmissionByLmf">2nd - Document submission by LMF (Value)</Label>
                      <Input
                        id="secondDocSubmissionByLmf"
                        type="text"
                        value={formData.secondDocSubmissionByLmf}
                        onChange={(e) => handleInputChange("secondDocSubmissionByLmf", e.target.value)}
                        placeholder="Enter value"
                        data-testid="input-hospicase-secondDocSubmissionByLmf"
                      />
                    </div>
                    <div>
                      <Label htmlFor="secondDocSubmissionByLmfDate">2nd - Document submission by LMF (Date)</Label>
                      <Input
                        id="secondDocSubmissionByLmfDate"
                        type="date"
                        value={formData.secondDocSubmissionByLmfDate}
                        onChange={(e) => handleInputChange("secondDocSubmissionByLmfDate", e.target.value)}
                        data-testid="input-hospicase-secondDocSubmissionByLmfDate"
                      />
                    </div>
                  </div>
                  
                  {/* 25. Claim Status */}
                  <div>
                    <Label htmlFor="claimStatus">Claim Status</Label>
                    <Select value={formData.claimStatus} onValueChange={(value) => handleInputChange("claimStatus", value)}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select Status" />
                      </SelectTrigger>
                      <SelectContent>
                        {HOSPICASE_CLAIM_STATUSES.map(status => (
                          <SelectItem key={status.value} value={status.value}>{status.label}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  
                  {/* 26. UTR No. */}
                  <div>
                    <Label htmlFor="utrNo">UTR No.</Label>
                    <Input
                      id="utrNo"
                      value={formData.utrNo}
                      onChange={(e) => handleInputChange("utrNo", e.target.value)}
                    />
                  </div>
                  
                  {/* 27. NEFT Date */}
                  <div>
                    <Label htmlFor="neftDate">NEFT Date</Label>
                    <Input
                      id="neftDate"
                      type="date"
                      value={formData.neftDate}
                      onChange={(e) => handleInputChange("neftDate", e.target.value)}
                    />
                  </div>
                  
                  {/* 28. NEFT Amount */}
                  <div>
                    <Label htmlFor="neftAmount">NEFT Amount</Label>
                    <Input
                      id="neftAmount"
                      type="number"
                      step="0.01"
                      value={formData.neftAmount}
                      onChange={(e) => handleInputChange("neftAmount", e.target.value)}
                    />
                  </div>
                  
                  {/* 29. Required Documents */}
                  <div className="col-span-2">
                    <Label htmlFor="requiredDocuments">Required Documents</Label>
                    <Textarea
                      id="requiredDocuments"
                      value={formData.requiredDocuments}
                      onChange={(e) => handleInputChange("requiredDocuments", e.target.value)}
                    />
                  </div>
                  
                  {/* 30. Remark 1 */}
                  <div className="col-span-2">
                    <Label htmlFor="remark1">Remark 1</Label>
                    <Textarea
                      id="remark1"
                      value={formData.remark1}
                      onChange={(e) => handleInputChange("remark1", e.target.value)}
                    />
                  </div>
                  
                  {/* 31. Final Remarks */}
                  <div>
                    <Label htmlFor="finalRemarks">Final Remarks</Label>
                    <Select value={formData.finalRemarks} onValueChange={(value) => handleInputChange("finalRemarks", value)}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select Final Remarks" />
                      </SelectTrigger>
                      <SelectContent>
                        {HOSPICASE_FINAL_REMARKS.map(remark => (
                          <SelectItem key={remark.value} value={remark.value}>{remark.label}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  
                  {/* 32. Team's Remark */}
                  <div>
                    <Label htmlFor="teamsRemark">Team's Remark</Label>
                    <Textarea
                      id="teamsRemark"
                      value={formData.teamsRemark}
                      onChange={(e) => handleInputChange("teamsRemark", e.target.value)}
                    />
                  </div>
                  
                  {/* 33. Loan Status */}
                  <div>
                    <Label htmlFor="loanStatus">Loan Status</Label>
                    <Input
                      id="loanStatus"
                      value={formData.loanStatus}
                      onChange={(e) => handleInputChange("loanStatus", e.target.value)}
                    />
                  </div>
                  
                  {/* 34. Query raised date */}
                  <div>
                    <Label htmlFor="queryRaisedDate">Query raised date</Label>
                    <Input
                      id="queryRaisedDate"
                      type="date"
                      value={formData.queryRaisedDate}
                      onChange={(e) => handleInputChange("queryRaisedDate", e.target.value)}
                    />
                  </div>
                </>
              )}
              
              {/* LIFE INSURANCE FORM - Exact fields and sequence from document */}
              {type === "life-insurance" && (
                <>
                  {/* 1. Doc received date */}
                  <div>
                    <Label htmlFor="docReceivedDate">Doc received date</Label>
                    <Input
                      id="docReceivedDate"
                      type="date"
                      value={formData.docReceivedDate}
                      onChange={(e) => handleInputChange("docReceivedDate", e.target.value)}
                    />
                  </div>
                  
                  {/* 2. Insurer name */}
                  <div>
                    <Label htmlFor="insurerName">Insurer name</Label>
                    <Select value={formData.insurerName} onValueChange={(value) => handleInputChange("insurerName", value)}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select Insurer" />
                      </SelectTrigger>
                      <SelectContent>
                        {LIFE_INSURANCE_INSURERS.map(insurer => (
                          <SelectItem key={insurer.value} value={insurer.value}>{insurer.label}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  
                  {/* 3. State (Auto from Master) */}
                  <div>
                    <Label htmlFor="state">State (Auto from Master)</Label>
                    <Select value={formData.state} onValueChange={handleStateChange} disabled={isAutoPopulating}>
                      <SelectTrigger>
                        <SelectValue placeholder="Auto from Master" />
                      </SelectTrigger>
                      <SelectContent>
                        {STATES.map(state => (
                          <SelectItem key={state.value} value={state.value}>{state.label}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  
                  {/* 4. Branch (Auto from Master) */}
                  <div>
                    <Label htmlFor="branch">Branch (Auto from Master)</Label>
                    <Select value={formData.branch} onValueChange={(value) => handleInputChange("branch", value)} disabled={isAutoPopulating}>
                      <SelectTrigger>
                        <SelectValue placeholder="Auto from Master" />
                      </SelectTrigger>
                      <SelectContent>
                        {filteredBranches.map(branch => (
                          <SelectItem key={branch.value} value={branch.value}>{branch.label}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  
                  {/* 5. Client ID (Auto from Master) */}
                  <div>
                    <Label htmlFor="clientId">Client ID (Auto from Master)</Label>
                    <Input
                      id="clientId"
                      value={formData.clientId}
                      onChange={(e) => handleInputChange("clientId", e.target.value)}
                      disabled={isAutoPopulating}
                      placeholder="Auto from Master"
                    />
                  </div>
                  
                  {/* 6. Loan ID (Manual entry) */}
                  <div>
                    <Label htmlFor="loanId">
                      Loan ID
                      {mode === "add" && (
                        <span className="text-blue-500 text-xs ml-2">
                          (Enter to auto-fill fields)
                        </span>
                      )}
                    </Label>
                    <Input
                      id="loanId"
                      value={formData.loanId}
                      onChange={(e) => handleInputChange("loanId", e.target.value)}
                      disabled={isAutoPopulating}
                    />
                  </div>
                  
                  {/* 7. Centre ID (Auto from Master) */}
                  <div>
                    <Label htmlFor="centerId">Centre ID (Auto from Master)</Label>
                    <Input
                      id="centerId"
                      value={formData.centerId}
                      onChange={(e) => handleInputChange("centerId", e.target.value)}
                      disabled={isAutoPopulating}
                      placeholder="Auto from Master"
                    />
                  </div>
                  
                  {/* 8. Insurance Loan ID */}
                  <div>
                    <Label htmlFor="insuranceLoanId">Insurance Loan ID</Label>
                    <Input
                      id="insuranceLoanId"
                      value={formData.insuranceLoanId}
                      onChange={(e) => handleInputChange("insuranceLoanId", e.target.value)}
                    />
                  </div>
                  
                  {/* 9. Client Name */}
                  <div>
                    <Label htmlFor="clientName">Client Name</Label>
                    <Input
                      id="clientName"
                      value={formData.clientName}
                      onChange={(e) => handleInputChange("clientName", e.target.value)}
                    />
                  </div>
                  
                  {/* 10. Spouse Name (renamed from Husband Name) */}
                  <div>
                    <Label htmlFor="spouseName">Spouse Name</Label>
                    <Input
                      id="spouseName"
                      value={formData.spouseName}
                      onChange={(e) => handleInputChange("spouseName", e.target.value)}
                    />
                  </div>
                  
                  {/* 11. Centre Name (Auto from Master) */}
                  <div>
                    <Label htmlFor="centreName">Centre Name (Auto from Master)</Label>
                    <Input
                      id="centreName"
                      value={formData.centreName}
                      onChange={(e) => handleInputChange("centreName", e.target.value)}
                      disabled={isAutoPopulating}
                      placeholder="Auto from Master"
                    />
                  </div>
                  
                  {/* 12. Deceased Person */}
                  <div>
                    <Label htmlFor="deceasedPerson">Deceased Person</Label>
                    <Select value={formData.deceasedPerson} onValueChange={(value) => handleInputChange("deceasedPerson", value)}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select Person" />
                      </SelectTrigger>
                      <SelectContent>
                        {DECEASED_PERSON_OPTIONS.map(option => (
                          <SelectItem key={option.value} value={option.value}>{option.label}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  
                  {/* 13. Deceased Person Name */}
                  <div>
                    <Label htmlFor="deceasedPersonName">Deceased Person Name</Label>
                    <Input
                      id="deceasedPersonName"
                      value={formData.deceasedPersonName}
                      onChange={(e) => handleInputChange("deceasedPersonName", e.target.value)}
                    />
                  </div>
                  
                  {/* 14. Age (Auto from Master) */}
                  <div>
                    <Label htmlFor="age">Age (Auto from Master)</Label>
                    <Input
                      id="age"
                      type="number"
                      value={formData.age}
                      onChange={(e) => handleInputChange("age", e.target.value)}
                      disabled={isAutoPopulating}
                      placeholder="Auto from Master"
                    />
                  </div>
                  
                  {/* 15. Date of Death */}
                  <div>
                    <Label htmlFor="dateOfDeath">Date of Death</Label>
                    <Input
                      id="dateOfDeath"
                      type="date"
                      value={formData.dateOfDeath}
                      onChange={(e) => handleInputChange("dateOfDeath", e.target.value)}
                    />
                  </div>
                  
                  {/* 16. Loan Amount (Auto from Master) */}
                  <div>
                    <Label htmlFor="loanAmount">Loan Amount (Auto from Master)</Label>
                    <Input
                      id="loanAmount"
                      type="number"
                      step="0.01"
                      value={formData.loanAmount}
                      onChange={(e) => handleInputChange("loanAmount", e.target.value)}
                      disabled={isAutoPopulating}
                      placeholder="Auto from Master"
                    />
                  </div>
                  
                  {/* 17. Loan Name (Auto from Master) */}
                  <div>
                    <Label htmlFor="loanName">Loan Name (Auto from Master)</Label>
                    <Input
                      id="loanName"
                      value={formData.loanName}
                      onChange={(e) => handleInputChange("loanName", e.target.value)}
                      disabled={isAutoPopulating}
                      placeholder="Auto from Master"
                    />
                  </div>
                  
                  {/* 18. Fund Source (Auto from Master) */}
                  <div>
                    <Label htmlFor="fundSource">Fund Source (Auto from Master)</Label>
                    <Input
                      id="fundSource"
                      value={formData.fundSource}
                      onChange={(e) => handleInputChange("fundSource", e.target.value)}
                      disabled={isAutoPopulating}
                      placeholder="Auto from Master"
                    />
                  </div>
                  
                  {/* 19. Loan Disbursement Date (Auto from Master) */}
                  <div>
                    <Label htmlFor="loanDisbursementDate">Loan Disbursement Date (Auto from Master)</Label>
                    <Input
                      id="loanDisbursementDate"
                      type="date"
                      value={formData.loanDisbursementDate}
                      onChange={(e) => handleInputChange("loanDisbursementDate", e.target.value)}
                      disabled={isAutoPopulating}
                    />
                  </div>
                  
                  {/* 20. Loan Purpose (Auto from Master) */}
                  <div>
                    <Label htmlFor="loanPurpose">Loan Purpose (Auto from Master)</Label>
                    <Input
                      id="loanPurpose"
                      value={formData.loanPurpose}
                      onChange={(e) => handleInputChange("loanPurpose", e.target.value)}
                      disabled={isAutoPopulating}
                      placeholder="Auto from Master"
                    />
                  </div>
                  
                  {/* 21. POS at the time of Death (Light) - Accepts alphanumeric */}
                  <div>
                    <Label htmlFor="posAtTimeOfDeathLight">POS at the time of Death (Light)</Label>
                    <Input
                      id="posAtTimeOfDeathLight"
                      type="text"
                      value={formData.posAtTimeOfDeathLight}
                      onChange={(e) => handleInputChange("posAtTimeOfDeathLight", e.target.value)}
                      placeholder="Enter alphanumeric value"
                    />
                  </div>
                  
                  {/* 22. Client Insured Amount */}
                  <div>
                    <Label htmlFor="clientInsuredAmount">Client Insured Amount</Label>
                    <Input
                      id="clientInsuredAmount"
                      type="number"
                      step="0.01"
                      value={formData.clientInsuredAmount}
                      onChange={(e) => handleInputChange("clientInsuredAmount", e.target.value)}
                    />
                  </div>
                  
                  {/* 23. Claim Amount */}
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
                  
                  {/* 24. ICL Created Date */}
                  <div>
                    <Label htmlFor="iclCreatedDate">ICL Created Date</Label>
                    <Input
                      id="iclCreatedDate"
                      type="date"
                      value={formData.iclCreatedDate}
                      onChange={(e) => handleInputChange("iclCreatedDate", e.target.value)}
                    />
                  </div>
                  
                  {/* 25. DPD (Days) - Auto capture */}
                  <div>
                    <Label htmlFor="dpdDaysLife">DPD (Days) - Auto capture</Label>
                    <Input
                      id="dpdDaysLife"
                      type="number"
                      value={formData.dpdDaysLife}
                      onChange={(e) => handleInputChange("dpdDaysLife", e.target.value)}
                      placeholder="Auto capture"
                    />
                  </div>
                  
                  {/* 26. DPD (Bucket) - Dropdown */}
                  <div>
                    <Label htmlFor="dpdBucketLife">DPD (Bucket)</Label>
                    <Select value={formData.dpdBucketLife} onValueChange={(value) => handleInputChange("dpdBucketLife", value)}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select DPD Bucket" />
                      </SelectTrigger>
                      <SelectContent>
                        {DPD_BUCKET_OPTIONS.map((option) => (
                          <SelectItem key={option.value} value={option.value}>
                            {option.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  
                  {/* 27. Date of Claim Sent */}
                  <div>
                    <Label htmlFor="dateOfClaimSent">Date of Claim Sent</Label>
                    <Input
                      id="dateOfClaimSent"
                      type="date"
                      value={formData.dateOfClaimSent}
                      onChange={(e) => handleInputChange("dateOfClaimSent", e.target.value)}
                    />
                  </div>
                  
                  {/* Query/Response Tracking Fields - LIFE INSURANCE (Value + Date Pairs) */}
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="firstQueryRaiseByInsuranceTeam">1st - Query raise by Insurance Team (Value)</Label>
                      <Input
                        id="firstQueryRaiseByInsuranceTeam"
                        type="text"
                        value={formData.firstQueryRaiseByInsuranceTeam}
                        onChange={(e) => handleInputChange("firstQueryRaiseByInsuranceTeam", e.target.value)}
                        placeholder="Enter value"
                        data-testid="input-firstQueryRaiseByInsuranceTeam"
                      />
                    </div>
                    <div>
                      <Label htmlFor="firstQueryRaiseByInsuranceTeamDate">1st - Query raise by Insurance Team (Date)</Label>
                      <Input
                        id="firstQueryRaiseByInsuranceTeamDate"
                        type="date"
                        value={formData.firstQueryRaiseByInsuranceTeamDate}
                        onChange={(e) => handleInputChange("firstQueryRaiseByInsuranceTeamDate", e.target.value)}
                        data-testid="input-firstQueryRaiseByInsuranceTeamDate"
                      />
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="firstQueryIntimationByLmf">1st - Query Intimation by LMF (Value)</Label>
                      <Input
                        id="firstQueryIntimationByLmf"
                        type="text"
                        value={formData.firstQueryIntimationByLmf}
                        onChange={(e) => handleInputChange("firstQueryIntimationByLmf", e.target.value)}
                        placeholder="Enter value"
                        data-testid="input-firstQueryIntimationByLmf"
                      />
                    </div>
                    <div>
                      <Label htmlFor="firstQueryIntimationByLmfDate">1st - Query Intimation by LMF (Date)</Label>
                      <Input
                        id="firstQueryIntimationByLmfDate"
                        type="date"
                        value={formData.firstQueryIntimationByLmfDate}
                        onChange={(e) => handleInputChange("firstQueryIntimationByLmfDate", e.target.value)}
                        data-testid="input-firstQueryIntimationByLmfDate"
                      />
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="firstResponseFromClient">1st - Response from Client (Value)</Label>
                      <Input
                        id="firstResponseFromClient"
                        type="text"
                        value={formData.firstResponseFromClient}
                        onChange={(e) => handleInputChange("firstResponseFromClient", e.target.value)}
                        placeholder="Enter value"
                        data-testid="input-firstResponseFromClient"
                      />
                    </div>
                    <div>
                      <Label htmlFor="firstResponseFromClientDate">1st - Response from Client (Date)</Label>
                      <Input
                        id="firstResponseFromClientDate"
                        type="date"
                        value={formData.firstResponseFromClientDate}
                        onChange={(e) => handleInputChange("firstResponseFromClientDate", e.target.value)}
                        data-testid="input-firstResponseFromClientDate"
                      />
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="firstDocSubmissionByLmf">1st - Document submission by LMF (Value)</Label>
                      <Input
                        id="firstDocSubmissionByLmf"
                        type="text"
                        value={formData.firstDocSubmissionByLmf}
                        onChange={(e) => handleInputChange("firstDocSubmissionByLmf", e.target.value)}
                        placeholder="Enter value"
                        data-testid="input-firstDocSubmissionByLmf"
                      />
                    </div>
                    <div>
                      <Label htmlFor="firstDocSubmissionByLmfDate">1st - Document submission by LMF (Date)</Label>
                      <Input
                        id="firstDocSubmissionByLmfDate"
                        type="date"
                        value={formData.firstDocSubmissionByLmfDate}
                        onChange={(e) => handleInputChange("firstDocSubmissionByLmfDate", e.target.value)}
                        data-testid="input-firstDocSubmissionByLmfDate"
                      />
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="secondQueryRaiseByInsuranceTeam">2nd - Query raise by Insurance Team (Value)</Label>
                      <Input
                        id="secondQueryRaiseByInsuranceTeam"
                        type="text"
                        value={formData.secondQueryRaiseByInsuranceTeam}
                        onChange={(e) => handleInputChange("secondQueryRaiseByInsuranceTeam", e.target.value)}
                        placeholder="Enter value"
                        data-testid="input-secondQueryRaiseByInsuranceTeam"
                      />
                    </div>
                    <div>
                      <Label htmlFor="secondQueryRaiseByInsuranceTeamDate">2nd - Query raise by Insurance Team (Date)</Label>
                      <Input
                        id="secondQueryRaiseByInsuranceTeamDate"
                        type="date"
                        value={formData.secondQueryRaiseByInsuranceTeamDate}
                        onChange={(e) => handleInputChange("secondQueryRaiseByInsuranceTeamDate", e.target.value)}
                        data-testid="input-secondQueryRaiseByInsuranceTeamDate"
                      />
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="secondQueryIntimationByLmf">2nd - Query Intimation by LMF (Value)</Label>
                      <Input
                        id="secondQueryIntimationByLmf"
                        type="text"
                        value={formData.secondQueryIntimationByLmf}
                        onChange={(e) => handleInputChange("secondQueryIntimationByLmf", e.target.value)}
                        placeholder="Enter value"
                        data-testid="input-secondQueryIntimationByLmf"
                      />
                    </div>
                    <div>
                      <Label htmlFor="secondQueryIntimationByLmfDate">2nd - Query Intimation by LMF (Date)</Label>
                      <Input
                        id="secondQueryIntimationByLmfDate"
                        type="date"
                        value={formData.secondQueryIntimationByLmfDate}
                        onChange={(e) => handleInputChange("secondQueryIntimationByLmfDate", e.target.value)}
                        data-testid="input-secondQueryIntimationByLmfDate"
                      />
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="secondResponseFromClient">2nd - Response from Client (Value)</Label>
                      <Input
                        id="secondResponseFromClient"
                        type="text"
                        value={formData.secondResponseFromClient}
                        onChange={(e) => handleInputChange("secondResponseFromClient", e.target.value)}
                        placeholder="Enter value"
                        data-testid="input-secondResponseFromClient"
                      />
                    </div>
                    <div>
                      <Label htmlFor="secondResponseFromClientDate">2nd - Response from Client (Date)</Label>
                      <Input
                        id="secondResponseFromClientDate"
                        type="date"
                        value={formData.secondResponseFromClientDate}
                        onChange={(e) => handleInputChange("secondResponseFromClientDate", e.target.value)}
                        data-testid="input-secondResponseFromClientDate"
                      />
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="secondDocSubmissionByLmf">2nd - Document submission by LMF (Value)</Label>
                      <Input
                        id="secondDocSubmissionByLmf"
                        type="text"
                        value={formData.secondDocSubmissionByLmf}
                        onChange={(e) => handleInputChange("secondDocSubmissionByLmf", e.target.value)}
                        placeholder="Enter value"
                        data-testid="input-secondDocSubmissionByLmf"
                      />
                    </div>
                    <div>
                      <Label htmlFor="secondDocSubmissionByLmfDate">2nd - Document submission by LMF (Date)</Label>
                      <Input
                        id="secondDocSubmissionByLmfDate"
                        type="date"
                        value={formData.secondDocSubmissionByLmfDate}
                        onChange={(e) => handleInputChange("secondDocSubmissionByLmfDate", e.target.value)}
                        data-testid="input-secondDocSubmissionByLmfDate"
                      />
                    </div>
                  </div>
                  
                  {/* 28. COI */}
                  <div>
                    <Label htmlFor="coi">COI</Label>
                    <Input
                      id="coi"
                      value={formData.coi}
                      onChange={(e) => handleInputChange("coi", e.target.value)}
                    />
                  </div>
                  
                  {/* 29. Beneficiary Name */}
                  <div>
                    <Label htmlFor="beneficiaryName">Beneficiary Name</Label>
                    <Input
                      id="beneficiaryName"
                      value={formData.beneficiaryName}
                      onChange={(e) => handleInputChange("beneficiaryName", e.target.value)}
                    />
                  </div>
                  
                  {/* 30. Bank Name */}
                  <div>
                    <Label htmlFor="bankName">Bank Name</Label>
                    <Input
                      id="bankName"
                      value={formData.bankName}
                      onChange={(e) => handleInputChange("bankName", e.target.value)}
                    />
                  </div>
                  
                  {/* 31. Bank Account No */}
                  <div>
                    <Label htmlFor="bankAccountNo">Bank Account No</Label>
                    <Input
                      id="bankAccountNo"
                      value={formData.bankAccountNo}
                      onChange={(e) => handleInputChange("bankAccountNo", e.target.value)}
                    />
                  </div>
                  
                  {/* 32. IFSC Code */}
                  <div>
                    <Label htmlFor="ifscCode">IFSC Code</Label>
                    <Input
                      id="ifscCode"
                      value={formData.ifscCode}
                      onChange={(e) => handleInputChange("ifscCode", e.target.value)}
                    />
                  </div>
                  
                  {/* 33. NEFT (Light) */}
                  <div>
                    <Label htmlFor="neftLight">NEFT (Light)</Label>
                    <Input
                      id="neftLight"
                      type="date"
                      value={formData.neftLight}
                      onChange={(e) => handleInputChange("neftLight", e.target.value)}
                    />
                  </div>
                  
                  {/* 34. ICL Status */}
                  <div>
                    <Label htmlFor="iclStatus">ICL Status</Label>
                    <Select value={formData.iclStatus} onValueChange={(value) => handleInputChange("iclStatus", value)}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select Status" />
                      </SelectTrigger>
                      <SelectContent>
                        {ICL_STATUS_OPTIONS.map(status => (
                          <SelectItem key={status.value} value={status.value}>{status.label}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  
                  {/* 35. Date of Insurance Loan Closed */}
                  <div>
                    <Label htmlFor="dateOfInsuranceLoanClosed">Date of Insurance Loan Closed</Label>
                    <Input
                      id="dateOfInsuranceLoanClosed"
                      type="date"
                      value={formData.dateOfInsuranceLoanClosed}
                      onChange={(e) => handleInputChange("dateOfInsuranceLoanClosed", e.target.value)}
                    />
                  </div>
                  
                  {/* 36. Claim Status */}
                  <div>
                    <Label htmlFor="claimStatus">Claim Status</Label>
                    <Select value={formData.claimStatus} onValueChange={(value) => handleInputChange("claimStatus", value)}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select Status" />
                      </SelectTrigger>
                      <SelectContent>
                        {LIFE_INSURANCE_CLAIM_STATUSES.map(status => (
                          <SelectItem key={status.value} value={status.value}>{status.label}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  
                  {/* 37. Remark 1 */}
                  <div className="col-span-2">
                    <Label htmlFor="remark1">Remark 1</Label>
                    <Textarea
                      id="remark1"
                      value={formData.remark1}
                      onChange={(e) => handleInputChange("remark1", e.target.value)}
                    />
                  </div>
                  
                  
                  {/* 39. Final Remarks */}
                  <div>
                    <Label htmlFor="finalRemarks">Final Remarks</Label>
                    <Select value={formData.finalRemarks} onValueChange={(value) => handleInputChange("finalRemarks", value)}>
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
                  
                  {/* 40. Client NEFT Date (placed below NEFT date) */}
                  <div>
                    <Label htmlFor="clientNeftDate">Client NEFT Date</Label>
                    <Input
                      id="clientNeftDate"
                      type="date"
                      value={formData.clientNeftDate}
                      onChange={(e) => handleInputChange("clientNeftDate", e.target.value)}
                    />
                  </div>
                  
                  {/* 41. Team's Remark */}
                  <div>
                    <Label htmlFor="teamsRemark">Team's Remark</Label>
                    <Textarea
                      id="teamsRemark"
                      value={formData.teamsRemark}
                      onChange={(e) => handleInputChange("teamsRemark", e.target.value)}
                    />
                  </div>
                  
                  {/* 42. Loan Status */}
                  <div>
                    <Label htmlFor="loanStatus">Loan Status</Label>
                    <Input
                      id="loanStatus"
                      value={formData.loanStatus}
                      onChange={(e) => handleInputChange("loanStatus", e.target.value)}
                    />
                  </div>
                </>
              )}
              
              {/* USER FORM - Unchanged */}
              {type === "user" && (
                <>
                  <div>
                    <Label htmlFor="name">Name</Label>
                    <Input
                      id="name"
                      value={formData.name}
                      onChange={(e) => handleInputChange("name", e.target.value)}
                      required
                    />
                  </div>
                  <div>
                    <Label htmlFor="email">Email</Label>
                    <Input
                      id="email"
                      type="email"
                      value={formData.email}
                      onChange={(e) => handleInputChange("email", e.target.value)}
                      required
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
                        <SelectItem value="editor">Editor</SelectItem>
                        <SelectItem value="viewer">Viewer</SelectItem>
                        <SelectItem value="auditor">Auditor</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label htmlFor="password">{mode === "add" ? "Password" : "New Password (leave blank to keep current)"}</Label>
                    <Input
                      id="password"
                      type="password"
                      value={formData.password}
                      onChange={(e) => handleInputChange("password", e.target.value)}
                      required={mode === "add"}
                    />
                  </div>
                </>
              )}
            </div>
            
            <DialogFooter className="flex-shrink-0">
              <Button type="button" variant="outline" onClick={onClose}>
                Cancel
              </Button>
              <Button type="submit" disabled={isAutoPopulating}>
                {mode === "add" ? "Add" : "Update"}
              </Button>
            </DialogFooter>
          </form>
        </div>
      </DialogContent>
    </Dialog>
  );
}