import React from "react";
import { motion } from "framer-motion";
import { HoverScale, StaggerContainer, StaggerItem, FadeIn } from "./microinteractions";
import { cn } from "@/lib/utils";

interface AnimatedTableProps {
  children: React.ReactNode;
  className?: string;
}

export const AnimatedTable: React.FC<AnimatedTableProps> = ({ children, className }) => (
  <FadeIn className={cn("overflow-hidden rounded-lg border border-gray-200", className)}>
    <div className="overflow-x-auto">
      <table className="min-w-full divide-y divide-gray-200">
        {children}
      </table>
    </div>
  </FadeIn>
);

interface AnimatedTableHeaderProps {
  children: React.ReactNode;
  className?: string;
}

export const AnimatedTableHeader: React.FC<AnimatedTableHeaderProps> = ({ children, className }) => (
  <thead className={cn("bg-gray-50", className)}>
    <tr>{children}</tr>
  </thead>
);

interface AnimatedTableBodyProps {
  children: React.ReactNode;
  className?: string;
}

export const AnimatedTableBody: React.FC<AnimatedTableBodyProps> = ({ children, className }) => (
  <StaggerContainer>
    <tbody className={cn("bg-white divide-y divide-gray-200", className)}>
      {children}
    </tbody>
  </StaggerContainer>
);

interface AnimatedTableRowProps {
  children: React.ReactNode;
  className?: string;
  onClick?: () => void;
  hoverable?: boolean;
}

export const AnimatedTableRow: React.FC<AnimatedTableRowProps> = ({ 
  children, 
  className, 
  onClick, 
  hoverable = true 
}) => (
  <StaggerItem>
    <motion.tr
      whileHover={hoverable ? { backgroundColor: "#f9fafb" } : {}}
      onClick={onClick}
      className={cn(
        "transition-colors duration-200",
        onClick && "cursor-pointer",
        className
      )}
    >
      {children}
    </motion.tr>
  </StaggerItem>
);

interface AnimatedTableCellProps {
  children: React.ReactNode;
  className?: string;
  header?: boolean;
}

export const AnimatedTableCell: React.FC<AnimatedTableCellProps> = ({ 
  children, 
  className, 
  header = false 
}) => {
  const Component = header ? "th" : "td";
  
  return (
    <Component
      className={cn(
        "px-6 py-4 text-sm",
        header 
          ? "text-left font-medium text-gray-900 uppercase tracking-wider"
          : "text-gray-900",
        className
      )}
    >
      {children}
    </Component>
  );
};

interface AnimatedTableActionProps {
  children: React.ReactNode;
  className?: string;
}

export const AnimatedTableAction: React.FC<AnimatedTableActionProps> = ({ children, className }) => (
  <div className={cn("flex items-center space-x-2", className)}>
    {React.Children.map(children, (child, index) => (
      <HoverScale key={index}>
        {child}
      </HoverScale>
    ))}
  </div>
);

interface AnimatedCardProps {
  children: React.ReactNode;
  className?: string;
  hoverable?: boolean;
}

export const AnimatedCard: React.FC<AnimatedCardProps> = ({ 
  children, 
  className, 
  hoverable = true 
}) => (
  <motion.div
    whileHover={hoverable ? { y: -2, boxShadow: "0 10px 25px rgba(0, 0, 0, 0.1)" } : {}}
    transition={{ duration: 0.2 }}
    className={cn(
      "bg-white rounded-lg border border-gray-200 p-6 shadow-sm",
      "transition-all duration-200",
      className
    )}
  >
    {children}
  </motion.div>
);

interface AnimatedBadgeProps {
  children: React.ReactNode;
  variant?: "success" | "warning" | "error" | "info" | "default";
  className?: string;
}

export const AnimatedBadge: React.FC<AnimatedBadgeProps> = ({ 
  children, 
  variant = "default", 
  className 
}) => {
  const variants = {
    success: "bg-green-100 text-green-800",
    warning: "bg-yellow-100 text-yellow-800",
    error: "bg-red-100 text-red-800",
    info: "bg-blue-100 text-blue-800",
    default: "bg-gray-100 text-gray-800"
  };

  return (
    <motion.span
      whileHover={{ scale: 1.05 }}
      whileTap={{ scale: 0.95 }}
      className={cn(
        "inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium transition-all duration-200",
        variants[variant],
        className
      )}
    >
      {children}
    </motion.span>
  );
};

interface AnimatedSearchProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  className?: string;
}

export const AnimatedSearch: React.FC<AnimatedSearchProps> = ({ 
  value, 
  onChange, 
  placeholder = "Search...", 
  className 
}) => (
  <motion.div
    whileFocus={{ scale: 1.02 }}
    className={cn("relative", className)}
  >
    <input
      type="text"
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
      className="w-full px-4 py-2 pl-10 pr-4 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200"
    />
    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
      <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
      </svg>
    </div>
  </motion.div>
);