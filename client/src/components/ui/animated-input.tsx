import React, { useState, forwardRef } from "react";
import { cn } from "@/lib/utils";
import { FloatingLabel, FadeIn, Shake } from "./microinteractions";

interface AnimatedInputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label: string;
  error?: string;
  className?: string;
}

export const AnimatedInput = forwardRef<HTMLInputElement, AnimatedInputProps>(
  ({ label, error, className, ...props }, ref) => {
    const [isFocused, setIsFocused] = useState(false);
    const [hasValue, setHasValue] = useState(false);

    const handleFocus = () => setIsFocused(true);
    const handleBlur = (e: React.FocusEvent<HTMLInputElement>) => {
      setIsFocused(false);
      setHasValue(!!e.target.value);
    };

    return (
      <FadeIn className="space-y-2">
        <div className="relative">
          <Shake trigger={!!error}>
            <FloatingLabel
              label={label}
              isFocused={isFocused}
              hasValue={hasValue}
              className="block"
            >
              <input
                ref={ref}
                onFocus={handleFocus}
                onBlur={handleBlur}
                className={cn(
                  "w-full px-3 py-3 border border-gray-300 rounded-md shadow-sm",
                  "focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500",
                  "transition-all duration-200",
                  "placeholder-transparent",
                  error && "border-red-500 focus:ring-red-500 focus:border-red-500",
                  className
                )}
                {...props}
              />
            </FloatingLabel>
          </Shake>
          {error && (
            <FadeIn className="mt-1 text-sm text-red-600">
              {error}
            </FadeIn>
          )}
        </div>
      </FadeIn>
    );
  }
);

AnimatedInput.displayName = "AnimatedInput";