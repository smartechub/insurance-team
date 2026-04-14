import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { getAuthState } from "@/lib/auth";
import { apiRequest } from "@/lib/queryClient";
import { Plus, Edit2, Trash2, Save, X } from "lucide-react";

interface DropdownOption {
  id: number;
  category: string;
  value: string;
  label: string;
  isActive: boolean;
  sortOrder: number;
}

const DROPDOWN_CATEGORIES = [
  { value: "hospicase_insurer", label: "Hospicase - Insurers" },
  { value: "life_insurance_insurer", label: "Life Insurance - Insurers" },
  { value: "insured_person", label: "Insured Person Options" },
  { value: "deceased_person", label: "Deceased Person Options" },
  { value: "dpd_bucket", label: "DPD Bucket Options" },
  { value: "hospicase_claim_status", label: "Hospicase - Claim Status" },
  { value: "life_insurance_claim_status", label: "Life Insurance - Claim Status" },
  { value: "hospicase_final_remarks", label: "Hospicase - Final Remarks" },
  { value: "life_insurance_final_remarks", label: "Life Insurance - Final Remarks" },
  { value: "icl_status", label: "ICL Status Options" },
];

export function DropdownManagement() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [selectedCategory, setSelectedCategory] = useState("");
  const [editingOption, setEditingOption] = useState<DropdownOption | null>(null);
  const [newOption, setNewOption] = useState({ value: "", label: "" });
  const [showAddForm, setShowAddForm] = useState(false);

  // Fetch dropdown options for selected category
  const { data: options = [], isLoading } = useQuery({
    queryKey: [`/api/dropdown-options/${selectedCategory}`],
    enabled: !!selectedCategory,
  });

  // Add new option mutation
  const addOptionMutation = useMutation({
    mutationFn: async (data: { category: string; value: string; label: string }) => {
      const { token } = getAuthState();
      return await apiRequest(`/api/dropdown-options`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(data),
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [`/api/dropdown-options/${selectedCategory}`] });
      setNewOption({ value: "", label: "" });
      setShowAddForm(false);
      toast({
        title: "Option Added",
        description: "Dropdown option has been added successfully.",
      });
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: "Failed to add dropdown option.",
        variant: "destructive",
      });
    },
  });

  // Update option mutation
  const updateOptionMutation = useMutation({
    mutationFn: async (data: DropdownOption) => {
      const { token } = getAuthState();
      return await apiRequest(`/api/dropdown-options/${data.id}`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(data),
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [`/api/dropdown-options/${selectedCategory}`] });
      setEditingOption(null);
      toast({
        title: "Option Updated",
        description: "Dropdown option has been updated successfully.",
      });
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: "Failed to update dropdown option.",
        variant: "destructive",
      });
    },
  });

  // Delete option mutation
  const deleteOptionMutation = useMutation({
    mutationFn: async (id: number) => {
      const { token } = getAuthState();
      return await apiRequest(`/api/dropdown-options/${id}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [`/api/dropdown-options/${selectedCategory}`] });
      toast({
        title: "Option Deleted",
        description: "Dropdown option has been deleted successfully.",
      });
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: "Failed to delete dropdown option.",
        variant: "destructive",
      });
    },
  });

  const handleAddOption = () => {
    if (!selectedCategory || !newOption.value || !newOption.label) {
      toast({
        title: "Validation Error",
        description: "Please fill in all fields.",
        variant: "destructive",
      });
      return;
    }

    addOptionMutation.mutate({
      category: selectedCategory,
      value: newOption.value,
      label: newOption.label,
    });
  };

  const handleUpdateOption = () => {
    if (!editingOption) return;
    updateOptionMutation.mutate(editingOption);
  };

  const handleDeleteOption = (id: number) => {
    if (window.confirm("Are you sure you want to delete this option?")) {
      deleteOptionMutation.mutate(id);
    }
  };

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle>Dropdown Management</CardTitle>
        <CardDescription>
          Manage dropdown options for Hospicase and Life Insurance forms. Changes will reflect immediately on the forms.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        
        {/* Category Selection */}
        <div>
          <Label htmlFor="category">Select Category</Label>
          <Select value={selectedCategory} onValueChange={setSelectedCategory}>
            <SelectTrigger>
              <SelectValue placeholder="Choose a dropdown category to manage" />
            </SelectTrigger>
            <SelectContent>
              {DROPDOWN_CATEGORIES.map(category => (
                <SelectItem key={category.value} value={category.value}>
                  {category.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* Options List */}
        {selectedCategory && (
          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <h3 className="text-lg font-medium">
                {DROPDOWN_CATEGORIES.find(c => c.value === selectedCategory)?.label} Options
              </h3>
              <Button
                onClick={() => setShowAddForm(true)}
                className="flex items-center gap-2"
              >
                <Plus className="h-4 w-4" />
                Add Option
              </Button>
            </div>

            {/* Add New Option Form */}
            {showAddForm && (
              <Card className="p-4 border-dashed">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="new-value">Value</Label>
                    <Input
                      id="new-value"
                      value={newOption.value}
                      onChange={(e) => setNewOption(prev => ({ ...prev, value: e.target.value }))}
                      placeholder="e.g., acko_combi"
                    />
                  </div>
                  <div>
                    <Label htmlFor="new-label">Label</Label>
                    <Input
                      id="new-label"
                      value={newOption.label}
                      onChange={(e) => setNewOption(prev => ({ ...prev, label: e.target.value }))}
                      placeholder="e.g., Acko Combi"
                    />
                  </div>
                </div>
                <div className="flex gap-2 mt-4">
                  <Button onClick={handleAddOption} disabled={addOptionMutation.isPending}>
                    <Save className="h-4 w-4 mr-2" />
                    Save
                  </Button>
                  <Button variant="outline" onClick={() => {
                    setShowAddForm(false);
                    setNewOption({ value: "", label: "" });
                  }}>
                    <X className="h-4 w-4 mr-2" />
                    Cancel
                  </Button>
                </div>
              </Card>
            )}

            {/* Options Grid */}
            {isLoading ? (
              <div className="text-center py-8">Loading options...</div>
            ) : options.length === 0 ? (
              <div className="text-center py-8 text-gray-500">
                No options found for this category.
              </div>
            ) : (
              <div className="grid gap-2">
                {options.map((option: DropdownOption) => (
                  <Card key={option.id} className="p-3">
                    {editingOption?.id === option.id ? (
                      // Edit Mode
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <Label>Value</Label>
                          <Input
                            value={editingOption.value}
                            onChange={(e) => setEditingOption(prev => prev ? { ...prev, value: e.target.value } : null)}
                          />
                        </div>
                        <div>
                          <Label>Label</Label>
                          <Input
                            value={editingOption.label}
                            onChange={(e) => setEditingOption(prev => prev ? { ...prev, label: e.target.value } : null)}
                          />
                        </div>
                        <div className="col-span-2 flex gap-2">
                          <Button size="sm" onClick={handleUpdateOption} disabled={updateOptionMutation.isPending}>
                            <Save className="h-4 w-4 mr-2" />
                            Save
                          </Button>
                          <Button size="sm" variant="outline" onClick={() => setEditingOption(null)}>
                            <X className="h-4 w-4 mr-2" />
                            Cancel
                          </Button>
                        </div>
                      </div>
                    ) : (
                      // View Mode
                      <div className="flex justify-between items-center">
                        <div className="flex items-center gap-3">
                          <div>
                            <div className="font-medium">{option.label}</div>
                            <div className="text-sm text-gray-500">Value: {option.value}</div>
                          </div>
                          {option.isActive ? (
                            <Badge variant="success">Active</Badge>
                          ) : (
                            <Badge variant="secondary">Inactive</Badge>
                          )}
                        </div>
                        <div className="flex gap-2">
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => setEditingOption(option)}
                          >
                            <Edit2 className="h-4 w-4" />
                          </Button>
                          <Button
                            size="sm"
                            variant="destructive"
                            onClick={() => handleDeleteOption(option.id)}
                            disabled={deleteOptionMutation.isPending}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                    )}
                  </Card>
                ))}
              </div>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
}