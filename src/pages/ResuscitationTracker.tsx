import React, { useState, useEffect } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import ResuscitationTimer from "@/components/ResuscitationTimer";
import DecisionTree from "@/components/DecisionTree";
import DocumentationPanel from "@/components/DocumentationPanel";
import WebSocketStatus from "@/components/WebSocketStatus";
import { Button } from "@/components/ui/button";
import { RefreshCw, Save, FileDown } from "lucide-react";
import { useWebSocket } from "@/hooks/useWebSocket";
import { useToast } from "@/components/ui/use-toast";
import AIRecommendation from "@/components/AIRecommendation";
import branding from "@/config/branding";

interface LogEntry {
  timestamp: Date;
  action: string;
  details?: string;
}

const ResuscitationTracker = () => {
  const [isActive, setIsActive] = useState(false);
  const [currentStep, setCurrentStep] = useState(1);
  const [logs, setLogs] = useState<LogEntry[]>([]);
  const [messagesCount, setMessagesCount] = useState(0);
  const { toast } = useToast();

  // WebSocket connection for real-time collaboration
  const {
    socket,
    connectionStatus,
    lastMessage,
    sendJsonMessage,
    connect,
    disconnect,
    reconnect,
  } = useWebSocket({
    // Use configurable URL with a reliable public echo fallback
    url: (import.meta as any).env.VITE_WS_URL || "wss://echo.websocket.events",
    shouldReconnect: false, // Disable auto-reconnect to prevent errors
    onOpen: () => {
      try {
        toast({
          title: "WebSocket Connected",
          description: "Real-time collaboration is now active",
        });
      } catch (error) {
        console.warn("Toast error:", error);
      }
    },
    onClose: () => {
      try {
        // Only show toast if connection was previously established
        if (socket) {
          toast({
            title: "WebSocket Disconnected",
            description: "Real-time collaboration is offline",
            variant: "destructive",
          });
        }
      } catch (error) {
        console.warn("Toast error:", error);
      }
    },
    onError: () => {
      // Handle WebSocket errors gracefully
      console.warn(
        "WebSocket connection error - continuing without real-time features",
      );
    },
    onMessage: (message) => {
      try {
        setMessagesCount((prev) => prev + 1);
        // Handle incoming WebSocket messages
        if (message.data?.type === "step_update") {
          setCurrentStep(message.data.step);
          addLogEntry(
            `Remote step update: ${message.data.step}`,
            message.data.details,
          );
        } else if (message.data?.type === "resuscitation_start") {
          setIsActive(true);
          addLogEntry(
            "Remote resuscitation started",
            "Started by another user",
          );
        }
      } catch (error) {
        console.warn("Error processing WebSocket message:", error);
      }
    },
  });

  // Start the resuscitation process
  const startResuscitation = () => {
    setIsActive(true);
    addLogEntry("Resuscitation started", "Golden Minute timer initiated");

    // Send WebSocket message to notify other users (if connected)
    try {
      sendJsonMessage({
        type: "resuscitation_start",
        timestamp: new Date().toISOString(),
        user: "current_user",
      });
    } catch (error) {
      console.warn("Could not send WebSocket message:", error);
    }
  };

  // Reset the entire process
  const resetResuscitation = () => {
    if (
      window.confirm(
        "Are you sure you want to reset the resuscitation tracker? All data will be lost.",
      )
    ) {
      setIsActive(false);
      setCurrentStep(1);
      setLogs([]);
    }
  };

  // Add a log entry to the documentation panel
  const addLogEntry = (action: string, details?: string) => {
    const newEntry: LogEntry = {
      timestamp: new Date(),
      action,
      details,
    };
    setLogs((prev) => [...prev, newEntry]);
  };

  // Handle step progression in the decision tree
  const handleStepChange = (
    newStep: number,
    action: string,
    details?: string,
  ) => {
    setCurrentStep(newStep);
    addLogEntry(action, details);

    // Send WebSocket message to sync step changes (if connected)
    try {
      sendJsonMessage({
        type: "step_update",
        step: newStep,
        action,
        details,
        timestamp: new Date().toISOString(),
        user: "current_user",
      });
    } catch (error) {
      console.warn("Could not send WebSocket message:", error);
    }
  };

  // Export documentation as CSV
  const exportDocumentation = () => {
    // Implementation would go here in a real application
    console.log("Exporting documentation...");
  };

  return (
    <div className="min-h-screen bg-slate-50 p-4 md:p-6 lg:p-8">
      <header className="mb-6">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div className="flex items-center gap-3">
            {branding.logoUrl ? (
              <img
                src={branding.logoUrl}
                alt={branding.name}
                className="w-8 h-8"
              />
            ) : null}
            <div>
              <h1 className="text-2xl md:text-3xl font-bold text-slate-800">
                {branding.name}
              </h1>
              <p className="text-slate-600 mt-1">{branding.tagline}</p>
            </div>
          </div>
          <div className="flex gap-2">
            <Button
              variant="outline"
              onClick={resetResuscitation}
              className="flex items-center gap-2"
            >
              <RefreshCw size={16} />
              Reset
            </Button>
            <Button
              onClick={exportDocumentation}
              className="flex items-center gap-2"
            >
              <FileDown size={16} />
              Export Data
            </Button>
          </div>
        </div>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Timer Section */}
        <Card className="lg:col-span-8 bg-white">
          <CardContent className="p-6">
            <ResuscitationTimer
              isActive={isActive}
              onStart={startResuscitation}
              currentStep={currentStep}
            />
          </CardContent>
        </Card>

        {/* Right column: Widgets */}
        <div className="lg:col-span-4 space-y-6">
          {branding.features.collaboration && (
            <WebSocketStatus
              connectionStatus={connectionStatus}
              onConnect={connect}
              onDisconnect={disconnect}
              onReconnect={reconnect}
              lastMessage={lastMessage}
              messagesCount={messagesCount}
            />
          )}

          {/* AI Assistant */}
          {branding.features.ai && <AIRecommendation currentStep={currentStep} />}
        </div>

        {/* Main Content Area */}
        <div className="lg:col-span-8">
          <Card className="bg-white h-full">
            <CardContent className="p-6">
              <h2 className="text-xl font-semibold mb-4 text-slate-800">
                Decision Tree
              </h2>
              <Separator className="mb-6" />
              <DecisionTree
                currentStep={currentStep}
                onStepChange={handleStepChange}
                isActive={isActive}
              />
            </CardContent>
          </Card>
        </div>

        {/* Documentation Panel */}
        <div className="lg:col-span-4">
          <Card className="bg-white h-full">
            <CardContent className="p-6">
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-xl font-semibold text-slate-800">
                  Documentation
                </h2>
                <Button
                  variant="ghost"
                  size="sm"
                  className="flex items-center gap-1"
                >
                  <Save size={14} />
                  Save
                </Button>
              </div>
              <Separator className="mb-6" />
              <DocumentationPanel logs={logs} currentStep={currentStep} />
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default ResuscitationTracker;
