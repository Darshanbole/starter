import React, { useState, useEffect } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import ProtocolStep from "./ProtocolStep";
import { ArrowRight, ArrowDown, CheckCircle, Volume2 } from "lucide-react";
import useSpeech from "@/hooks/useSpeech";

interface Step {
  id: number;
  instruction: string;
  isDecision: boolean;
  decisionPrompt?: string;
  nextStepYes?: number;
  nextStepNo?: number;
  completed: boolean;
  current: boolean;
  isStabilization?: boolean;
}

interface DecisionTreeProps {
  currentStep?: number;
  onStepChange?: (step: number, action: string, details?: string) => void;
  isActive?: boolean;
}

const DecisionTree = ({
  currentStep: externalCurrentStep,
  onStepChange = () => {},
  isActive = false,
}: DecisionTreeProps) => {
  const [currentStepId, setCurrentStepId] = useState<number>(
    externalCurrentStep || 1,
  );
  const [completedSteps, setCompletedSteps] = useState<number[]>([]);
  const [path, setPath] = useState<number[]>([1]);
  const { speak } = useSpeech();

  // Define the 25-step protocol
  const [steps, setSteps] = useState<Step[]>([
    {
      id: 1,
      instruction:
        "Position newborn — Place baby on warm surface or chest, dry immediately.",
      isDecision: false,
      completed: false,
      current: true,
    },
    {
      id: 2,
      instruction: "Maintain warmth — Cover with warm cloth, avoid heat loss.",
      isDecision: false,
      completed: false,
      current: false,
    },
    {
      id: 3,
      instruction:
        "Check tone & cry — Quickly assess muscle tone and whether baby cries.",
      isDecision: false,
      completed: false,
      current: false,
    },
    {
      id: 4,
      instruction: "Breathing/crying with good tone?",
      isDecision: true,
      decisionPrompt: "Is the baby breathing/crying with good tone?",
      nextStepYes: 21,
      nextStepNo: 5,
      completed: false,
      current: false,
    },
    {
      id: 5,
      instruction:
        "Open airway — Place in 'sniffing' position (slight head tilt).",
      isDecision: false,
      completed: false,
      current: false,
    },
    {
      id: 6,
      instruction: "Suction mouth — Clear visible secretions from mouth.",
      isDecision: false,
      completed: false,
      current: false,
    },
    {
      id: 7,
      instruction: "Suction nose — If mouth is clear and nose has secretions.",
      isDecision: false,
      completed: false,
      current: false,
    },
    {
      id: 8,
      instruction: "Dry and stimulate — Rub back or soles for ~10 s.",
      isDecision: false,
      completed: false,
      current: false,
    },
    {
      id: 9,
      instruction: "Is spontaneous breathing present now?",
      isDecision: true,
      decisionPrompt: "Is spontaneous breathing present now?",
      nextStepYes: 21,
      nextStepNo: 10,
      completed: false,
      current: false,
    },
    {
      id: 10,
      instruction: "Prepare PPV equipment — Grab bag-mask or T-piece setup.",
      isDecision: false,
      completed: false,
      current: false,
    },
    {
      id: 11,
      instruction:
        "Ensure two-hand mask seal — If possible, set up for optimal airway seal.",
      isDecision: false,
      completed: false,
      current: false,
    },
    {
      id: 12,
      instruction:
        "Begin PPV — Start positive-pressure ventilation at 40–60 breaths/min.",
      isDecision: false,
      completed: false,
      current: false,
    },
    {
      id: 13,
      instruction: "Start 30-second timer — Watch chest rise and heart rate.",
      isDecision: false,
      completed: false,
      current: false,
    },
    {
      id: 14,
      instruction: "Monitor chest rise — Ensure visible chest inflation.",
      isDecision: false,
      completed: false,
      current: false,
    },
    {
      id: 15,
      instruction: "Heart rate >100?",
      isDecision: true,
      decisionPrompt: "Is the heart rate greater than 100?",
      nextStepYes: 21,
      nextStepNo: 16,
      completed: false,
      current: false,
    },
    {
      id: 16,
      instruction:
        "If HR 60–100: optimize PPV—check seal, reposition, increase pressure (MR-SOPA).",
      isDecision: false,
      completed: false,
      current: false,
    },
    {
      id: 17,
      instruction: "Chest rise visible? HR improving?",
      isDecision: true,
      decisionPrompt: "Is chest rise visible and heart rate improving?",
      nextStepYes: 21,
      nextStepNo: 18,
      completed: false,
      current: false,
    },
    {
      id: 18,
      instruction:
        "If HR <60 despite effective PPV — Prepare to start chest compressions.",
      isDecision: false,
      completed: false,
      current: false,
    },
    {
      id: 19,
      instruction:
        "Begin chest compressions + ventilation — Use 3:1 ratio (90 compressions + 30 breaths/min).",
      isDecision: false,
      completed: false,
      current: false,
    },
    {
      id: 20,
      instruction: "Increase oxygen concentration — Up to 100%, per protocol.",
      isDecision: false,
      completed: false,
      current: false,
    },
    {
      id: 21,
      instruction: "Start 60-second compression timer.",
      isDecision: false,
      completed: false,
      current: false,
      isStabilization: true,
    },
    {
      id: 22,
      instruction: "Heart rate >60?",
      isDecision: true,
      decisionPrompt: "Is the heart rate greater than 60?",
      nextStepYes: 25,
      nextStepNo: 23,
      completed: false,
      current: false,
      isStabilization: true,
    },
    {
      id: 23,
      instruction:
        "If HR still <60: Obtain vascular access (e.g., umbilical vein), prepare epinephrine.",
      isDecision: false,
      completed: false,
      current: false,
      isStabilization: true,
    },
    {
      id: 24,
      instruction:
        "Administer epinephrine ± volume — per local dosage guidelines.",
      isDecision: false,
      completed: false,
      current: false,
      isStabilization: true,
    },
    {
      id: 25,
      instruction:
        "Log and reassess — Record action, timestamp; monitor HR and breathing, then proceed to stabilization.",
      isDecision: false,
      completed: false,
      current: false,
      isStabilization: true,
    },
  ]);

  const handleStepComplete = (stepId: number) => {
    // Mark the current step as completed
    const updatedSteps = steps.map((step) => {
      if (step.id === stepId) {
        return { ...step, completed: true, current: false };
      }
      return step;
    });

    // Find the current step
    const currentStep = steps.find((step) => step.id === stepId);

    // Determine the next step
    let nextStepId = stepId + 1;

    // If this is not a decision step, just move to the next step
    if (!currentStep?.isDecision) {
      // Update the next step to be current
      const finalSteps = updatedSteps.map((step) => {
        if (step.id === nextStepId) {
          return { ...step, current: true };
        }
        return step;
      });

      setSteps(finalSteps);
      setCurrentStepId(nextStepId);
      setCompletedSteps([...completedSteps, stepId]);
      setPath([...path, nextStepId]);
      onStepChange(
        nextStepId,
        `Completed step ${stepId}`,
        currentStep?.instruction,
      );
    }
  };

  const handleDecision = (stepId: number, decision: "yes" | "no") => {
    // Mark the current step as completed
    const updatedSteps = steps.map((step) => {
      if (step.id === stepId) {
        return { ...step, completed: true, current: false };
      }
      return step;
    });

    // Find the current step
    const currentStep = steps.find((step) => step.id === stepId);

    // Determine the next step based on the decision
    let nextStepId =
      decision === "yes" ? currentStep?.nextStepYes : currentStep?.nextStepNo;

    if (nextStepId) {
      // Update the next step to be current
      const finalSteps = updatedSteps.map((step) => {
        if (step.id === nextStepId) {
          return { ...step, current: true };
        }
        return step;
      });

      setSteps(finalSteps);
      setCurrentStepId(nextStepId);
      setCompletedSteps([...completedSteps, stepId]);
      setPath([...path, nextStepId]);
    }
  };

  const resetDecisionTree = () => {
    const resetSteps = steps.map((step) => {
      if (step.id === 1) {
        return { ...step, completed: false, current: true };
      }
      return { ...step, completed: false, current: false };
    });

    setSteps(resetSteps);
    setCurrentStepId(1);
    setCompletedSteps([]);
    setPath([1]);
  };

  useEffect(() => {
    const current = steps.find((s) => s.current);
    if (current) {
      speak(`${current.isDecision ? "Decision step." : "Step."} ${current.instruction}`);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [steps]);

  return (
    <Card className="w-full bg-white shadow-lg border-0">
      <CardContent className="p-6">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-bold text-gray-800">
            Golden Minute Decision Tree
          </h2>
          <Button variant="outline" onClick={resetDecisionTree}>
            Reset Protocol
          </Button>
        </div>

        <div className="grid grid-cols-1 gap-4 mb-6">
          {/* Current step highlight */}
          <div className="bg-blue-50 p-4 rounded-lg border border-blue-200">
            <h3 className="text-lg font-medium text-blue-800 mb-2">
              Current Step
            </h3>
            {(() => {
              const currentStep = steps.find((step) => step.current);
              if (!currentStep) return null;

              return (
                <div className="space-y-3">
                  <ProtocolStep
                    stepNumber={currentStep.id}
                    title={`Step ${currentStep.id}`}
                    instruction={currentStep.instruction}
                    isDecision={currentStep.isDecision}
                    status="current"
                    onYes={() => handleDecision(currentStep.id, "yes")}
                    onNo={() => handleDecision(currentStep.id, "no")}
                    onContinue={() => handleStepComplete(currentStep.id)}
                  />
                  <Button size="sm" variant="outline" onClick={() => speak(currentStep.instruction)}>
                    <Volume2 className="h-4 w-4 mr-1" /> Speak this step
                  </Button>
                </div>
              );
            })()}
          </div>
        </div>

        {/* Protocol path visualization */}
        <div className="mb-6">
          <h3 className="text-lg font-medium text-gray-700 mb-3">
            Protocol Path
          </h3>
          <div className="flex flex-wrap items-center gap-2">
            {path.map((stepId, index) => {
              const step = steps.find((s) => s.id === stepId);
              return (
                <React.Fragment key={`path-${stepId}`}>
                  <div
                    className={`flex items-center justify-center h-10 px-3 rounded-md ${step?.isStabilization ? "bg-green-100 text-green-800" : "bg-gray-100 text-gray-800"}`}
                  >
                    <span className="font-medium">{stepId}</span>
                    {step?.completed && (
                      <CheckCircle className="ml-1 h-4 w-4 text-green-600" />
                    )}
                  </div>
                  {index < path.length - 1 && (
                    <ArrowRight className="h-4 w-4 text-gray-400" />
                  )}
                </React.Fragment>
              );
            })}
          </div>
        </div>

        {/* All steps overview */}
        <div>
          <h3 className="text-lg font-medium text-gray-700 mb-3">
            Protocol Overview
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {steps.map((step) => (
              <div
                key={`overview-${step.id}`}
                className={`p-3 rounded-md border ${step.current ? "bg-blue-50 border-blue-300" : step.completed ? "bg-green-50 border-green-300" : step.isStabilization ? "bg-amber-50 border-amber-200" : "bg-gray-50 border-gray-200"}`}
              >
                <div className="flex items-start">
                  <div
                    className={`flex items-center justify-center w-6 h-6 rounded-full mr-2 ${step.current ? "bg-blue-500 text-white" : step.completed ? "bg-green-500 text-white" : "bg-gray-300 text-white"}`}
                  >
                    {step.id}
                  </div>
                  <div>
                    <p
                      className={`text-sm ${step.isDecision ? "font-medium" : ""}`}
                    >
                      {step.instruction.length > 60
                        ? `${step.instruction.substring(0, 60)}...`
                        : step.instruction}
                    </p>
                    {step.isDecision && (
                      <div className="flex items-center mt-1 text-xs text-gray-500">
                        <span>Yes → {step.nextStepYes}</span>
                        <span className="mx-2">|</span>
                        <span>No → {step.nextStepNo}</span>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export default DecisionTree;
