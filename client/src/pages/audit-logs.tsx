import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Sidebar } from "@/components/layout/sidebar";
import { DataTable } from "@/components/shared/data-table";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { getAuthState } from "@/lib/auth";
import { DataPagination } from "@/components/shared/data-pagination";
import { useIsMobile } from "@/hooks/use-mobile";
import { AUDIT_ACTIONS } from "@/lib/constants";
import { useAuth } from "@/contexts/AuthContext";
import { PERMISSIONS } from "@shared/permissions";
import { 
  Download, 
  Search,
  RotateCcw,
  FileText,
  Eye,
  Edit,
  Trash2,
  Upload,
  LogIn,
  Plus
} from "lucide-react";

export default function AuditLogs() {
  const { toast } = useToast();
  const isMobile = useIsMobile();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { user } = getAuthState();
  const { hasPermission } = useAuth();

  // Only allow users with audit view permission to access this page
  if (!hasPermission(PERMISSIONS.AUDIT_VIEW)) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <FileText className="w-16 h-16 mx-auto text-red-500 mb-4" />
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Access Denied</h2>
          <p className="text-gray-600">You don't have permission to view audit logs.</p>
        </div>
      </div>
    );
  }

  // Filters
  const [filters, setFilters] = useState({
    userEmail: "",
    action: "all",
    module: "all",
    dateFrom: "",
    dateTo: "",
  });

  // Pagination state
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 50
  });

  // Queries
  const { data: paginatedData, isLoading } = useQuery({
    queryKey: ["/api/audit-logs", filters, pagination],
    queryFn: async () => {
      const searchParams = new URLSearchParams();
      Object.entries(filters).forEach(([key, value]) => {
        if (value && value !== "all") searchParams.append(key, value);
      });
      searchParams.append("page", pagination.page.toString());
      searchParams.append("limit", pagination.limit.toString());
      
      const response = await fetch(`/api/audit-logs?${searchParams}`, {
        headers: {
          'Authorization': `Bearer ${getAuthState().token}`
        }
      });
      if (!response.ok) throw new Error("Failed to fetch audit logs");
      return response.json();
    },
  });

  const auditLogs = paginatedData?.data || [];
  const paginationInfo = paginatedData?.pagination;

  const handleExport = async () => {
    try {
      const { token } = getAuthState();
      const searchParams = new URLSearchParams();
      Object.entries(filters).forEach(([key, value]) => {
        if (value) searchParams.append(key, value);
      });
      
      const response = await fetch(`/api/audit-logs/export?${searchParams}`, {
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
      a.download = `audit-logs-${new Date().toISOString().split('T')[0]}.xlsx`;
      a.click();
      window.URL.revokeObjectURL(url);
      
      toast({
        title: "Export Successful",
        description: "Audit logs exported successfully",
      });
    } catch (error) {
      toast({
        title: "Export Failed",
        description: "Failed to export audit logs",
        variant: "destructive",
      });
    }
  };

  const resetFilters = () => {
    setFilters({
      userEmail: "",
      action: "all",
      module: "all",
      dateFrom: "",
      dateTo: "",
    });
  };

  const getActionIcon = (action: string) => {
    switch (action) {
      case "login":
        return <LogIn className="w-4 h-4" />;
      case "view":
        return <Eye className="w-4 h-4" />;
      case "edit":
        return <Edit className="w-4 h-4" />;
      case "delete":
        return <Trash2 className="w-4 h-4" />;
      case "import":
        return <Upload className="w-4 h-4" />;
      case "export":
        return <Download className="w-4 h-4" />;
      case "create":
        return <Plus className="w-4 h-4" />;
      default:
        return <FileText className="w-4 h-4" />;
    }
  };

  const getActionBadgeColor = (action: string) => {
    switch (action) {
      case "login":
        return "bg-blue-100 text-blue-800";
      case "view":
        return "bg-green-100 text-green-800";
      case "edit":
        return "bg-yellow-100 text-yellow-800";
      case "delete":
        return "bg-red-100 text-red-800";
      case "import":
        return "bg-purple-100 text-purple-800";
      case "export":
        return "bg-indigo-100 text-indigo-800";
      case "create":
        return "bg-emerald-100 text-emerald-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  const getRoleBadgeColor = (role: string) => {
    switch (role) {
      case "admin":
        return "bg-yellow-100 text-yellow-800";
      case "auditor":
        return "bg-blue-100 text-blue-800";
      case "viewer":
        return "bg-gray-100 text-gray-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  // Table columns
  const columns = [
    { 
      key: "timestamp", 
      label: "Timestamp",
      render: (value: string) => new Date(value).toLocaleString()
    },
    { key: "userEmail", label: "User" },
    { 
      key: "userRole", 
      label: "Role",
      render: (value: string) => (
        <Badge className={`${getRoleBadgeColor(value)} text-xs px-2 py-1`}>
          {value?.toUpperCase()}
        </Badge>
      )
    },
    { 
      key: "action", 
      label: "Action",
      render: (value: string) => (
        <Badge className={`${getActionBadgeColor(value)} text-xs px-2 py-1 flex items-center gap-1 w-fit`}>
          {getActionIcon(value)}
          {value?.toUpperCase()}
        </Badge>
      )
    },
    { 
      key: "module", 
      label: "Module",
      render: (value: string) => value?.replace('_', ' ').toUpperCase()
    },
    { key: "recordId", label: "Record ID" },
    { 
      key: "details", 
      label: "Details",
      render: (value: string) => (
        <div className="max-w-xs truncate" title={value}>
          {value || "N/A"}
        </div>
      )
    },
    { key: "ipAddress", label: "IP Address" },
  ];

  const canViewAuditLogs = user?.role === "admin" || user?.role === "auditor";

  if (!canViewAuditLogs) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />
        
        <div className={`${isMobile ? "" : "ml-80"} p-6`}>
          <div className="flex items-center justify-center h-96">
            <div className="text-center">
              <FileText className="w-16 h-16 text-gray-400 mx-auto mb-4" />
              <h2 className="text-2xl font-bold text-gray-900 mb-2">Access Denied</h2>
              <p className="text-gray-600">You don't have permission to view audit logs.</p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      
      <div className={`${isMobile ? "" : "ml-80"} p-6`}>
        <div className="flex justify-between items-center mb-6">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Audit Logs</h1>
            <p className="text-gray-600 mt-1">Track all system activities and user actions</p>
          </div>
          <div className="flex gap-2">
            <Button
              variant="outline"
              onClick={handleExport}
            >
              <Download className="w-4 h-4 mr-2" />
              Export Logs
            </Button>
          </div>
        </div>

        {/* Search and Filters */}
        <div className="search-filters mb-6">
          <div className="grid grid-cols-1 md:grid-cols-6 gap-4">
            <div>
              <Label htmlFor="userEmail">User Email</Label>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                <Input
                  id="userEmail"
                  placeholder="Filter by user email..."
                  value={filters.userEmail}
                  onChange={(e) => setFilters(prev => ({ ...prev, userEmail: e.target.value }))}
                  className="pl-10"
                />
              </div>
            </div>
            <div>
              <Label htmlFor="action">Action</Label>
              <Select value={filters.action} onValueChange={(value) => setFilters(prev => ({ ...prev, action: value }))}>
                <SelectTrigger>
                  <SelectValue placeholder="All Actions" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Actions</SelectItem>
                  {Object.entries(AUDIT_ACTIONS).map(([key, value]) => (
                    <SelectItem key={key} value={value}>
                      {value.charAt(0).toUpperCase() + value.slice(1)}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label htmlFor="module">Module</Label>
              <Select value={filters.module} onValueChange={(value) => setFilters(prev => ({ ...prev, module: value }))}>
                <SelectTrigger>
                  <SelectValue placeholder="All Modules" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Modules</SelectItem>
                  <SelectItem value="auth">Authentication</SelectItem>
                  <SelectItem value="life_insurance">Life Insurance</SelectItem>
                  <SelectItem value="hospicase">Hospicase</SelectItem>
                  <SelectItem value="dashboard">Dashboard</SelectItem>
                  <SelectItem value="audit">Audit</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label htmlFor="dateFrom">Date From</Label>
              <Input
                id="dateFrom"
                type="date"
                value={filters.dateFrom}
                onChange={(e) => setFilters(prev => ({ ...prev, dateFrom: e.target.value }))}
              />
            </div>
            <div>
              <Label htmlFor="dateTo">Date To</Label>
              <Input
                id="dateTo"
                type="date"
                value={filters.dateTo}
                onChange={(e) => setFilters(prev => ({ ...prev, dateTo: e.target.value }))}
              />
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
        <div className="table-container">
          <div className="table-header">
            <div className="flex justify-between items-center">
              <h3 className="text-lg font-semibold">System Audit Trail</h3>
              <div className="text-sm text-gray-600">
                {paginationInfo ? 
                  `Showing ${((paginationInfo.page - 1) * paginationInfo.limit) + 1} to ${Math.min(paginationInfo.page * paginationInfo.limit, paginationInfo.total)} of ${paginationInfo.total} entries` :
                  `Showing ${auditLogs.length} entries`
                }
              </div>
            </div>
          </div>
          <div className="space-y-4">
            <DataTable
              data={auditLogs}
              columns={columns}
              isLoading={isLoading}
              canEdit={false}
              canDelete={false}
            />
            
            {paginationInfo && (
              <DataPagination
                pagination={paginationInfo}
                onPageChange={(newPage) => setPagination(prev => ({ ...prev, page: newPage }))}
                onLimitChange={(newLimit) => setPagination({ page: 1, limit: newLimit })}
              />
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
