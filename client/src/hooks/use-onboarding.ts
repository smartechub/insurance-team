import { useState, useEffect } from "react";

export function useOnboarding() {
  const [showTutorial, setShowTutorial] = useState(false);
  const [isFirstTime, setIsFirstTime] = useState(false);

  useEffect(() => {
    const hasCompletedTutorial = localStorage.getItem("insurance-tracker-tutorial-completed");
    const isFirstTimeUser = !hasCompletedTutorial;
    
    setIsFirstTime(isFirstTimeUser);
    
    // Show tutorial automatically for first-time users after a brief delay
    if (isFirstTimeUser) {
      const timer = setTimeout(() => {
        setShowTutorial(true);
      }, 2000); // 2 second delay to let the page load

      return () => clearTimeout(timer);
    }
  }, []);

  const startTutorial = () => {
    setShowTutorial(true);
  };

  const closeTutorial = () => {
    setShowTutorial(false);
  };

  const markTutorialCompleted = () => {
    localStorage.setItem("insurance-tracker-tutorial-completed", "true");
    setIsFirstTime(false);
    setShowTutorial(false);
  };

  return {
    showTutorial,
    isFirstTime,
    startTutorial,
    closeTutorial,
    markTutorialCompleted,
  };
}