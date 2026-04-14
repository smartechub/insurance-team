import React, { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { CheckCircle, Circle, ArrowRight, ArrowLeft, X, Play, Users, FileText, Shield, BarChart3, Download, Upload, Search } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";

interface TutorialStep {
  id: string;
  title: string;
  description: string;
  icon: React.ReactNode;
  content: React.ReactNode;
  target?: string;
  position?: "top" | "bottom" | "left" | "right";
}

interface OnboardingTutorialProps {
  isOpen: boolean;
  onClose: () => void;
  userRole: string;
}

export function OnboardingTutorial({ isOpen, onClose, userRole }: OnboardingTutorialProps) {
  const [currentStep, setCurrentStep] = useState(0);
  const [completedSteps, setCompletedSteps] = useState<Set<string>>(new Set());

  const steps: TutorialStep[] = [
    {
      id: "welcome",
      title: "Welcome to Insurance Tracker",
      description: "Let's get you started with the basics",
      icon: <Play className="w-5 h-5" />,
      content: (
        <div className="space-y-4">
          <p className="text-sm text-muted-foreground">
            Welcome to the Insurance Tracker System! This tutorial will guide you through the main features and help you get started.
          </p>
          <div className="p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
            <h4 className="font-semibold mb-2">What you'll learn:</h4>
            <ul className="text-sm space-y-1">
              <li>• How to navigate the dashboard</li>
              <li>• Managing Life Insurance policies</li>
              <li>• Working with Hospicase claims</li>
              <li>• Using import/export features</li>
              <li>• Understanding audit logs</li>
            </ul>
          </div>
          <Badge variant="outline" className="capitalize">
            Your Role: {userRole}
          </Badge>
        </div>
      ),
    },
    {
      id: "dashboard",
      title: "Dashboard Overview",
      description: "Your central hub for monitoring insurance data",
      icon: <BarChart3 className="w-5 h-5" />,
      content: (
        <div className="space-y-4">
          <p className="text-sm text-muted-foreground">
            The dashboard provides a quick overview of your insurance portfolio with key statistics and metrics.
          </p>
          <div className="grid grid-cols-2 gap-4">
            <div className="p-3 bg-green-50 dark:bg-green-900/20 rounded-lg">
              <h4 className="font-semibold text-green-800 dark:text-green-200">Life Insurance</h4>
              <p className="text-sm text-green-600 dark:text-green-400">Track policies, claims, and renewals</p>
            </div>
            <div className="p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
              <h4 className="font-semibold text-blue-800 dark:text-blue-200">Hospicase Claims</h4>
              <p className="text-sm text-blue-600 dark:text-blue-400">Monitor hospital claims and settlements</p>
            </div>
          </div>
          <div className="p-4 bg-yellow-50 dark:bg-yellow-900/20 rounded-lg">
            <h4 className="font-semibold mb-2">Key Features:</h4>
            <ul className="text-sm space-y-1">
              <li>• Real-time statistics and charts</li>
              <li>• Quick access to recent activities</li>
              <li>• Status indicators for urgent items</li>
            </ul>
          </div>
        </div>
      ),
    },
    {
      id: "life-insurance",
      title: "Life Insurance Management",
      description: "Managing policies and tracking coverage",
      icon: <Shield className="w-5 h-5" />,
      content: (
        <div className="space-y-4">
          <p className="text-sm text-muted-foreground">
            The Life Insurance section helps you manage policies with comprehensive data tracking.
          </p>
          <div className="space-y-3">
            <div className="p-3 border rounded-lg">
              <h4 className="font-semibold">Policy Information</h4>
              <p className="text-sm text-muted-foreground">
                Track policy details, premiums, coverage amounts, and beneficiary information
              </p>
            </div>
            <div className="p-3 border rounded-lg">
              <h4 className="font-semibold">Status Management</h4>
              <p className="text-sm text-muted-foreground">
                Monitor policy status: Active, Pending, Expired, or Claimed
              </p>
            </div>
            <div className="p-3 border rounded-lg">
              <h4 className="font-semibold">Search & Filter</h4>
              <p className="text-sm text-muted-foreground">
                Find policies by state, branch, status, or policy holder name
              </p>
            </div>
          </div>
          {userRole === "admin" && (
            <div className="p-4 bg-purple-50 dark:bg-purple-900/20 rounded-lg">
              <h4 className="font-semibold mb-2">Admin Features:</h4>
              <ul className="text-sm space-y-1">
                <li>• Add, edit, and delete policies</li>
                <li>• Import bulk data from CSV/Excel</li>
                <li>• Export reports and templates</li>
              </ul>
            </div>
          )}
        </div>
      ),
    },
    {
      id: "hospicase",
      title: "Hospicase Claims",
      description: "Hospital claims processing and management",
      icon: <FileText className="w-5 h-5" />,
      content: (
        <div className="space-y-4">
          <p className="text-sm text-muted-foreground">
            Hospicase section manages hospital insurance claims with detailed tracking and approval workflows.
          </p>
          <div className="space-y-3">
            <div className="p-3 border rounded-lg">
              <h4 className="font-semibold">Claim Details</h4>
              <p className="text-sm text-muted-foreground">
                Track claim amounts, hospital information, treatment details, and discharge summaries
              </p>
            </div>
            <div className="p-3 border rounded-lg">
              <h4 className="font-semibold">Approval Workflow</h4>
              <p className="text-sm text-muted-foreground">
                Manage claims through stages: Pending, Approved, Settled, or Rejected
              </p>
            </div>
            <div className="p-3 border rounded-lg">
              <h4 className="font-semibold">Documentation</h4>
              <p className="text-sm text-muted-foreground">
                Maintain records of medical reports, bills, and supporting documents
              </p>
            </div>
          </div>
          {userRole === "admin" && (
            <div className="p-4 bg-orange-50 dark:bg-orange-900/20 rounded-lg">
              <h4 className="font-semibold mb-2">Processing Features:</h4>
              <ul className="text-sm space-y-1">
                <li>• Approve or reject claims</li>
                <li>• Calculate settlement amounts</li>
                <li>• Generate claim reports</li>
              </ul>
            </div>
          )}
        </div>
      ),
    },
    {
      id: "import-export",
      title: "Import & Export Data",
      description: "Bulk data operations and templates",
      icon: <Upload className="w-5 h-5" />,
      content: (
        <div className="space-y-4">
          <p className="text-sm text-muted-foreground">
            Streamline data management with bulk import/export capabilities.
          </p>
          <div className="grid grid-cols-1 gap-3">
            <div className="p-3 border rounded-lg">
              <div className="flex items-center gap-2 mb-2">
                <Download className="w-4 h-4 text-blue-500" />
                <h4 className="font-semibold">Download Templates</h4>
              </div>
              <p className="text-sm text-muted-foreground">
                Get CSV templates with all required fields for data import
              </p>
            </div>
            <div className="p-3 border rounded-lg">
              <div className="flex items-center gap-2 mb-2">
                <Upload className="w-4 h-4 text-green-500" />
                <h4 className="font-semibold">Import Data</h4>
              </div>
              <p className="text-sm text-muted-foreground">
                Upload CSV/Excel files to add multiple records at once
              </p>
            </div>
            <div className="p-3 border rounded-lg">
              <div className="flex items-center gap-2 mb-2">
                <FileText className="w-4 h-4 text-purple-500" />
                <h4 className="font-semibold">Export Reports</h4>
              </div>
              <p className="text-sm text-muted-foreground">
                Generate Excel reports with filtering and date ranges
              </p>
            </div>
          </div>
          {userRole === "admin" && (
            <div className="p-4 bg-green-50 dark:bg-green-900/20 rounded-lg">
              <h4 className="font-semibold mb-2">Best Practices:</h4>
              <ul className="text-sm space-y-1">
                <li>• Download templates before importing</li>
                <li>• Validate data format and required fields</li>
                <li>• Check import logs for errors</li>
                <li>• Use filters for targeted exports</li>
              </ul>
            </div>
          )}
        </div>
      ),
    },
    {
      id: "search-filter",
      title: "Search & Filtering",
      description: "Finding information quickly and efficiently",
      icon: <Search className="w-5 h-5" />,
      content: (
        <div className="space-y-4">
          <p className="text-sm text-muted-foreground">
            Use powerful search and filtering tools to find specific records quickly.
          </p>
          <div className="space-y-3">
            <div className="p-3 border rounded-lg">
              <h4 className="font-semibold">Text Search</h4>
              <p className="text-sm text-muted-foreground">
                Search by policy number, name, email, or any text field
              </p>
            </div>
            <div className="p-3 border rounded-lg">
              <h4 className="font-semibold">Status Filters</h4>
              <p className="text-sm text-muted-foreground">
                Filter by policy status, claim status, or processing stage
              </p>
            </div>
            <div className="p-3 border rounded-lg">
              <h4 className="font-semibold">Location Filters</h4>
              <p className="text-sm text-muted-foreground">
                Filter by state, branch, or regional office
              </p>
            </div>
          </div>
          <div className="p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
            <h4 className="font-semibold mb-2">Pro Tips:</h4>
            <ul className="text-sm space-y-1">
              <li>• Use multiple filters together for precise results</li>
              <li>• Save time with quick status filter buttons</li>
              <li>• Clear filters to reset your view</li>
            </ul>
          </div>
        </div>
      ),
    },
    {
      id: "audit-logs",
      title: "Audit & Activity Logs",
      description: "Track all system activities and changes",
      icon: <Users className="w-5 h-5" />,
      content: (
        <div className="space-y-4">
          <p className="text-sm text-muted-foreground">
            Monitor all system activities with comprehensive audit logging.
          </p>
          <div className="space-y-3">
            <div className="p-3 border rounded-lg">
              <h4 className="font-semibold">Activity Tracking</h4>
              <p className="text-sm text-muted-foreground">
                Every action is logged with user, timestamp, and details
              </p>
            </div>
            <div className="p-3 border rounded-lg">
              <h4 className="font-semibold">Change History</h4>
              <p className="text-sm text-muted-foreground">
                View what changed, when, and by whom
              </p>
            </div>
            <div className="p-3 border rounded-lg">
              <h4 className="font-semibold">Security Monitoring</h4>
              <p className="text-sm text-muted-foreground">
                Track login attempts, data access, and security events
              </p>
            </div>
          </div>
          {(userRole === "admin" || userRole === "auditor") && (
            <div className="p-4 bg-red-50 dark:bg-red-900/20 rounded-lg">
              <h4 className="font-semibold mb-2">Your Access:</h4>
              <ul className="text-sm space-y-1">
                <li>• View all audit logs</li>
                <li>• Export audit reports</li>
                <li>• Monitor user activities</li>
                <li>• Track system changes</li>
              </ul>
            </div>
          )}
        </div>
      ),
    },
    {
      id: "completion",
      title: "You're All Set!",
      description: "Ready to start managing insurance data",
      icon: <CheckCircle className="w-5 h-5" />,
      content: (
        <div className="space-y-4">
          <p className="text-sm text-muted-foreground">
            Congratulations! You've completed the onboarding tutorial. You're now ready to use the Insurance Tracker System effectively.
          </p>
          <div className="p-4 bg-green-50 dark:bg-green-900/20 rounded-lg">
            <h4 className="font-semibold mb-2">Next Steps:</h4>
            <ul className="text-sm space-y-1">
              <li>• Explore the dashboard to get familiar with the interface</li>
              <li>• Try searching and filtering data</li>
              <li>• Download templates if you need to import data</li>
              <li>• Check out the audit logs to understand system tracking</li>
            </ul>
          </div>
          <div className="p-4 border rounded-lg">
            <h4 className="font-semibold mb-2">Need Help?</h4>
            <p className="text-sm text-muted-foreground">
              If you need assistance, you can always revisit this tutorial from the help menu or contact your system administrator.
            </p>
          </div>
        </div>
      ),
    },
  ];

  const progress = ((currentStep + 1) / steps.length) * 100;

  const handleNext = () => {
    setCompletedSteps(prev => new Set([...prev, steps[currentStep].id]));
    if (currentStep < steps.length - 1) {
      setCurrentStep(currentStep + 1);
    }
  };

  const handlePrevious = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
    }
  };

  const handleStepClick = (stepIndex: number) => {
    setCurrentStep(stepIndex);
  };

  const handleClose = () => {
    // Mark tutorial as completed in localStorage
    localStorage.setItem("insurance-tracker-tutorial-completed", "true");
    onClose();
  };

  const currentStepData = steps[currentStep];

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <div className="flex items-center justify-between">
            <DialogTitle className="flex items-center gap-2">
              {currentStepData.icon}
              {currentStepData.title}
            </DialogTitle>
            <Button variant="ghost" size="sm" onClick={handleClose}>
              <X className="w-4 h-4" />
            </Button>
          </div>
        </DialogHeader>

        <div className="space-y-6">
          {/* Progress Bar */}
          <div className="space-y-2">
            <div className="flex justify-between text-sm">
              <span>Step {currentStep + 1} of {steps.length}</span>
              <span>{Math.round(progress)}% Complete</span>
            </div>
            <Progress value={progress} className="h-2" />
          </div>

          {/* Step Navigation */}
          <div className="flex flex-wrap gap-2">
            {steps.map((step, index) => (
              <button
                key={step.id}
                onClick={() => handleStepClick(index)}
                className={`flex items-center gap-2 px-3 py-1 rounded-full text-sm transition-colors ${
                  index === currentStep
                    ? "bg-primary text-primary-foreground"
                    : completedSteps.has(step.id)
                    ? "bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-200"
                    : "bg-muted text-muted-foreground hover:bg-muted/80"
                }`}
              >
                {completedSteps.has(step.id) ? (
                  <CheckCircle className="w-3 h-3" />
                ) : (
                  <Circle className="w-3 h-3" />
                )}
                <span className="hidden sm:inline">{step.title}</span>
              </button>
            ))}
          </div>

          {/* Step Content */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                {currentStepData.icon}
                {currentStepData.title}
              </CardTitle>
              <CardDescription>{currentStepData.description}</CardDescription>
            </CardHeader>
            <CardContent>
              {currentStepData.content}
            </CardContent>
          </Card>

          {/* Navigation Buttons */}
          <div className="flex justify-between">
            <Button
              variant="outline"
              onClick={handlePrevious}
              disabled={currentStep === 0}
            >
              <ArrowLeft className="w-4 h-4 mr-2" />
              Previous
            </Button>
            <div className="flex gap-2">
              {currentStep === steps.length - 1 ? (
                <Button onClick={handleClose} className="bg-green-600 hover:bg-green-700">
                  <CheckCircle className="w-4 h-4 mr-2" />
                  Complete Tutorial
                </Button>
              ) : (
                <Button onClick={handleNext}>
                  Next
                  <ArrowRight className="w-4 h-4 ml-2" />
                </Button>
              )}
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}