import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { Sidebar } from "@/components/layout/sidebar";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { useToast } from "@/hooks/use-toast";
import { useIsMobile } from "@/hooks/use-mobile";
import { useAuth } from "@/contexts/AuthContext";
import { PERMISSIONS } from "@shared/permissions";
import { apiRequest } from "@/lib/queryClient";
import { type MasterSheetEntry, type InsertMasterSheet } from "@shared/schema";
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle, 
  DialogTrigger 
} from "@/components/ui/dialog";
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from "@/components/ui/table";
import { 
  Plus, 
  Edit, 
  Trash2, 
  Download, 
  Upload, 
  FileSpreadsheet,
  Search,
  RotateCcw
} from "lucide-react";
import { DataPagination } from "@/components/shared/data-pagination";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { getAuthState } from "@/lib/auth";
import { STATES, BRANCHES } from "@/lib/constants";

export default function MasterSheet() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const isMobile = useIsMobile();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { hasPermission } = useAuth();
  // Advanced Filters
  const [filters, setFilters] = useState({
    search: "",
    state: "all",
    branch: "all"
  });

  // Pagination state
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 50
  });
  
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingEntry, setEditingEntry] = useState<MasterSheetEntry | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [isImportDialogOpen, setIsImportDialogOpen] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [importOptions, setImportOptions] = useState({
    skipDuplicates: true,
    validateData: true,
  });

  const [formData, setFormData] = useState({
    state: "",
    branchName: "",
    clientId: "",
    loanId: "",
    clientName: "",
    spouseName: "",
    centerId: "",
    centreName: "",
    clientAge: "",
    dateOfBirth: "",
    loanAmount: "",
    loanName: "",
    disbursedDate: "",
    fundName: "",
    loanPurpose: "",
  });

  const { data: paginatedData, isLoading, refetch } = useQuery({
    queryKey: ["/api/master-sheet", filters, pagination],
    queryFn: async () => {
      const searchParams = new URLSearchParams();
      Object.entries(filters).forEach(([key, value]) => {
        if (value && value !== "all") searchParams.append(key, value);
      });
      searchParams.append("page", pagination.page.toString());
      searchParams.append("limit", pagination.limit.toString());
      
      const response = await fetch(`/api/master-sheet?${searchParams}`, {
        headers: {
          'Authorization': `Bearer ${getAuthState().token}`
        }
      });
      if (!response.ok) throw new Error("Failed to fetch master sheet entries");
      return response.json();
    },
    enabled: hasPermission(PERMISSIONS.MASTER_SHEET_VIEW),
  });

  const entries = paginatedData?.data || [];
  const paginationInfo = paginatedData?.pagination;

  const createMutation = useMutation({
    mutationFn: async (data: any) => {
      const response = await apiRequest("POST", "/api/master-sheet", data);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/master-sheet"] });
      setIsDialogOpen(false);
      resetForm();
      toast({
        title: "Success",
        description: "Master sheet entry created successfully",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to create master sheet entry",
        variant: "destructive",
      });
    },
  });

  const updateMutation = useMutation({
    mutationFn: async ({ id, data }: { id: number; data: any }) => {
      const response = await apiRequest("PUT", `/api/master-sheet/${id}`, data);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/master-sheet"] });
      setIsDialogOpen(false);
      setEditingEntry(null);
      resetForm();
      toast({
        title: "Success",
        description: "Master sheet entry updated successfully",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to update master sheet entry",
        variant: "destructive",
      });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: number) => {
      const response = await apiRequest("DELETE", `/api/master-sheet/${id}`);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/master-sheet"] });
      toast({
        title: "Success",
        description: "Master sheet entry deleted successfully",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to delete master sheet entry",
        variant: "destructive",
      });
    },
  });

  const resetForm = () => {
    setFormData({
      state: "",
      branchName: "",
      clientId: "",
      loanId: "",
      clientName: "",
      spouseName: "",
      centerId: "",
      centreName: "",
      clientAge: "",
      dateOfBirth: "",
      loanAmount: "",
      loanName: "",
      disbursedDate: "",
      fundName: "",
      loanPurpose: "",
    });
    setEditingEntry(null);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (editingEntry) {
      updateMutation.mutate({ id: editingEntry.id, data: formData });
    } else {
      createMutation.mutate(formData);
    }
  };

  const handleEdit = (entry: MasterSheetEntry) => {
    setEditingEntry(entry);
    setFormData({
      state: entry.state || "",
      branchName: entry.branchName || "",
      clientId: entry.clientId || "",
      loanId: entry.loanId || "",
      clientName: entry.clientName || "",
      spouseName: entry.spouseName || "",
      centerId: entry.centerId || "",
      centreName: entry.centreName || "",
      clientAge: entry.clientAge?.toString() || "",
      dateOfBirth: entry.dateOfBirth ? entry.dateOfBirth.toString().split('T')[0] : "",
      loanAmount: entry.loanAmount?.toString() || "",
      loanName: entry.loanName || "",
      disbursedDate: entry.disbursedDate ? entry.disbursedDate.toString().split('T')[0] : "",
      fundName: entry.fundName || "",
      loanPurpose: entry.loanPurpose || "",
    });
    setIsDialogOpen(true);
  };

  const handleDelete = (id: number) => {
    if (confirm("Are you sure you want to delete this entry?")) {
      deleteMutation.mutate(id);
    }
  };

  const handleExport = async () => {
    try {
      const { token } = getAuthState();
      const searchParams = new URLSearchParams();
      Object.entries(filters).forEach(([key, value]) => {
        if (value && value !== "all") searchParams.append(key, value);
      });
      
      const response = await fetch(`/api/master-sheet-export?${searchParams}`, {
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
      a.download = `master-sheet-${new Date().toISOString().split('T')[0]}.xlsx`;
      a.click();
      window.URL.revokeObjectURL(url);
      
      toast({
        title: "Export Successful",
        description: "Master sheet data exported successfully",
      });
    } catch (error) {
      toast({
        title: "Export Failed",
        description: "Failed to export data",
        variant: "destructive",
      });
    }
  };

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const validTypes = [
        "text/csv",
        "application/vnd.ms-excel",
        "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
      ];
      
      if (!validTypes.includes(file.type)) {
        toast({
          title: "Invalid File Type",
          description: "Please select a CSV or Excel file",
          variant: "destructive",
        });
        return;
      }
      
      if (file.size > 100 * 1024 * 1024) { // 100MB limit
        toast({
          title: "File Too Large",
          description: "Please select a file smaller than 100MB",
          variant: "destructive",
        });
        return;
      }
      
      setSelectedFile(file);
    } else {
      setSelectedFile(null);
    }
  };

  const handleDownloadTemplate = async () => {
    try {
      const response = await apiRequest("GET", "/api/master-sheet/template");
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "master_sheet_template.xlsx";
      a.click();
      window.URL.revokeObjectURL(url);
      
      toast({
        title: "Success",
        description: "Template downloaded successfully",
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to download template",
        variant: "destructive",
      });
    }
  };

  const handleImportData = async () => {
    if (!selectedFile) return;

    setIsUploading(true);
    
    try {
      const formData = new FormData();
      formData.append('file', selectedFile);
      formData.append('skipDuplicates', importOptions.skipDuplicates.toString());
      formData.append('validateData', importOptions.validateData.toString());
      
      const response = await apiRequest("POST", "/api/master-sheet/import", formData);
      const result = await response.json();
      
      if (result.success) {
        queryClient.invalidateQueries({ queryKey: ["/api/master-sheet"] });
        toast({
          title: "Success",
          description: `${result.imported} entries imported successfully`,
        });
        setIsImportDialogOpen(false);
        setSelectedFile(null);
      } else {
        toast({
          title: "Error",
          description: result.error || "Failed to import master sheet",
          variant: "destructive",
        });
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to import master sheet",
        variant: "destructive",
      });
    } finally {
      setIsUploading(false);
    }
  };

  // Reset filters function
  const resetFilters = () => {
    setFilters({
      search: "",
      state: "all",
      branch: "all"
    });
    setPagination({ page: 1, limit: 50 });
  };

  // Pagination handlers
  const handlePageChange = (newPage: number) => {
    setPagination(prev => ({ ...prev, page: newPage }));
  };

  const handleLimitChange = (newLimit: number) => {
    setPagination({ page: 1, limit: newLimit });
  };

  if (!hasPermission(PERMISSIONS.MASTER_SHEET_VIEW)) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <Card>
          <CardContent className="p-6">
            <p className="text-red-600">You don't have permission to view master sheet entries.</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      
      <div className={`${isMobile ? "" : "ml-80"} p-6`}>
        <div className="flex justify-between items-center mb-6">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Master Sheet</h1>
            <p className="text-gray-600 mt-1">Manage loan and client information</p>
          </div>
          
          <div className="flex gap-2">
            {hasPermission(PERMISSIONS.MASTER_SHEET_CREATE) && (
              <Button
                variant="outline"
                onClick={handleDownloadTemplate}
              >
                <Download className="w-4 h-4 mr-2" />
                Download Template
              </Button>
            )}
            
            {hasPermission(PERMISSIONS.MASTER_SHEET_EXPORT) && (
              <Button variant="outline" onClick={handleExport}>
                <Download className="w-4 h-4 mr-2" />
                Export
              </Button>
            )}
            
            {hasPermission(PERMISSIONS.MASTER_SHEET_CREATE) && (
              <Button
                variant="outline"
                onClick={() => setIsImportDialogOpen(true)}
                disabled={isUploading}
              >
                <Upload className="w-4 h-4 mr-2" />
                Import
              </Button>
            )}
            
            {hasPermission(PERMISSIONS.MASTER_SHEET_CREATE) && (
              <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
                <DialogTrigger asChild>
                  <Button onClick={resetForm}>
                    <Plus className="w-4 h-4 mr-2" />
                    Add Entry
                  </Button>
                </DialogTrigger>
              </Dialog>
            )}
          </div>
        </div>

        {/* Advanced Search and Filters */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Search className="w-5 h-5" />
              Search & Filters
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {/* Primary Search */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <Label>General Search</Label>
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                  <Input
                    placeholder="Search all fields..."
                    value={filters.search}
                    onChange={(e) => setFilters(prev => ({ ...prev, search: e.target.value }))}
                    className="pl-10"
                  />
                </div>
              </div>
              
              <div>
                <Label>State</Label>
                <Select value={filters.state} onValueChange={(value) => setFilters(prev => ({ ...prev, state: value }))}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select state" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All States</SelectItem>
                    {STATES.map(state => (
                      <SelectItem key={state.value} value={state.label}>{state.label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              
              <div>
                <Label>Branch</Label>
                <Select value={filters.branch} onValueChange={(value) => setFilters(prev => ({ ...prev, branch: value }))}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select branch" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Branches</SelectItem>
                    {BRANCHES.map(branch => (
                      <SelectItem key={branch.value} value={branch.label}>{branch.label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
            

            
            <div className="flex justify-end">
              <Button variant="outline" onClick={resetFilters}>
                <RotateCcw className="w-4 h-4 mr-2" />
                Reset Filters
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Data Table */}
        <Card>
          <CardContent className="p-0">
            {isLoading ? (
              <div className="p-6 text-center">Loading...</div>
            ) : (
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>State</TableHead>
                      <TableHead>Branch Name</TableHead>
                      <TableHead>Client ID</TableHead>
                      <TableHead>Loan ID</TableHead>
                      <TableHead>Client Name</TableHead>
                      <TableHead>Spouse Name</TableHead>
                      <TableHead>Center ID</TableHead>
                      <TableHead>Centre Name</TableHead>
                      <TableHead>Client Age</TableHead>
                      <TableHead>Date of Birth</TableHead>
                      <TableHead>Loan Amount</TableHead>
                      <TableHead>Loan Name</TableHead>
                      <TableHead>Disbursed Date</TableHead>
                      <TableHead>Fund Name</TableHead>
                      <TableHead>Loan Purpose</TableHead>
                      {(hasPermission(PERMISSIONS.MASTER_SHEET_EDIT) || 
                        hasPermission(PERMISSIONS.MASTER_SHEET_DELETE)) && (
                        <TableHead>Actions</TableHead>
                      )}
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {entries.map((entry) => (
                      <TableRow key={entry.id}>
                        <TableCell>{entry.state}</TableCell>
                        <TableCell>{entry.branchName}</TableCell>
                        <TableCell>{entry.clientId}</TableCell>
                        <TableCell>{entry.loanId}</TableCell>
                        <TableCell>{entry.clientName}</TableCell>
                        <TableCell>{entry.spouseName}</TableCell>
                        <TableCell>{entry.centerId}</TableCell>
                        <TableCell>{entry.centreName}</TableCell>
                        <TableCell>{entry.clientAge}</TableCell>
                        <TableCell>
                          {entry.dateOfBirth ? new Date(entry.dateOfBirth).toLocaleDateString() : ""}
                        </TableCell>
                        <TableCell>
                          {entry.loanAmount ? `₹${Number(entry.loanAmount).toLocaleString()}` : ""}
                        </TableCell>
                        <TableCell>{entry.loanName}</TableCell>
                        <TableCell>
                          {entry.disbursedDate ? new Date(entry.disbursedDate).toLocaleDateString() : ""}
                        </TableCell>
                        <TableCell>{entry.fundName}</TableCell>
                        <TableCell>{entry.loanPurpose}</TableCell>
                        {(hasPermission(PERMISSIONS.MASTER_SHEET_EDIT) || 
                          hasPermission(PERMISSIONS.MASTER_SHEET_DELETE)) && (
                          <TableCell>
                            <div className="flex gap-2">
                              {hasPermission(PERMISSIONS.MASTER_SHEET_EDIT) && (
                                <Button
                                  variant="outline"
                                  size="sm"
                                  onClick={() => handleEdit(entry)}
                                >
                                  <Edit className="w-4 h-4" />
                                </Button>
                              )}
                              {hasPermission(PERMISSIONS.MASTER_SHEET_DELETE) && (
                                <Button
                                  variant="outline"
                                  size="sm"
                                  onClick={() => handleDelete(entry.id)}
                                >
                                  <Trash2 className="w-4 h-4" />
                                </Button>
                              )}
                            </div>
                          </TableCell>
                        )}
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
                
                {entries && entries.length === 0 && (
                  <div className="p-6 text-center text-gray-500">
                    {filters.search ? "No entries found matching your search." : "No entries found."}
                  </div>
                )}
              </div>
            )}
          </CardContent>
          {paginationInfo && (
            <DataPagination
              pagination={paginationInfo}
              onPageChange={handlePageChange}
              onLimitChange={handleLimitChange}
            />
          )}
        </Card>

        {/* Add/Edit Dialog */}
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>
                {editingEntry ? "Edit Master Sheet Entry" : "Add Master Sheet Entry"}
              </DialogTitle>
            </DialogHeader>
            
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                <div>
                  <Label htmlFor="state">State</Label>
                  <Input
                    id="state"
                    value={formData.state || ""}
                    onChange={(e) => setFormData(prev => ({ ...prev, state: e.target.value }))}
                  />
                </div>
                
                <div>
                  <Label htmlFor="branchName">Branch Name</Label>
                  <Input
                    id="branchName"
                    value={formData.branchName || ""}
                    onChange={(e) => setFormData(prev => ({ ...prev, branchName: e.target.value }))}
                  />
                </div>
                
                <div>
                  <Label htmlFor="clientId">Client ID</Label>
                  <Input
                    id="clientId"
                    value={formData.clientId || ""}
                    onChange={(e) => setFormData(prev => ({ ...prev, clientId: e.target.value }))}
                  />
                </div>
                
                <div>
                  <Label htmlFor="loanId">Loan ID</Label>
                  <Input
                    id="loanId"
                    value={formData.loanId || ""}
                    onChange={(e) => setFormData(prev => ({ ...prev, loanId: e.target.value }))}
                  />
                </div>
                
                <div>
                  <Label htmlFor="clientName">Client Name</Label>
                  <Input
                    id="clientName"
                    value={formData.clientName || ""}
                    onChange={(e) => setFormData(prev => ({ ...prev, clientName: e.target.value }))}
                  />
                </div>
                
                <div>
                  <Label htmlFor="spouseName">Spouse Name</Label>
                  <Input
                    id="spouseName"
                    value={formData.spouseName || ""}
                    onChange={(e) => setFormData(prev => ({ ...prev, spouseName: e.target.value }))}
                  />
                </div>
                
                <div>
                  <Label htmlFor="centerId">Center ID</Label>
                  <Input
                    id="centerId"
                    value={formData.centerId || ""}
                    onChange={(e) => setFormData(prev => ({ ...prev, centerId: e.target.value }))}
                  />
                </div>
                
                <div>
                  <Label htmlFor="centreName">Centre Name</Label>
                  <Input
                    id="centreName"
                    value={formData.centreName || ""}
                    onChange={(e) => setFormData(prev => ({ ...prev, centreName: e.target.value }))}
                  />
                </div>
                
                <div>
                  <Label htmlFor="clientAge">Client Age</Label>
                  <Input
                    id="clientAge"
                    type="number"
                    value={formData.clientAge}
                    onChange={(e) => setFormData(prev => ({ 
                      ...prev, 
                      clientAge: e.target.value
                    }))}
                  />
                </div>
                
                <div>
                  <Label htmlFor="dateOfBirth">Date of Birth</Label>
                  <Input
                    id="dateOfBirth"
                    type="date"
                    value={formData.dateOfBirth}
                    onChange={(e) => setFormData(prev => ({ ...prev, dateOfBirth: e.target.value }))}
                  />
                </div>
                
                <div>
                  <Label htmlFor="loanAmount">Loan Amount</Label>
                  <Input
                    id="loanAmount"
                    type="number"
                    step="0.01"
                    value={formData.loanAmount}
                    onChange={(e) => setFormData(prev => ({ 
                      ...prev, 
                      loanAmount: e.target.value
                    }))}
                  />
                </div>
                
                <div>
                  <Label htmlFor="loanName">Loan Name</Label>
                  <Input
                    id="loanName"
                    value={formData.loanName || ""}
                    onChange={(e) => setFormData(prev => ({ ...prev, loanName: e.target.value }))}
                  />
                </div>
                
                <div>
                  <Label htmlFor="disbursedDate">Disbursed Date</Label>
                  <Input
                    id="disbursedDate"
                    type="date"
                    value={formData.disbursedDate}
                    onChange={(e) => setFormData(prev => ({ ...prev, disbursedDate: e.target.value }))}
                  />
                </div>
                
                <div>
                  <Label htmlFor="fundName">Fund Name</Label>
                  <Input
                    id="fundName"
                    value={formData.fundName || ""}
                    onChange={(e) => setFormData(prev => ({ ...prev, fundName: e.target.value }))}
                  />
                </div>
                
                <div className="md:col-span-2 lg:col-span-3">
                  <Label htmlFor="loanPurpose">Loan Purpose</Label>
                  <Input
                    id="loanPurpose"
                    value={formData.loanPurpose || ""}
                    onChange={(e) => setFormData(prev => ({ ...prev, loanPurpose: e.target.value }))}
                  />
                </div>
              </div>
              
              <div className="flex justify-end gap-2 pt-4">
                <Button type="button" variant="outline" onClick={() => setIsDialogOpen(false)}>
                  Cancel
                </Button>
                <Button 
                  type="submit" 
                  disabled={createMutation.isPending || updateMutation.isPending}
                >
                  {editingEntry ? "Update" : "Create"}
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>

        {/* Import Dialog */}
        <Dialog open={isImportDialogOpen} onOpenChange={setIsImportDialogOpen}>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle>Import Master Sheet Data</DialogTitle>
            </DialogHeader>
            
            <div className="space-y-6">
              {/* File Selection */}
              <div>
                <Label className="text-sm font-medium">Select CSV or Excel File</Label>
                <div className="mt-2">
                  <input
                    type="file"
                    accept=".xlsx,.csv,.xls"
                    onChange={handleFileSelect}
                    className="hidden"
                    id="import-file-upload"
                  />
                  <Button
                    variant="outline"
                    onClick={() => document.getElementById('import-file-upload')?.click()}
                    className="w-full justify-start text-left"
                  >
                    <Upload className="w-4 h-4 mr-2" />
                    {selectedFile ? selectedFile.name : "Choose File"}
                  </Button>
                </div>
                <p className="text-xs text-gray-500 mt-1">
                  Accepted formats: CSV, Excel (.xlsx, .xls). Maximum file size: 100MB
                </p>
              </div>

              {/* Import Options */}
              <div>
                <Label className="text-sm font-medium">Import Options</Label>
                <div className="mt-3 space-y-3">
                  <div className="flex items-center space-x-2">
                    <Checkbox
                      id="skipDuplicates"
                      checked={importOptions.skipDuplicates}
                      onCheckedChange={(checked) => 
                        setImportOptions(prev => ({ ...prev, skipDuplicates: !!checked }))
                      }
                    />
                    <Label htmlFor="skipDuplicates" className="text-sm">
                      Skip duplicate records
                    </Label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Checkbox
                      id="validateData"
                      checked={importOptions.validateData}
                      onCheckedChange={(checked) => 
                        setImportOptions(prev => ({ ...prev, validateData: !!checked }))
                      }
                    />
                    <Label htmlFor="validateData" className="text-sm">
                      Validate data before import
                    </Label>
                  </div>
                </div>
              </div>

              {/* Template Download */}
              <div className="bg-blue-50 p-3 rounded-lg">
                <div className="flex items-start space-x-2">
                  <div className="w-5 h-5 bg-blue-100 rounded-full flex items-center justify-center mt-0.5">
                    <span className="text-blue-600 text-xs font-bold">i</span>
                  </div>
                  <div className="flex-1">
                    <p className="text-sm font-medium text-blue-900">Need a template?</p>
                    <p className="text-xs text-blue-700 mt-1">
                      Download a sample CSV template with the correct column headers
                    </p>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={handleDownloadTemplate}
                      className="mt-2 h-8"
                    >
                      <Download className="w-3 h-3 mr-1" />
                      Download Template
                    </Button>
                  </div>
                </div>
              </div>

              {/* Audit Info */}
              <div className="bg-gray-50 p-3 rounded-lg">
                <div className="flex items-start space-x-2">
                  <div className="w-2 h-2 bg-blue-400 rounded-full mt-2"></div>
                  <div className="flex-1">
                    <p className="text-sm font-medium text-gray-700">Audit Info:</p>
                    <p className="text-xs text-gray-600">
                      Import actions are logged with file name, record count, and user information.
                    </p>
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex justify-end space-x-2 pt-4">
                <Button
                  variant="outline"
                  onClick={() => {
                    setIsImportDialogOpen(false);
                    setSelectedFile(null);
                  }}
                >
                  Cancel
                </Button>
                <Button
                  onClick={handleImportData}
                  disabled={!selectedFile || isUploading}
                  className="bg-blue-600 hover:bg-blue-700"
                >
                  <Upload className="w-4 h-4 mr-2" />
                  {isUploading ? "Importing..." : "Import Data"}
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </div>
    </div>
  );
}