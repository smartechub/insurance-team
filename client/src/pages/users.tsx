import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Sidebar } from "@/components/layout/sidebar";
import { DataTable } from "@/components/shared/data-table";
import { AddEditModal } from "@/components/modals/add-edit-modal";
import { DeleteModal } from "@/components/modals/delete-modal";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { getAuthState, getAuthHeaders } from "@/lib/auth";
import { useIsMobile } from "@/hooks/use-mobile";
import { apiRequest } from "@/lib/queryClient";
import { useAuth } from "@/contexts/AuthContext";
import { PERMISSIONS } from "@shared/permissions";
import { 
  Users, 
  Plus, 
  Search, 
  RotateCcw, 
  Shield, 
  Eye, 
  UserCheck,
  UserX
} from "lucide-react";

export default function UsersPage() {
  const { toast } = useToast();
  const isMobile = useIsMobile();
  const queryClient = useQueryClient();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { user } = getAuthState();
  const { hasPermission } = useAuth();

  // Only allow users with user view permission to access this page
  if (!hasPermission(PERMISSIONS.USER_VIEW)) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <Shield className="w-16 h-16 mx-auto text-red-500 mb-4" />
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Access Denied</h2>
          <p className="text-gray-600">You don't have permission to access this page.</p>
        </div>
      </div>
    );
  }

  const [filters, setFilters] = useState({
    search: "",
    role: "all",
    status: "all",
  });

  const [addEditModal, setAddEditModal] = useState({
    open: false,
    mode: "add" as "add" | "edit",
    data: null as any,
  });

  const [deleteModal, setDeleteModal] = useState({
    open: false,
    data: null as any,
  });

  // Fetch users
  const { data: users = [], isLoading, refetch } = useQuery({
    queryKey: ["/api/users", filters],
    queryFn: async () => {
      const params = new URLSearchParams();
      Object.entries(filters).forEach(([key, value]) => {
        if (value && value !== "all") params.append(key, value);
      });
      
      const response = await fetch(`/api/users?${params}`, {
        headers: getAuthHeaders(),
      });
      if (!response.ok) throw new Error("Failed to fetch users");
      return response.json();
    },
  });

  // Create user mutation
  const createMutation = useMutation({
    mutationFn: async (data: any) => {
      const response = await apiRequest("POST", "/api/users", data);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/users"] });
      setAddEditModal({ open: false, mode: "add", data: null });
      toast({
        title: "Success",
        description: "New user has been created successfully",
      });
    },
    onError: (error: any) => {
      const errorMessage = error.message || "Failed to create user";
      const userFriendlyMessage = errorMessage.includes("Email address is already registered") 
        ? "This email address is already registered. Please use a different email."
        : errorMessage.includes("Invalid input data")
        ? "Please check all required fields and try again."
        : "Unable to create user. Please try again.";
      
      toast({
        title: "Error Creating User",
        description: userFriendlyMessage,
        variant: "destructive",
      });
    },
  });

  // Update user mutation
  const updateMutation = useMutation({
    mutationFn: async (data: any) => {
      const response = await apiRequest("PUT", `/api/users/${data.id}`, data);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/users"] });
      setAddEditModal({ open: false, mode: "add", data: null });
      toast({
        title: "Success",
        description: "User information has been updated successfully",
      });
    },
    onError: (error: any) => {
      const errorMessage = error.message || "Failed to update user";
      const userFriendlyMessage = errorMessage.includes("Email address is already registered") 
        ? "This email address is already registered. Please use a different email."
        : errorMessage.includes("Invalid input data")
        ? "Please check all required fields and try again."
        : errorMessage.includes("User not found")
        ? "User not found. Please refresh the page and try again."
        : "Unable to update user. Please try again.";
      
      toast({
        title: "Error Updating User",
        description: userFriendlyMessage,
        variant: "destructive",
      });
    },
  });

  // Delete user mutation
  const deleteMutation = useMutation({
    mutationFn: async (id: number) => {
      const response = await apiRequest("DELETE", `/api/users/${id}`);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/users"] });
      setDeleteModal({ open: false, data: null });
      toast({
        title: "Success",
        description: "User has been deleted successfully",
      });
    },
    onError: (error: any) => {
      const errorMessage = error.message || "Failed to delete user";
      const userFriendlyMessage = errorMessage.includes("User not found")
        ? "User not found. Please refresh the page and try again."
        : errorMessage.includes("Cannot delete")
        ? "Cannot delete this user. Please contact your administrator."
        : "Unable to delete user. Please try again.";
      
      toast({
        title: "Error Deleting User",
        description: userFriendlyMessage,
        variant: "destructive",
      });
    },
  });

  const canCreate = hasPermission(PERMISSIONS.USER_CREATE);
  const canEdit = hasPermission(PERMISSIONS.USER_EDIT);
  const canDelete = hasPermission(PERMISSIONS.USER_DELETE);

  const handleAdd = () => {
    setAddEditModal({ open: true, mode: "add", data: null });
  };

  const handleEdit = (user: any) => {
    setAddEditModal({ open: true, mode: "edit", data: user });
  };

  const handleDelete = (userToDelete: any) => {
    // Prevent admin from deleting their own account
    if (userToDelete.id === user?.id) {
      toast({
        title: "Error",
        description: "You cannot delete your own account",
        variant: "destructive",
      });
      return;
    }
    setDeleteModal({ open: true, data: userToDelete });
  };

  const handleSave = (data: any) => {
    if (addEditModal.mode === "add") {
      createMutation.mutate(data);
    } else {
      updateMutation.mutate({ ...data, id: addEditModal.data.id });
    }
  };

  const handleDeleteConfirm = () => {
    deleteMutation.mutate(deleteModal.data.id);
  };

  const resetFilters = () => {
    setFilters({
      search: "",
      role: "all",
      status: "all",
    });
  };

  const getRoleBadge = (role: string) => {
    switch (role) {
      case "admin":
        return <Badge variant="destructive">Admin</Badge>;
      case "manager":
        return <Badge className="bg-blue-100 text-blue-800">Manager</Badge>;
      case "data_entry":
        return <Badge className="bg-green-100 text-green-800">Data Entry</Badge>;
      case "auditor":
        return <Badge variant="secondary">Auditor</Badge>;
      case "viewer":
        return <Badge variant="outline">Viewer</Badge>;
      default:
        return <Badge variant="outline">{role}</Badge>;
    }
  };

  const getStatusBadge = (isActive: boolean) => {
    return isActive ? (
      <Badge className="bg-green-100 text-green-800">
        <UserCheck className="w-3 h-3 mr-1" />
        Active
      </Badge>
    ) : (
      <Badge className="bg-red-100 text-red-800">
        <UserX className="w-3 h-3 mr-1" />
        Inactive
      </Badge>
    );
  };

  // Table columns
  const columns = [
    {
      key: "name",
      label: "Name",
      render: (value: string, row: any) => (
        <div>
          <div className="font-medium">{value}</div>
          <div className="text-sm text-gray-500">{row.email}</div>
        </div>
      ),
    },
    {
      key: "role",
      label: "Role",
      render: (value: string) => getRoleBadge(value),
    },
    {
      key: "isActive",
      label: "Status",
      render: (value: boolean) => getStatusBadge(value),
    },
    {
      key: "createdAt",
      label: "Created",
      render: (value: string) => new Date(value).toLocaleDateString(),
    },
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      
      <div className={`${isMobile ? "" : "ml-80"} p-6`}>
        <div className="flex justify-between items-center mb-6">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">User Management</h1>
            <p className="text-gray-600 mt-1">Manage system users and their roles</p>
          </div>
          {canCreate && (
            <Button onClick={handleAdd}>
              <Plus className="w-4 h-4 mr-2" />
              Add User
            </Button>
          )}
        </div>

        {/* Filters */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Search className="w-5 h-5" />
              Filters
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div>
                <label className="text-sm font-medium text-gray-700 mb-2 block">
                  Search
                </label>
                <Input
                  placeholder="Search users..."
                  value={filters.search}
                  onChange={(e) => setFilters(prev => ({ ...prev, search: e.target.value }))}
                />
              </div>
              
              <div>
                <label className="text-sm font-medium text-gray-700 mb-2 block">
                  Role
                </label>
                <Select value={filters.role} onValueChange={(value) => setFilters(prev => ({ ...prev, role: value }))}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select role" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Roles</SelectItem>
                    <SelectItem value="admin">Admin</SelectItem>
                    <SelectItem value="manager">Manager</SelectItem>
                    <SelectItem value="data_entry">Data Entry</SelectItem>
                    <SelectItem value="viewer">Viewer</SelectItem>
                    <SelectItem value="auditor">Auditor</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              
              <div>
                <label className="text-sm font-medium text-gray-700 mb-2 block">
                  Status
                </label>
                <Select value={filters.status} onValueChange={(value) => setFilters(prev => ({ ...prev, status: value }))}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Status</SelectItem>
                    <SelectItem value="active">Active</SelectItem>
                    <SelectItem value="inactive">Inactive</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              
              <div className="flex items-end">
                <Button onClick={resetFilters} variant="outline">
                  <RotateCcw className="w-4 h-4 mr-2" />
                  Reset
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Users Table */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Users className="w-5 h-5" />
              Users ({users.length})
            </CardTitle>
          </CardHeader>
          <CardContent>
            <DataTable
              data={users}
              columns={columns}
              onEdit={canEdit ? handleEdit : undefined}
              onDelete={canDelete ? handleDelete : undefined}
              isLoading={isLoading}
              canEdit={canEdit}
              canDelete={canDelete}
            />
          </CardContent>
        </Card>
      </div>

      {/* Add/Edit Modal */}
      <AddEditModal
        isOpen={addEditModal.open}
        onClose={() => setAddEditModal({ open: false, mode: "add", data: null })}
        onSave={handleSave}
        data={addEditModal.data}
        type="user"
        mode={addEditModal.mode}
      />

      {/* Delete Modal */}
      <DeleteModal
        isOpen={deleteModal.open}
        onClose={() => setDeleteModal({ open: false, data: null })}
        onConfirm={handleDeleteConfirm}
        title="Delete User"
        description={`Are you sure you want to delete ${deleteModal.data?.name}? This action cannot be undone.`}
        isLoading={deleteMutation.isPending}
      />
    </div>
  );
}