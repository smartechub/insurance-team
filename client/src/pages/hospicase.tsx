import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Sidebar } from "@/components/layout/sidebar";
import { DataTable } from "@/components/shared/data-table";
import { StatsCard } from "@/components/shared/stats-card";
import { NewAddEditModal as AddEditModal } from "@/components/modals/new-add-edit-modal";
import { ViewModal } from "@/components/modals/view-modal";
import { DeleteModal } from "@/components/modals/delete-modal";
import { ImportModal } from "@/components/modals/import-modal";
import { DataPagination } from "@/components/shared/data-pagination";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { getAuthState } from "@/lib/auth";
import { apiRequest } from "@/lib/queryClient";
import { useIsMobile } from "@/hooks/use-mobile";
import { HOSPITALS, HOSPICASE_CLAIM_STATUSES, STATES, BRANCHES } from "@/lib/constants";
import { getStateLabel, getBranchLabel, getHospicaseInsurerLabel, getHospicaseClaimStatusLabel, getInsuredPersonLabel } from "@/lib/displayUtils";
import { useAuth } from "@/contexts/AuthContext";
import { PERMISSIONS } from "@shared/permissions";
import { 
  Plus, 
  Upload, 
  Download, 
  Search,
  RotateCcw,
  ClipboardList,
  Clock,
  CheckCircle2,
  XCircle,
  Menu
} from "lucide-react";

