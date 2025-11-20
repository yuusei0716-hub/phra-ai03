import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Sparkles, Heart, MessageCircle, BookOpen } from "lucide-react";

interface MeritNotificationProps {
  meritAwarded?: {
    dailyVisit?: number;
    questionAsked?: number;
    wisdomReceived?: number;
    total?: number;
  };
  show: boolean;
  onHide: () => void;
}

export function MeritNotification({ meritAwarded, show, onHide }: MeritNotificationProps) {
  const [currentStep, setCurrentStep] = useState(0);

  useEffect(() => {
    if (show && meritAwarded) {
      const steps = [];
      if (meritAwarded.dailyVisit) steps.push("dailyVisit");
      if (meritAwarded.questionAsked) steps.push("questionAsked");
      if (meritAwarded.wisdomReceived) steps.push("wisdomReceived");

      let stepIndex = 0;
      const interval = setInterval(() => {
        if (stepIndex < steps.length) {
          setCurrentStep(stepIndex);
          stepIndex++;
        } else {
          clearInterval(interval);
          setTimeout(onHide, 2000);
        }
      }, 1000);

      return () => clearInterval(interval);
    }
  }, [show, meritAwarded, onHide]);

  if (!show || !meritAwarded) return null;

  const getMeritStep = () => {
    const steps = [];
    if (meritAwarded.dailyVisit) {
      steps.push({
        icon: <Heart className="w-5 h-5" />,
        text: "เข้าสู่วัดธรรมปัญญา",
        merit: meritAwarded.dailyVisit,
        color: "text-green-600"
      });
    }
    if (meritAwarded.questionAsked) {
      steps.push({
        icon: <MessageCircle className="w-5 h-5" />,
        text: "ถามคำถามธรรม",
        merit: meritAwarded.questionAsked,
        color: "text-blue-600"
      });
    }
    if (meritAwarded.wisdomReceived) {
      steps.push({
        icon: <BookOpen className="w-5 h-5" />,
        text: "รับฟังคำสอน",
        merit: meritAwarded.wisdomReceived,
        color: "text-orange-600"
      });
    }
    return steps[currentStep];
  };

  const currentMerit = getMeritStep();

  return (
    <AnimatePresence>
      {show && (
        <motion.div
          initial={{ opacity: 0, y: 50, scale: 0.9 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: -50, scale: 0.9 }}
          className="fixed bottom-20 left-1/2 transform -translate-x-1/2 z-50"
        >
          <div className="bg-white rounded-lg shadow-2xl border-2 border-amber-200 p-4 min-w-[280px]">
            <div className="flex items-center justify-center space-x-3">
              <motion.div
                animate={{ rotate: 360 }}
                transition={{ duration: 0.8, ease: "easeInOut" }}
                className="text-amber-500"
              >
                <Sparkles className="w-6 h-6" />
              </motion.div>
              
              <div className="text-center">
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ delay: 0.2 }}
                  className="flex items-center justify-center space-x-2 mb-1"
                >
                  {currentMerit && (
                    <>
                      <span className={currentMerit.color}>
                        {currentMerit.icon}
                      </span>
                      <span className="text-gray-800 font-medium text-sm">
                        {currentMerit.text}
                      </span>
                    </>
                  )}
                </motion.div>
                
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ delay: 0.4 }}
                  className="text-amber-600 font-bold"
                >
                  +{currentMerit?.merit} บุญ
                </motion.div>
              </div>
              
              <motion.div
                animate={{ rotate: -360 }}
                transition={{ duration: 0.8, ease: "easeInOut" }}
                className="text-amber-500"
              >
                <Sparkles className="w-6 h-6" />
              </motion.div>
            </div>
            
            {meritAwarded.total && currentStep === 2 && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.6 }}
                className="text-center mt-2 pt-2 border-t border-amber-200"
              >
                <span className="text-amber-800 text-sm font-semibold">
                  รวม +{meritAwarded.total} บุญ
                </span>
              </motion.div>
            )}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}