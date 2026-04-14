import React from "react";
import { Pulse, FadeIn } from "./microinteractions";
import { cn } from "@/lib/utils";

interface LoadingSpinnerProps {
  size?: "sm" | "md" | "lg";
  className?: string;
  text?: string;
}

export const LoadingSpinner: React.FC<LoadingSpinnerProps> = ({
  size = "md",
  className = "",
  text = "Loading..."
}) => {
  const sizeClasses = {
    sm: "w-4 h-4",
    md: "w-8 h-8",
    lg: "w-12 h-12"
  };

  return (
    <FadeIn className={cn("flex flex-col items-center justify-center space-y-4", className)}>
      <Pulse>
        <div className={cn("animate-spin rounded-full border-2 border-gray-300 border-t-blue-600", sizeClasses[size])} />
      </Pulse>
      {text && (
        <div className="text-sm text-gray-600 animate-pulse">
          {text}
        </div>
      )}
    </FadeIn>
  );
};

interface SkeletonProps {
  className?: string;
  rows?: number;
}

export const Skeleton: React.FC<SkeletonProps> = ({ className = "", rows = 1 }) => (
  <div className={cn("space-y-3", className)}>
    {Array.from({ length: rows }).map((_, index) => (
      <div
        key={index}
        className="animate-pulse bg-gray-200 rounded-md h-4 w-full"
        style={{
          animationDelay: `${index * 0.1}s`
        }}
      />
    ))}
  </div>
);

interface TableSkeletonProps {
  rows?: number;
  columns?: number;
  className?: string;
}

export const TableSkeleton: React.FC<TableSkeletonProps> = ({ 
  rows = 5, 
  columns = 4, 
  className = "" 
}) => (
  <div className={cn("space-y-3", className)}>
    {Array.from({ length: rows }).map((_, rowIndex) => (
      <div key={rowIndex} className="flex space-x-4">
        {Array.from({ length: columns }).map((_, colIndex) => (
          <div
            key={colIndex}
            className="animate-pulse bg-gray-200 rounded-md h-4 flex-1"
            style={{
              animationDelay: `${(rowIndex * columns + colIndex) * 0.05}s`
            }}
          />
        ))}
      </div>
    ))}
  </div>
);

interface CardSkeletonProps {
  className?: string;
}

export const CardSkeleton: React.FC<CardSkeletonProps> = ({ className = "" }) => (
  <div className={cn("border border-gray-200 rounded-lg p-4 space-y-3", className)}>
    <div className="animate-pulse bg-gray-200 rounded-md h-6 w-3/4" />
    <div className="animate-pulse bg-gray-200 rounded-md h-4 w-1/2" />
    <div className="space-y-2">
      <div className="animate-pulse bg-gray-200 rounded-md h-4 w-full" />
      <div className="animate-pulse bg-gray-200 rounded-md h-4 w-5/6" />
    </div>
  </div>
);