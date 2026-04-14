import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { HelpCircle, BookOpen, FileText, Mail, RotateCcw } from "lucide-react";
import { OnboardingTutorial } from "./onboarding-tutorial";

interface HelpMenuProps {
  userRole: string;
}

export function HelpMenu({ userRole }: HelpMenuProps) {
  const [showTutorial, setShowTutorial] = useState(false);

  const handleRestartTutorial = () => {
    localStorage.removeItem("insurance-tracker-tutorial-completed");
    setShowTutorial(true);
  };

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="outline" size="sm" className="h-9">
            <HelpCircle className="w-4 h-4 mr-2" />
            Help
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-56">
          <DropdownMenuItem onClick={() => setShowTutorial(true)}>
            <BookOpen className="w-4 h-4 mr-2" />
            Getting Started Tutorial
          </DropdownMenuItem>
          <DropdownMenuItem onClick={handleRestartTutorial}>
            <RotateCcw className="w-4 h-4 mr-2" />
            Restart Tutorial
          </DropdownMenuItem>
          <DropdownMenuItem>
            <FileText className="w-4 h-4 mr-2" />
            Documentation
          </DropdownMenuItem>
          <DropdownMenuItem>
            <Mail className="w-4 h-4 mr-2" />
            Contact Support
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      <OnboardingTutorial
        isOpen={showTutorial}
        onClose={() => setShowTutorial(false)}
        userRole={userRole}
      />
    </>
  );
}