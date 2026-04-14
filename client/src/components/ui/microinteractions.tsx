import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";

// Hover scale animation for buttons and cards
export const HoverScale = ({ 
  children, 
  className = "", 
  scale = 1.02,
  duration = 0.2 
}: { 
  children: React.ReactNode; 
  className?: string; 
  scale?: number; 
  duration?: number; 
}) => (
  <motion.div
    whileHover={{ scale }}
    whileTap={{ scale: 0.98 }}
    transition={{ duration }}
    className={className}
  >
    {children}
  </motion.div>
);

// Fade in animation for page content
export const FadeIn = ({ 
  children, 
  delay = 0, 
  duration = 0.5,
  className = "" 
}: { 
  children: React.ReactNode; 
  delay?: number; 
  duration?: number; 
  className?: string; 
}) => (
  <motion.div
    initial={{ opacity: 0, y: 20 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ delay, duration }}
    className={className}
  >
    {children}
  </motion.div>
);

// Slide in animation for modals and sidebars
export const SlideIn = ({ 
  children, 
  direction = "right", 
  className = "" 
}: { 
  children: React.ReactNode; 
  direction?: "left" | "right" | "up" | "down"; 
  className?: string; 
}) => {
  const variants = {
    left: { x: -300, opacity: 0 },
    right: { x: 300, opacity: 0 },
    up: { y: -100, opacity: 0 },
    down: { y: 100, opacity: 0 }
  };

  return (
    <motion.div
      initial={variants[direction]}
      animate={{ x: 0, y: 0, opacity: 1 }}
      exit={variants[direction]}
      transition={{ type: "spring", stiffness: 300, damping: 30 }}
      className={className}
    >
      {children}
    </motion.div>
  );
};

// Stagger animation for lists
export const StaggerContainer = ({ 
  children, 
  stagger = 0.1, 
  className = "" 
}: { 
  children: React.ReactNode; 
  stagger?: number; 
  className?: string; 
}) => (
  <motion.div
    initial="hidden"
    animate="visible"
    variants={{
      hidden: { opacity: 0 },
      visible: {
        opacity: 1,
        transition: {
          staggerChildren: stagger
        }
      }
    }}
    className={className}
  >
    {children}
  </motion.div>
);

export const StaggerItem = ({ 
  children, 
  className = "" 
}: { 
  children: React.ReactNode; 
  className?: string; 
}) => (
  <motion.div
    variants={{
      hidden: { opacity: 0, y: 20 },
      visible: { opacity: 1, y: 0 }
    }}
    className={className}
  >
    {children}
  </motion.div>
);

// Pulse animation for loading states
export const Pulse = ({ 
  children, 
  className = "" 
}: { 
  children: React.ReactNode; 
  className?: string; 
}) => (
  <motion.div
    animate={{ scale: [1, 1.05, 1] }}
    transition={{ duration: 1.5, repeat: Infinity }}
    className={className}
  >
    {children}
  </motion.div>
);

// Shake animation for errors
export const Shake = ({ 
  children, 
  trigger, 
  className = "" 
}: { 
  children: React.ReactNode; 
  trigger: boolean; 
  className?: string; 
}) => {
  const [isShaking, setIsShaking] = useState(false);

  useEffect(() => {
    if (trigger) {
      setIsShaking(true);
      const timer = setTimeout(() => setIsShaking(false), 500);
      return () => clearTimeout(timer);
    }
  }, [trigger]);

  return (
    <motion.div
      animate={isShaking ? { x: [-5, 5, -5, 5, 0] } : {}}
      transition={{ duration: 0.5 }}
      className={className}
    >
      {children}
    </motion.div>
  );
};

// Bounce animation for success states
export const Bounce = ({ 
  children, 
  trigger, 
  className = "" 
}: { 
  children: React.ReactNode; 
  trigger: boolean; 
  className?: string; 
}) => {
  const [isBouncing, setIsBouncing] = useState(false);

  useEffect(() => {
    if (trigger) {
      setIsBouncing(true);
      const timer = setTimeout(() => setIsBouncing(false), 600);
      return () => clearTimeout(timer);
    }
  }, [trigger]);

  return (
    <motion.div
      animate={isBouncing ? { y: [0, -10, 0] } : {}}
      transition={{ duration: 0.6 }}
      className={className}
    >
      {children}
    </motion.div>
  );
};

