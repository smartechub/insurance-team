import { LucideIcon } from "lucide-react";

interface StatsCardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  icon: LucideIcon;
  iconColor?: string;
  trend?: {
    value: string;
    isPositive: boolean;
  };
  onClick?: () => void;
}

export function StatsCard({ 
  title, 
  value, 
  subtitle, 
  icon: Icon, 
  iconColor = "text-blue-600", 
  trend,
  onClick 
}: StatsCardProps) {
  return (
    <div 
      className={`stats-card ${onClick ? "cursor-pointer" : ""}`}
      onClick={onClick}
    >
      <div className={`stats-icon ${iconColor.replace("text-", "bg-")}/10 ${iconColor}`}>
        <Icon className="w-6 h-6" />
      </div>
      
      <h3 className="text-2xl font-bold mb-1">{value}</h3>
      <p className="text-gray-600 mb-0">{title}</p>
      
      {subtitle && (
        <p className="text-sm text-gray-500 mt-1">{subtitle}</p>
      )}
      
      {trend && (
        <div className={`text-sm mt-2 ${trend.isPositive ? "text-green-600" : "text-red-600"}`}>
          <span className="font-medium">
            {trend.isPositive ? "↑" : "↓"} {trend.value}
          </span>
        </div>
      )}
    </div>
  );
}
