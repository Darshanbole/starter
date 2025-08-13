import React from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { CheckIcon, XIcon, ArrowRightIcon } from "lucide-react";

export interface ProtocolStepProps {
  stepNumber: number;
  title: string;
  instruction: string;
  isDecision?: boolean;
  status: "completed" | "current" | "pending";
  onYes?: () => void;
  onNo?: () => void;
  onContinue?: () => void;
  timeElapsed?: number; // Time in seconds since step started
}

const ProtocolStep = ({
  stepNumber = 1,
  title = "Protocol Step",
  instruction = "Follow the protocol instructions",
  isDecision = false,
  status = "pending",
  onYes = () => {},
  onNo = () => {},
  onContinue = () => {},
  timeElapsed = 0,
}: ProtocolStepProps) => {
  // Determine background color based on status
  const getBgColor = () => {
    switch (status) {
      case "completed":
        return "bg-green-50 border-green-200";
      case "current":
        return "bg-blue-50 border-blue-300 shadow-md";
      default:
        return "bg-gray-50 border-gray-200";
    }
  };

  // Format time elapsed
  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, "0")}`;
  };

  return (
    <Card
      className={`w-full max-w-md ${getBgColor()} transition-all duration-300`}
    >
      <CardContent className="pt-4">
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center">
            <div
              className={`w-8 h-8 rounded-full flex items-center justify-center mr-2 
              ${
                status === "completed"
                  ? "bg-green-500 text-white"
                  : status === "current"
                    ? "bg-blue-500 text-white"
                    : "bg-gray-200"
              }`}
            >
              {status === "completed" ? (
                <CheckIcon className="h-5 w-5" />
              ) : (
                stepNumber
              )}
            </div>
            <h3 className="font-medium text-lg">{title}</h3>
          </div>

          {timeElapsed > 0 && (
            <Badge variant="outline" className="ml-2">
              {formatTime(timeElapsed)}
            </Badge>
          )}
        </div>

        <p className="text-gray-700 my-3">{instruction}</p>

        {status === "current" && isDecision && (
          <div className="bg-yellow-50 p-2 rounded-md border border-yellow-200 mt-2">
            <p className="text-sm font-medium text-yellow-800">
              Decision required
            </p>
          </div>
        )}
      </CardContent>

      {status === "current" && (
        <CardFooter className="flex justify-end gap-2 pt-0">
          {isDecision ? (
            <>
              <Button
                variant="outline"
                onClick={onNo}
                className="border-red-300 hover:bg-red-50"
              >
                <XIcon className="h-4 w-4 mr-1" /> No
              </Button>
              <Button
                variant="outline"
                onClick={onYes}
                className="border-green-300 hover:bg-green-50"
              >
                <CheckIcon className="h-4 w-4 mr-1" /> Yes
              </Button>
            </>
          ) : (
            <Button onClick={onContinue}>
              Continue <ArrowRightIcon className="h-4 w-4 ml-1" />
            </Button>
          )}
        </CardFooter>
      )}
    </Card>
  );
};

export default ProtocolStep;
