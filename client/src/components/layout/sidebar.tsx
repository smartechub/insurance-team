import { Link, useLocation } from "wouter";
import { 
  Home, 
  Heart, 
  Building2, 
  FileText, 
  LogOut, 
  Shield,
  User,
  FileSpreadsheet
} from "lucide-react";
import { getAuthState, clearAuthState } from "@/lib/auth";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useQueryClient } from "@tanstack/react-query";
import { useAuth } from "@/contexts/AuthContext";
import { PERMISSIONS } from "@shared/permissions";
import { useIsMobile } from "@/hooks/use-mobile";

interface SidebarProps {
  isOpen?: boolean;
  onClose?: () => void;
}

export function Sidebar({ isOpen, onClose }: SidebarProps) {
  const [location] = useLocation();
  const queryClient = useQueryClient();
  const { user } = getAuthState();
  const { hasPermission } = useAuth();
  const isMobile = useIsMobile();

  const handleLogout = () => {
    clearAuthState();
    queryClient.clear();
    window.location.href = "/login";
  };

  const navItems = [
    {
      path: "/",
      icon: Home,
      label: "Dashboard",
      permission: PERMISSIONS.DASHBOARD_VIEW,
    },
    {
      path: "/life-insurance",
      icon: Heart,
      label: "Life Insurance",
      permission: PERMISSIONS.LIFE_INSURANCE_VIEW,
    },
    {
      path: "/hospicase",
      icon: Building2,
      label: "Hospicase Claims",
      permission: PERMISSIONS.HOSPICASE_VIEW,
    },
    {
      path: "/master-sheet",
      icon: FileSpreadsheet,
      label: "Master Sheet",
      permission: PERMISSIONS.MASTER_SHEET_VIEW,
    },
    {
      path: "/users",
      icon: User,
      label: "User Management",
      permission: PERMISSIONS.USER_VIEW,
    },
    {
      path: "/audit-logs",
      icon: FileText,
      label: "Audit Logs",
      permission: PERMISSIONS.AUDIT_VIEW,
    },
  ];

  const filteredNavItems = navItems.filter(
    item => !item.permission || hasPermission(item.permission)
  );

  // Don't render sidebar if user is not available
  if (!user) {
    return null;
  }

  return (
    <>
      {/* Mobile overlay */}
      {isMobile && isOpen && (
        <div 
          className="fixed inset-0 bg-black bg-opacity-50 z-40"
          onClick={onClose}
        />
      )}
      
      <nav className={`sidebar fixed top-0 left-0 h-full w-80 z-50 transition-transform duration-300 ease-in-out ${
        isMobile ? (isOpen ? 'translate-x-0' : '-translate-x-full') : 'translate-x-0'
      } ${isMobile && !isOpen ? 'pointer-events-none' : ''}`}>
        <div className="h-full flex flex-col">
          {/* Header section */}
          <div className="p-6 pb-4">
            {/* Logo */}
            <div className="flex items-center gap-3 mb-6">
              <Shield className="w-6 h-6 text-white" />
              <h2 className="text-xl font-bold text-white">Insurance Tracker</h2>
            </div>
          </div>

          {/* Navigation - Scrollable area */}
          <div className="flex-1 overflow-y-auto px-6">
            <ul className="space-y-2">
              {filteredNavItems.map((item) => {
                const Icon = item.icon;
                const isActive = location === item.path;
                
                return (
                  <li key={item.path}>
                    <Link href={item.path}>
                      <div 
                        className={`sidebar-nav-link ${isActive ? "active" : ""}`}
                        onClick={onClose}
                      >
                        <Icon className="w-5 h-5" />
                        {item.label}
                      </div>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>

          {/* Logout Button - Always visible at bottom */}
          <div className="p-6 pt-4 border-t border-white/20 bg-gradient-to-t from-black/10 to-transparent">
            <Button
              variant="ghost"
              className="w-full justify-start text-white/80 hover:text-white hover:bg-white/10"
              onClick={handleLogout}
            >
              <LogOut className="w-5 h-5 mr-3" />
              Logout
            </Button>
          </div>
        </div>
    </nav>
    </>
  );
}
