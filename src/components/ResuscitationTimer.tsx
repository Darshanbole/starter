import React, { useState, useEffect } from "react";
import { Button } from "./ui/button";
import { Card, CardContent } from "./ui/card";
import { Play, Pause, RefreshCw } from "lucide-react";

interface ResuscitationTimerProps {
  onTimeUpdate?: (seconds: number) => void;
  autoStart?: boolean;
  isActive?: boolean;
  onStart?: () => void;
  currentStep?: number;
}

const ResuscitationTimer = ({
  onTimeUpdate = () => {},
  autoStart = false,
  isActive = false,
  onStart = () => {},
  currentStep = 1,
}: ResuscitationTimerProps) => {
  const [seconds, setSeconds] = useState(0);
  const [isRunning, setIsRunning] = useState(autoStart || isActive);
  const [timerState, setTimerState] = useState<
    "normal" | "warning" | "critical"
  >("normal");

  useEffect(() => {
    let interval: NodeJS.Timeout | null = null;

    if (isRunning) {
      interval = setInterval(() => {
        setSeconds((prevSeconds) => {
          const newSeconds = prevSeconds + 1;
          onTimeUpdate(newSeconds);
          return newSeconds;
        });
      }, 1000);
    } else if (interval) {
      clearInterval(interval);
    }

    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isRunning, onTimeUpdate]);

  useEffect(() => {
    if (seconds >= 60) {
      setTimerState("critical");
    } else if (seconds >= 45) {
      setTimerState("warning");
    } else {
      setTimerState("normal");
    }
  }, [seconds]);

  const formatTime = (totalSeconds: number) => {
    const minutes = Math.floor(totalSeconds / 60);
    const remainingSeconds = totalSeconds % 60;
    return `${minutes.toString().padStart(2, "0")}:${remainingSeconds.toString().padStart(2, "0")}`;
  };

  const handleStartPause = () => {
    if (!isRunning && !isActive) {
      onStart();
    }
    setIsRunning(!isRunning);
  };

  const handleReset = () => {
    setIsRunning(false);
    setSeconds(0);
    setTimerState("normal");
    onTimeUpdate(0);
  };

  const getTimerColorClass = () => {
    switch (timerState) {
      case "warning":
        return "text-amber-500";
      case "critical":
        return "text-red-500";
      default:
        return "text-green-500";
    }
  };

  const getTimerLabel = () => {
    if (seconds < 60) {
      return "Golden Minute";
    } else if (seconds < 120) {
      return "Extended Time";
    } else {
      return "Critical Intervention";
    }
  };

  return (
    <Card className="w-full max-w-md bg-white shadow-lg rounded-lg overflow-hidden border-2 border-gray-200">
      <CardContent className="p-6">
        <div className="flex flex-col items-center">
          <h2 className="text-xl font-semibold text-gray-700 mb-2">
            {getTimerLabel()}
          </h2>

          <div className={`text-6xl font-bold mb-4 ${getTimerColorClass()}`}>
            {formatTime(seconds)}
          </div>

          <div className="w-full bg-gray-200 rounded-full h-2.5 mb-6">
            <div
              className={`h-2.5 rounded-full ${timerState === "normal" ? "bg-green-500" : timerState === "warning" ? "bg-amber-500" : "bg-red-500"}`}
              style={{ width: `${Math.min(100, (seconds / 60) * 100)}%` }}
            ></div>
          </div>

          <div className="flex space-x-4">
            <Button
              variant="outline"
              size="lg"
              onClick={handleStartPause}
              className="flex items-center gap-2"
            >
              {isRunning ? (
                <Pause className="h-4 w-4" />
              ) : (
                <Play className="h-4 w-4" />
              )}
              {isRunning ? "Pause" : "Start"}
            </Button>

            <Button
              variant="outline"
              size="lg"
              onClick={handleReset}
              className="flex items-center gap-2"
            >
              <RefreshCw className="h-4 w-4" />
              Reset
            </Button>
          </div>

          {seconds >= 60 && (
            <div className="mt-4 text-center">
              <p className="text-red-500 font-medium">
                {seconds >= 60 ? "Golden Minute exceeded!" : ""}
              </p>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
};

export default ResuscitationTimer;
