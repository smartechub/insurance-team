import React from "react";
import { motion, AnimatePresence } from "framer-motion";
import { CheckCircle, AlertCircle, XCircle, Info, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { SlideIn, FadeIn } from "./microinteractions";

interface NotificationProps {
  type: "success" | "error" | "warning" | "info";
  title: string;
  message?: string;
  isVisible: boolean;
  onClose: () => void;
  duration?: number;
  className?: string;
}

export const Notification: React.FC<NotificationProps> = ({
  type,
  title,
  message,
  isVisible,
  onClose,
  duration = 5000,
  className = ""
}) => {
  const icons = {
    success: <CheckCircle className="w-5 h-5 text-green-600" />,
    error: <XCircle className="w-5 h-5 text-red-600" />,
    warning: <AlertCircle className="w-5 h-5 text-yellow-600" />,
    info: <Info className="w-5 h-5 text-blue-600" />
  };

  const bgColors = {
    success: "bg-green-50 border-green-200",
    error: "bg-red-50 border-red-200",
    warning: "bg-yellow-50 border-yellow-200",
    info: "bg-blue-50 border-blue-200"
  };

  React.useEffect(() => {
    if (isVisible && duration > 0) {
      const timer = setTimeout(() => {
        onClose();
      }, duration);
      return () => clearTimeout(timer);
    }
  }, [isVisible, duration, onClose]);

  return (
    <AnimatePresence>
      {isVisible && (
        <motion.div
          initial={{ opacity: 0, y: -50, scale: 0.95 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: -50, scale: 0.95 }}
          transition={{ duration: 0.2 }}
          className={cn(
            "fixed top-4 right-4 z-50 max-w-sm w-full border rounded-lg p-4 shadow-lg",
            bgColors[type],
            className
          )}
        >
          <div className="flex items-start space-x-3">
            <div className="flex-shrink-0">
              {icons[type]}
            </div>
            <div className="flex-1 min-w-0">
              <h4 className="text-sm font-medium text-gray-900">{title}</h4>
              {message && (
                <p className="mt-1 text-sm text-gray-600">{message}</p>
              )}
            </div>
            <button
              onClick={onClose}
              className="flex-shrink-0 ml-4 text-gray-400 hover:text-gray-600 transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

interface ToastProps {
  type: "success" | "error" | "warning" | "info";
  title: string;
  message?: string;
  duration?: number;
}

export const useNotification = () => {
  const [notification, setNotification] = React.useState<(ToastProps & { isVisible: boolean }) | null>(null);

  const showNotification = (props: ToastProps) => {
    setNotification({ ...props, isVisible: true });
  };

  const hideNotification = () => {
    setNotification(prev => prev ? { ...prev, isVisible: false } : null);
  };

  const NotificationComponent = notification ? (
    <Notification
      type={notification.type}
      title={notification.title}
      message={notification.message}
      isVisible={notification.isVisible}
      onClose={hideNotification}
      duration={notification.duration}
    />
  ) : null;

  return {
    showNotification,
    hideNotification,
    NotificationComponent
  };
};

interface ProgressToastProps {
  title: string;
  progress: number;
  isVisible: boolean;
  onClose: () => void;
}

export const ProgressToast: React.FC<ProgressToastProps> = ({
  title,
  progress,
  isVisible,
  onClose
}) => (
  <AnimatePresence>
    {isVisible && (
      <SlideIn direction="right" className="fixed top-4 right-4 z-50 max-w-sm w-full bg-white border border-gray-200 rounded-lg p-4 shadow-lg">
        <div className="flex items-center justify-between mb-2">
          <h4 className="text-sm font-medium text-gray-900">{title}</h4>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
        <div className="w-full bg-gray-200 rounded-full h-2">
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${progress}%` }}
            transition={{ duration: 0.5 }}
            className="bg-blue-600 h-2 rounded-full"
          />
        </div>
        <p className="text-xs text-gray-500 mt-1">{progress}% complete</p>
      </SlideIn>
    )}
  </AnimatePresence>
);