export default function Hospicase() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const isMobile = useIsMobile();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { user } = getAuthState();
  const { hasPermission } = useAuth();

  // Advanced Filters
  const [filters, setFilters] = useState({
    search: "",
    claimId: "",
    clientName: "",
    clientId: "",
    loanId: "",
    centarName: "",
    insurerName: "",
    state: "all",
    branch: "all",
    hospital: "all",
    treatment: "",
    claimStatus: "all",
    admissionDateFrom: "",
    admissionDateTo: "",
    dischargeDateFrom: "",
    dischargeDateTo: "",
    claimAmountFrom: "",
    claimAmountTo: "",
    settlementStatus: "all",
    bucket: "all",
    days: ""
  });

  // Pagination state
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 50
  });

  // Modals
  const [addEditModal, setAddEditModal] = useState<{
    open: boolean;
    mode: "add" | "edit";
    data?: any;
  }>({ open: false, mode: "add" });
  
  const [importModal, setImportModal] = useState(false);
  const [deleteModal, setDeleteModal] = useState<{
    open: boolean;
    data?: any;
  }>({ open: false });
  
  const [viewModal, setViewModal] = useState<{
    open: boolean;
    data?: any;
  }>({ open: false });

  // Queries
  const { data: paginatedData, isLoading } = useQuery({
    queryKey: ["/api/hospicase", filters, pagination],
    queryFn: async () => {
      const searchParams = new URLSearchParams();
      Object.entries(filters).forEach(([key, value]) => {
        if (value && value !== "all") searchParams.append(key, value);
      });
      searchParams.append("page", pagination.page.toString());
      searchParams.append("limit", pagination.limit.toString());
      
      const response = await fetch(`/api/hospicase?${searchParams}`, {
        headers: {
          'Authorization': `Bearer ${getAuthState().token}`
        }
      });
      if (!response.ok) throw new Error("Failed to fetch claims");
      return response.json();
    },
  });

  const claims = paginatedData?.data || [];
  const paginationInfo = paginatedData?.pagination;

  const { data: stats } = useQuery({
    queryKey: ["/api/dashboard/stats"],
  });

  const hospicaseStats = stats?.hospicase || { total: 0, pending: 0, settled: 0, rejected: 0 };

  // Mutations
  const createMutation = useMutation({
    mutationFn: async (data: any) => {
      const response = await apiRequest("POST", "/api/hospicase", data);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/hospicase"] });
      queryClient.invalidateQueries({ queryKey: ["/api/dashboard/stats"] });
      toast({
        title: "Success",
        description: "Hospicase claim created successfully",
      });
    },
    onError: (error: unknown) => {
      console.error("Create mutation error:", error);
      let errorMessage = "Failed to create claim";
      
      if (error.response) {
        try {
          const errorData = typeof error.response === 'string' ? JSON.parse(error.response) : error.response;
          if (errorData.errors && Array.isArray(errorData.errors)) {
            errorMessage = errorData.errors.join(", ");
          } else if (errorData.message) {
            errorMessage = errorData.message;
          }
        } catch (e) {
          errorMessage = error.message || "Failed to create claim";
        }
      } else {
        errorMessage = error.message || "Failed to create claim";
      }
      
      toast({
        title: "Error",
        description: errorMessage,
        variant: "destructive",
      });
    },
  });

  const updateMutation = useMutation({
    mutationFn: async ({ id, data }: { id: number; data: any }) => {
      const response = await apiRequest("PUT", `/api/hospicase/${id}`, data);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/hospicase"] });
      queryClient.invalidateQueries({ queryKey: ["/api/dashboard/stats"] });
      toast({
        title: "Success",
        description: "Hospicase claim updated successfully",
      });
    },
    onError: (error: any) => {
      console.error("Update mutation error:", error);
      let errorMessage = "Failed to update claim";
      
      if (error.response) {
        try {
          const errorData = typeof error.response === 'string' ? JSON.parse(error.response) : error.response;
          if (errorData.errors && Array.isArray(errorData.errors)) {
            errorMessage = errorData.errors.join(", ");
          } else if (errorData.message) {
            errorMessage = errorData.message;
          }
        } catch (e) {
          errorMessage = error.message || "Failed to update claim";
        }
      } else {
        errorMessage = error.message || "Failed to update claim";
      }
      
      toast({
        title: "Error",
        description: errorMessage,
        variant: "destructive",
      });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: number) => {
      const response = await apiRequest("DELETE", `/api/hospicase/${id}`);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/hospicase"] });
      queryClient.invalidateQueries({ queryKey: ["/api/dashboard/stats"] });
      toast({
        title: "Success",
        description: "Hospicase claim deleted successfully",
      });
    },
    onError: (error: any) => {
      console.error("Delete mutation error:", error);
      let errorMessage = "Failed to delete claim";
      
      if (error.response) {
        try {
          const errorData = typeof error.response === 'string' ? JSON.parse(error.response) : error.response;
          if (errorData.errors && Array.isArray(errorData.errors)) {
            errorMessage = errorData.errors.join(", ");
          } else if (errorData.message) {
            errorMessage = errorData.message;
          }
        } catch (e) {
          errorMessage = error.message || "Failed to delete claim";
        }
      } else {
        errorMessage = error.message || "Failed to delete claim";
      }
      
      toast({
        title: "Error",
        description: errorMessage,
        variant: "destructive",
      });
    },
  });

  // Handlers
  const handleAddEdit = (data: any) => {
    if (addEditModal.mode === "add") {
      createMutation.mutate(data);
    } else {
      updateMutation.mutate({ id: addEditModal.data.id, data });
    }
    setAddEditModal({ open: false, mode: "add" });
  };

  const handleDelete = () => {
    deleteMutation.mutate(deleteModal.data.id);
    setDeleteModal({ open: false });
  };

  const handleImport = async (file: File, options: any) => {
    const formData = new FormData();
    formData.append("file", file);
    formData.append("options", JSON.stringify(options));

    try {
      const response = await apiRequest("POST", "/api/hospicase/import", formData);
      const result = await response.json();
      
      queryClient.invalidateQueries({ queryKey: ["/api/hospicase"] });
      
      toast({
        title: "Import Successful",
        description: `Imported ${result.successCount} records successfully`,
      });
    } catch (error) {
      toast({
        title: "Import Failed",
        description: error.message,
        variant: "destructive",
      });
    }
  };

  const handleExport = async () => {
    try {
      const { token } = getAuthState();
      const searchParams = new URLSearchParams();
      Object.entries(filters).forEach(([key, value]) => {
        if (value) searchParams.append(key, value);
      });
      
      const response = await fetch(`/api/hospicase-export?${searchParams}`, {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });
      
      if (response.status === 401) {
        toast({
          title: "Authentication Required",
          description: "Your session has expired. Please logout and login again.",
          variant: "destructive",
        });
        return;
      }
      
      if (!response.ok) throw new Error("Export failed");
      
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `hospicase-claims-${new Date().toISOString().split('T')[0]}.xlsx`;
      a.click();
      window.URL.revokeObjectURL(url);
      
      toast({
        title: "Export Successful",
        description: "Hospicase claims exported successfully",
      });
    } catch (error) {
      toast({
        title: "Export Failed",
        description: "Failed to export data",
        variant: "destructive",
      });
    }
  };

  const handleTemplateDownload = async () => {
    try {
      const response = await fetch('/api/hospicase/template', {
        headers: {
          'Authorization': `Bearer ${getAuthState().token}`
        }
      });
      
      if (!response.ok) throw new Error("Template download failed");
      
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'hospicase-template.csv';
      a.click();
      window.URL.revokeObjectURL(url);
      
      toast({
        title: "Template Downloaded",
        description: "Hospicase template downloaded successfully",
      });
    } catch (error) {
      toast({
        title: "Download Failed",
        description: "Failed to download template",
        variant: "destructive",
      });
    }
  };

  const resetFilters = () => {
    setFilters({
      search: "",
      claimId: "",
      clientName: "",
      clientId: "",
      loanId: "",
      centarName: "",
      insurerName: "",
      state: "all",
      branch: "all",
      hospital: "all",
      treatment: "",
      claimStatus: "all",
      admissionDateFrom: "",
      admissionDateTo: "",
      dischargeDateFrom: "",
      dischargeDateTo: "",
      claimAmountFrom: "",
      claimAmountTo: "",
      settlementStatus: "all",
      bucket: "all",
      days: ""
    });
  };

  // Table columns
  const columns = [
    { 
      key: "recDate", 
      label: "Doc Received Date",
      render: (value: string) => {
        if (!value) return "N/A";
        try {
          const date = new Date(value);
          if (isNaN(date.getTime())) return "Invalid Date";
          return date.toLocaleDateString('en-IN', { 
            day: '2-digit', 
            month: '2-digit', 
            year: 'numeric' 
          });
        } catch (error) {
          return "Invalid Date";
        }
      }
    },
    { 
      key: "insurerName", 
      label: "Insurer Name",
      render: (value: string) => getHospicaseInsurerLabel(value)
    },
    { 
      key: "state", 
      label: "State",
      render: (value: string) => getStateLabel(value)
    },
    { 
      key: "branch", 
      label: "Branch Name",
      render: (value: string) => getBranchLabel(value)
    },
    { key: "clientId", label: "Client ID" },
    { key: "loanId", label: "Loan ID" },
    { key: "centarName", label: "Centre Name" },
    { key: "clientName", label: "Client Name" },
    { key: "nameOfInsuredPerson", label: "Name of Insured Person" },
    { 
      key: "clientSpouse", 
      label: "Insured Person",
      render: (value: string) => getInsuredPersonLabel(value)
    },
    { key: "spouseName", label: "Spouse Name" },
    { 
      key: "dateOfAdmission", 
      label: "Date of Admission",
      render: (value: string) => {
        if (!value) return "N/A";
        try {
          const date = new Date(value);
          if (isNaN(date.getTime())) return "Invalid Date";
          return date.toLocaleDateString('en-IN', { 
            day: '2-digit', 
            month: '2-digit', 
            year: 'numeric' 
          });
        } catch (error) {
          return "Invalid Date";
        }
      }
    },
    { 
      key: "dateOfDischarge", 
      label: "Date of Discharge",
      render: (value: string) => {
        if (!value) return "N/A";
        try {
          const date = new Date(value);
          if (isNaN(date.getTime())) return "Invalid Date";
          return date.toLocaleDateString('en-IN', { 
            day: '2-digit', 
            month: '2-digit', 
            year: 'numeric' 
          });
        } catch (error) {
          return "Invalid Date";
        }
      }
    },
    { key: "daysHospitalized", label: "Days (Admitted)" },
    { 
      key: "claimAmount", 
      label: "Claim Amount",
      render: (value: string) => value ? `₹${Number(value)?.toLocaleString()}` : "N/A"
    },
    { 
      key: "claimStatus", 
      label: "Claim Status",
      render: (value: string) => getHospicaseClaimStatusLabel(value)
    },
  ];

  const isAdmin = user?.role === "admin";
  const canCreate = hasPermission(PERMISSIONS.HOSPICASE_CREATE);
  const canEdit = hasPermission(PERMISSIONS.HOSPICASE_EDIT);
  const canDelete = hasPermission(PERMISSIONS.HOSPICASE_DELETE);
  const canImport = hasPermission(PERMISSIONS.HOSPICASE_IMPORT);
  const canExport = hasPermission(PERMISSIONS.HOSPICASE_EXPORT);
  const hospicaseStatsData = hospicaseStats;

  return (
    <div className="min-h-screen bg-gray-50">
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      
      <div className={`${isMobile ? "" : "ml-80"} p-4 sm:p-6`}>
        <div className="flex justify-between items-center mb-6">
          <div className="flex items-center gap-4">
            {isMobile && (
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setSidebarOpen(true)}
                className="p-2 mobile-menu-btn bg-white shadow-md hover:bg-gray-50 border"
                aria-label="Open menu"
              >
                <Menu className="w-5 h-5 text-gray-700" />
              </Button>
            )}
            <div>
              <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">Hospicase Claims</h1>
              <p className="text-gray-600 mt-1 text-sm sm:text-base">Track and manage hospital insurance claims</p>
            </div>
          </div>
          <div className="flex gap-2">
            {canImport && (
              <Button
                variant="outline"
                onClick={handleTemplateDownload}
              >
                <Download className="w-4 h-4 mr-2" />
                Download Template
              </Button>
            )}
            {canImport && (
              <Button
                variant="outline"
                onClick={() => setImportModal(true)}
              >
                <Upload className="w-4 h-4 mr-2" />
                Import
              </Button>
            )}
            {canExport && (
              <Button
                variant="outline"
                onClick={handleExport}
              >
                <Download className="w-4 h-4 mr-2" />
                Export
              </Button>
            )}
            {canCreate && (
              <Button
                onClick={() => setAddEditModal({ open: true, mode: "add" })}
              >
                <Plus className="w-4 h-4 mr-2" />
                Add New Claim
              </Button>
            )}
          </div>
        </div>

        {/* Summary Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
          <StatsCard
            title="Total Claims"
            value={hospicaseStats.total}
            icon={ClipboardList}
            iconColor="text-blue-600"
          />
          <StatsCard
            title="Pending"
            value={hospicaseStats.pending}
            icon={Clock}
            iconColor="text-yellow-600"
          />
          <StatsCard
            title="Settled"
            value={hospicaseStats.settled}
            icon={CheckCircle2}
            iconColor="text-green-600"
          />
          <StatsCard
            title="Rejected"
            value={hospicaseStats.rejected}
            icon={XCircle}
            iconColor="text-red-600"
          />
        </div>


        {/* Search and Filters */}
        <div className="search-filters mb-6">
          <div className="grid grid-cols-1 md:grid-cols-5 gap-4 items-end">
            <div className="md:col-span-1">
              <Label htmlFor="search">Search</Label>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                <Input
                  id="search"
                  placeholder="Search by Client ID, Loan ID, Client Name, Center ID, Center Name..."
                  value={filters.search}
                  onChange={(e) => setFilters(prev => ({ ...prev, search: e.target.value }))}
                  className="pl-10"
                />
              </div>
            </div>
            <div>
              <Label htmlFor="claimStatus">Claim Status</Label>
              <Select value={filters.claimStatus} onValueChange={(value) => setFilters(prev => ({ ...prev, claimStatus: value }))}>
                <SelectTrigger>
                  <SelectValue placeholder="All Status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Status</SelectItem>
                  {HOSPICASE_CLAIM_STATUSES.map((status) => (
                    <SelectItem key={status.value} value={status.value}>
                      {status.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label htmlFor="state">State</Label>
              <Select value={filters.state} onValueChange={(value) => setFilters(prev => ({ ...prev, state: value }))}>
                <SelectTrigger>
                  <SelectValue placeholder="All States" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All States</SelectItem>
                  {STATES.map((state) => (
                    <SelectItem key={state.value} value={state.value}>
                      {state.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label htmlFor="branch">Branch</Label>
              <Select value={filters.branch} onValueChange={(value) => setFilters(prev => ({ ...prev, branch: value }))}>
                <SelectTrigger>
                  <SelectValue placeholder="All Branches" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Branches</SelectItem>
                  {BRANCHES
                    .filter(branch => filters.state === "all" || branch.state === filters.state)
                    .map((branch) => (
                      <SelectItem key={branch.value} value={branch.value}>
                        {branch.label}
                      </SelectItem>
                    ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>&nbsp;</Label>
              <div className="flex gap-2">
                <Button variant="outline" onClick={resetFilters}>
                  <RotateCcw className="w-4 h-4 mr-2" />
                  Reset
                </Button>
              </div>
            </div>
          </div>
        </div>

        {/* Data Table */}
        <div className="space-y-4">
          <DataTable
            data={claims}
            columns={columns}
            onView={(row) => {
              setViewModal({ open: true, data: row });
            }}
            onEdit={canEdit ? (row) => setAddEditModal({ open: true, mode: "edit", data: row }) : undefined}
            onDelete={canDelete ? (row) => setDeleteModal({ open: true, data: row }) : undefined}
            isLoading={isLoading}
            canEdit={canEdit}
            canDelete={canDelete}
          />
          
          {paginationInfo && (
            <DataPagination
              pagination={paginationInfo}
              onPageChange={(newPage) => setPagination(prev => ({ ...prev, page: newPage }))}
              onLimitChange={(newLimit) => setPagination({ page: 1, limit: newLimit })}
            />
          )}
        </div>

        {/* Modals */}
        <AddEditModal
          isOpen={addEditModal.open}
          onClose={() => setAddEditModal({ open: false, mode: "add" })}
          onSave={handleAddEdit}
          data={addEditModal.data}
          type="hospicase"
          mode={addEditModal.mode}
        />

        <ImportModal
          isOpen={importModal}
          onClose={() => setImportModal(false)}
          onImport={handleImport}
          type="hospicase"
        />

        <DeleteModal
          isOpen={deleteModal.open}
          onClose={() => setDeleteModal({ open: false })}
          onConfirm={handleDelete}
          title="Are you sure you want to delete this claim?"
          description="This action cannot be undone. The claim will be permanently deleted from the system."
          isLoading={deleteMutation.isPending}
        />

        <ViewModal
          isOpen={viewModal.open}
          onClose={() => setViewModal({ open: false })}
          data={viewModal.data}
          type="hospicase"
        />
      </div>
    </div>
  );
}
