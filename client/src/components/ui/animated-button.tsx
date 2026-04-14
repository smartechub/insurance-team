import React from "react";
import { Button } from "./button";
import { HoverScale, Ripple } from "./microinteractions";
import { cn } from "@/lib/utils";

interface AnimatedButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "default" | "destructive" | "outline" | "secondary" | "ghost" | "link";
  size?: "default" | "sm" | "lg" | "icon";
  children: React.ReactNode;
  withRipple?: boolean;
  withHover?: boolean;
  className?: string;
}

export const AnimatedButton = React.forwardRef<HTMLButtonElement, AnimatedButtonProps>(
  ({ 
    variant = "default", 
    size = "default", 
    children, 
    withRipple = false, 
    withHover = true,
    className,
    ...props 
  }, ref) => {
    const ButtonComponent = (
      <Button
        ref={ref}
        variant={variant}
        size={size}
        className={cn(
          "transition-all duration-200 transform active:scale-95",
          className
        )}
        {...props}
      >
        {children}
      </Button>
    );

    if (withRipple) {
      return (
        <Ripple>
          {withHover ? (
            <HoverScale>
              {ButtonComponent}
            </HoverScale>
          ) : (
            ButtonComponent
          )}
        </Ripple>
      );
    }

    return withHover ? (
      <HoverScale>
        {ButtonComponent}
      </HoverScale>
    ) : (
      ButtonComponent
    );
  }
);

AnimatedButton.displayName = "AnimatedButton";