// Ripple effect for buttons
export const Ripple = ({ 
  children, 
  className = "" 
}: { 
  children: React.ReactNode; 
  className?: string; 
}) => {
  const [ripples, setRipples] = useState<Array<{ x: number; y: number; id: number }>>([]);

  const handleClick = (event: React.MouseEvent<HTMLDivElement>) => {
    const rect = event.currentTarget.getBoundingClientRect();
    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;
    const id = Date.now();

    setRipples(prev => [...prev, { x, y, id }]);

    setTimeout(() => {
      setRipples(prev => prev.filter(ripple => ripple.id !== id));
    }, 600);
  };

  return (
    <div
      onClick={handleClick}
      className={cn("relative overflow-hidden", className)}
    >
      {children}
      <AnimatePresence>
        {ripples.map(ripple => (
          <motion.span
            key={ripple.id}
            initial={{ scale: 0, opacity: 0.5 }}
            animate={{ scale: 4, opacity: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.6 }}
            className="absolute bg-white rounded-full pointer-events-none"
            style={{
              left: ripple.x - 5,
              top: ripple.y - 5,
              width: 10,
              height: 10,
            }}
          />
        ))}
      </AnimatePresence>
    </div>
  );
};

// Floating label animation for inputs
export const FloatingLabel = ({ 
  children, 
  label, 
  isFocused, 
  hasValue, 
  className = "" 
}: { 
  children: React.ReactNode; 
  label: string; 
  isFocused: boolean; 
  hasValue: boolean; 
  className?: string; 
}) => (
  <div className={cn("relative", className)}>
    {children}
    <motion.label
      animate={{
        y: isFocused || hasValue ? -20 : 0,
        scale: isFocused || hasValue ? 0.85 : 1,
        color: isFocused ? "#3b82f6" : "#6b7280"
      }}
      transition={{ duration: 0.2 }}
      className="absolute left-3 top-3 pointer-events-none origin-left"
    >
      {label}
    </motion.label>
  </div>
);

// Progress bar animation
export const ProgressBar = ({ 
  progress, 
  className = "" 
}: { 
  progress: number; 
  className?: string; 
}) => (
  <div className={cn("w-full bg-gray-200 rounded-full h-2", className)}>
    <motion.div
      initial={{ width: 0 }}
      animate={{ width: `${progress}%` }}
      transition={{ duration: 0.5, ease: "easeInOut" }}
      className="bg-blue-600 h-2 rounded-full"
    />
  </div>
);

// Count up animation for numbers
export const CountUp = ({ 
  value, 
  duration = 1, 
  className = "" 
}: { 
  value: number; 
  duration?: number; 
  className?: string; 
}) => {
  const [count, setCount] = useState(0);

  useEffect(() => {
    const increment = value / (duration * 60);
    const timer = setInterval(() => {
      setCount(prev => {
        if (prev >= value) {
          clearInterval(timer);
          return value;
        }
        return Math.min(prev + increment, value);
      });
    }, 1000 / 60);

    return () => clearInterval(timer);
  }, [value, duration]);

  return <span className={className}>{Math.round(count)}</span>;
};

// Typing animation for text
export const TypeWriter = ({ 
  text, 
  speed = 50, 
  className = "" 
}: { 
  text: string; 
  speed?: number; 
  className?: string; 
}) => {
  const [displayText, setDisplayText] = useState("");
  const [currentIndex, setCurrentIndex] = useState(0);

  useEffect(() => {
    if (currentIndex < text.length) {
      const timer = setTimeout(() => {
        setDisplayText(prev => prev + text[currentIndex]);
        setCurrentIndex(prev => prev + 1);
      }, speed);
      return () => clearTimeout(timer);
    }
  }, [currentIndex, text, speed]);

  return <span className={className}>{displayText}</span>;
};