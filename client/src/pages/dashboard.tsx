import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { Sidebar } from "@/components/layout/sidebar";
import { StatsCard } from "@/components/shared/stats-card";
import { AnimatedStatsCard } from "@/components/shared/animated-stats-card";
import { Button } from "@/components/ui/button";
import { EnhancedButton } from "@/components/ui/enhanced-button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { useIsMobile } from "@/hooks/use-mobile";
import { useOnboarding } from "@/hooks/use-onboarding";
import { HelpMenu } from "@/components/onboarding/help-menu";
import { OnboardingTutorial } from "@/components/onboarding/onboarding-tutorial";
import { useAuth } from "@/contexts/AuthContext";
import { PERMISSIONS } from "@shared/permissions";
import { 
  FadeIn, 
  HoverScale, 
  StaggerContainer, 
  StaggerItem, 
  CountUp, 
  Bounce, 
  Pulse 
} from "@/components/ui/microinteractions";
import { 
  Heart, 
  Building2, 
  Clock, 
  CheckCircle, 
  RefreshCw, 
  Plus,
  TrendingUp,
  TrendingDown,
  FileSpreadsheet,
  Menu
} from "lucide-react";

export default function Dashboard() {
  const { toast } = useToast();
  const isMobile = useIsMobile();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { user, hasPermission } = useAuth();
  const { showTutorial, closeTutorial } = useOnboarding();
  const [, setLocation] = useLocation();

  const { data: stats, isLoading, refetch } = useQuery({
    queryKey: ["/api/dashboard/stats"],
    refetchInterval: 30000, // Refresh every 30 seconds
  });

  const handleRefresh = () => {
    refetch();
    toast({
      title: "Dashboard Refreshed",
      description: "Data has been updated",
    });
  };

  const lifeInsuranceStats = stats?.lifeInsurance || { total: 0, pending: 0, settled: 0, rejected: 0 };
  const hospicaseStats = stats?.hospicase || { total: 0, pending: 0, settled: 0, rejected: 0 };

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
              <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">Dashboard</h1>
              <p className="text-gray-600 mt-1 text-sm sm:text-base">Welcome back, Admin User</p>
            </div>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" size="sm" onClick={handleRefresh}>
              <RefreshCw className="w-4 h-4 mr-2" />
              Refresh
            </Button>
            <HelpMenu userRole={user?.role || "viewer"} />
          </div>
        </div>

        {/* Summary Statistics */}
        <StaggerContainer className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <StaggerItem>
            <AnimatedStatsCard
              title="Total Life Insurance"
              value={lifeInsuranceStats.total || 0}
              icon={Heart}
              iconColor="text-blue-600"
            />
          </StaggerItem>
          <StaggerItem>
            <AnimatedStatsCard
              title="Total Hospicase Claims"
              value={hospicaseStats.total || 0}
              icon={Building2}
              iconColor="text-green-600"
            />
          </StaggerItem>
          <StaggerItem>
            <AnimatedStatsCard
              title="Pending Claims"
              value={(lifeInsuranceStats.pending || 0) + (hospicaseStats.pending || 0)}
              icon={Clock}
              iconColor="text-yellow-600"
              subtitle="Requires attention"
            />
          </StaggerItem>
          <StaggerItem>
            <AnimatedStatsCard
              title="Settled Claims"
              value={(lifeInsuranceStats.settled || 0) + (hospicaseStats.settled || 0)}
              icon={CheckCircle}
              iconColor="text-green-600"
            />
          </StaggerItem>
        </StaggerContainer>

        {/* Quick Actions */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <HoverScale>
            <Card className="stats-card">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Heart className="w-5 h-5 text-blue-600" />
                  Life Insurance
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-gray-600 mb-4">
                  Manage life insurance policies, track claims, and monitor policy status.
                </p>
                
                <div className="grid grid-cols-3 gap-2 mb-4">
                  <div className="text-center">
                    <div className="text-xl font-bold text-yellow-600">
                      <CountUp value={lifeInsuranceStats.pending || 0} />
                    </div>
                    <div className="text-xs text-gray-600">Pending</div>
                  </div>
                  <div className="text-center">
                    <div className="text-xl font-bold text-green-600">
                      <CountUp value={lifeInsuranceStats.settled || 0} />
                    </div>
                    <div className="text-xs text-gray-600">Settled</div>
                  </div>
                  <div className="text-center">
                    <div className="text-xl font-bold text-red-600">
                      <CountUp value={lifeInsuranceStats.rejected || 0} />
                    </div>
                    <div className="text-xs text-gray-600">Rejected</div>
                  </div>
                </div>
                
                <div className="flex gap-2">
                  <Button 
                    className="flex-1"
                    onClick={() => setLocation("/life-insurance")}
                  >
                    <Heart className="w-4 h-4 mr-2" />
                    View Life Insurance
                  </Button>
                  {hasPermission(PERMISSIONS.LIFE_INSURANCE_CREATE) && (
                    <Button 
                      variant="outline" 
                      onClick={() => setLocation("/life-insurance?action=add")}
                    >
                      <Plus className="w-4 h-4 mr-2" />
                      Add New
                    </Button>
                  )}
              </div>
            </CardContent>
          </Card>
          </HoverScale>

          <HoverScale>
            <Card className="stats-card">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Building2 className="w-5 h-5 text-green-600" />
                  Hospicase
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-gray-600 mb-4">
                  Track hospital claims, manage settlements, and monitor claim status.
                </p>
                
                <div className="grid grid-cols-3 gap-2 mb-4">
                  <div className="text-center">
                    <div className="text-xl font-bold text-yellow-600">
                      <CountUp value={hospicaseStats.pending || 0} />
                    </div>
                    <div className="text-xs text-gray-600">Pending</div>
                  </div>
                  <div className="text-center">
                    <div className="text-xl font-bold text-green-600">
                      <CountUp value={hospicaseStats.settled || 0} />
                    </div>
                    <div className="text-xs text-gray-600">Settled</div>
                  </div>
                  <div className="text-center">
                    <div className="text-xl font-bold text-red-600">
                      <CountUp value={hospicaseStats.rejected || 0} />
                    </div>
                    <div className="text-xs text-gray-600">Rejected</div>
                  </div>
                </div>
                
                <div className="flex gap-2">
                  <Button 
                    className="flex-1"
                    onClick={() => setLocation("/hospicase")}
                  >
                    <Building2 className="w-4 h-4 mr-2" />
                    View Claims
                  </Button>
                  {hasPermission(PERMISSIONS.HOSPICASE_CREATE) && (
                    <Button 
                      variant="outline" 
                      onClick={() => setLocation("/hospicase?action=add")}
                    >
                      <Plus className="w-4 h-4 mr-2" />
                      Add New
                    </Button>
                  )}
              </div>
            </CardContent>
          </Card>
          </HoverScale>

          <HoverScale>
            <Card className="stats-card">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <FileSpreadsheet className="w-5 h-5 text-purple-600" />
                  Master Sheet
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-gray-600 mb-4">
                  Manage loan and client information with comprehensive data tracking.
                </p>
                
                <div className="grid grid-cols-2 gap-4 mb-4">
                  <div className="text-center">
                    <div className="text-2xl font-bold text-purple-600">
                      15
                    </div>
                    <div className="text-sm text-gray-600">Data Fields</div>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-bold text-blue-600">
                      <CountUp value={0} />
                    </div>
                    <div className="text-sm text-gray-600">Total Entries</div>
                  </div>
                </div>
                
                <div className="flex gap-2">
                  <Button 
                    className="flex-1"
                    onClick={() => setLocation("/master-sheet")}
                  >
                    <FileSpreadsheet className="w-4 h-4 mr-2" />
                    View Master Sheet
                  </Button>
                  {hasPermission(PERMISSIONS.MASTER_SHEET_CREATE) && (
                    <Button 
                      variant="outline" 
                      onClick={() => setLocation("/master-sheet?action=add")}
                    >
                      <Plus className="w-4 h-4 mr-2" />
                      Add New
                    </Button>
                  )}
              </div>
            </CardContent>
          </Card>
          </HoverScale>
        </div>
      </div>
      
      <OnboardingTutorial
        isOpen={showTutorial}
        onClose={closeTutorial}
        userRole={user?.role || "viewer"}
      />
    </div>
  );
}
