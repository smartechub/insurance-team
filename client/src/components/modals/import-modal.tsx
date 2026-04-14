import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { useToast } from "@/hooks/use-toast";
import { Upload, Download, Info } from "lucide-react";

interface ImportModalProps {
  isOpen: boolean;
  onClose: () => void;
  onImport: (file: File, options: ImportOptions) => void;
  type: "life-insurance" | "hospicase";
}

interface ImportOptions {
  skipDuplicates: boolean;
  validateData: boolean;
}

export function ImportModal({ isOpen, onClose, onImport, type }: ImportModalProps) {
  const { toast } = useToast();
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [options, setOptions] = useState<ImportOptions>({
    skipDuplicates: true,
    validateData: true,
  });

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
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
    }
  };

  const handleImport = () => {
    if (!selectedFile) {
      toast({
        title: "No File Selected",
        description: "Please select a file to import",
        variant: "destructive",
      });
      return;
    }

    onImport(selectedFile, options);
    setSelectedFile(null);
    onClose();
  };

  const downloadTemplate = async () => {
    try {
      const endpoint = type === "life-insurance" 
        ? "/api/life-insurance/template"
        : "/api/hospicase/template";
      
      const response = await fetch(endpoint, {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token') || ''}`
        }
      });
      
      if (!response.ok) throw new Error("Template download failed");
      
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `${type}-template.${type === "life-insurance" ? "xlsx" : "csv"}`;
      a.click();
      window.URL.revokeObjectURL(url);
      
      toast({
        title: "Template Downloaded",
        description: `${type === "life-insurance" ? "Life Insurance" : "Hospicase"} template downloaded successfully`,
      });
    } catch (error) {
      toast({
        title: "Download Failed",
        description: "Failed to download template",
        variant: "destructive",
      });
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>
            Import {type === "life-insurance" ? "Life Insurance" : "Hospicase"} Data
          </DialogTitle>
        </DialogHeader>
        
        <div className="space-y-4">
          <div>
            <Label htmlFor="importFile">Select CSV or Excel File</Label>
            <Input
              id="importFile"
              type="file"
              accept=".csv,.xlsx,.xls"
              onChange={handleFileChange}
              className="mt-1"
            />
            <p className="text-sm text-gray-600 mt-1">
              Accepted formats: CSV, Excel (.xlsx, .xls). Maximum file size: 100MB
            </p>
          </div>
          
          <div>
            <Label>Import Options</Label>
            <div className="space-y-2 mt-2">
              <div className="flex items-center space-x-2">
                <Checkbox
                  id="skipDuplicates"
                  checked={options.skipDuplicates}
                  onCheckedChange={(checked) => 
                    setOptions(prev => ({ ...prev, skipDuplicates: checked as boolean }))
                  }
                />
                <Label htmlFor="skipDuplicates">Skip duplicate records</Label>
              </div>
              <div className="flex items-center space-x-2">
                <Checkbox
                  id="validateData"
                  checked={options.validateData}
                  onCheckedChange={(checked) => 
                    setOptions(prev => ({ ...prev, validateData: checked as boolean }))
                  }
                />
                <Label htmlFor="validateData">Validate data before import</Label>
              </div>
            </div>
          </div>
          
          <div className="bg-blue-50 p-4 rounded-lg">
            <div className="flex items-center gap-2">
              <Info className="w-5 h-5 text-blue-600" />
              <span className="font-medium text-blue-900">Need a template?</span>
            </div>
            <p className="text-sm text-blue-800 mt-1">
              Download a sample CSV template with the correct column headers
            </p>
            <Button
              variant="outline"
              size="sm"
              onClick={downloadTemplate}
              className="mt-2"
            >
              <Download className="w-4 h-4 mr-2" />
              Download Template
            </Button>
          </div>
          
          <div className="audit-log">
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
              <span className="font-medium">Audit Info:</span>
              Import actions are logged with file name, record count, and user information.
            </div>
          </div>
        </div>
        
        <DialogFooter>
          <Button type="button" variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button onClick={handleImport} disabled={!selectedFile}>
            <Upload className="w-4 h-4 mr-2" />
            Import Data
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
