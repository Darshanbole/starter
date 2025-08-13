import React, { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Button } from "@/components/ui/button";
import { Download, Printer } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";

interface LogEntry {
  timestamp: Date;
  action: string;
  details?: string;
  vital?: {
    type: string;
    value: string | number;
  };
}

interface DocumentationPanelProps {
  logs?: LogEntry[];
  startTime?: Date;
  currentStep?: number;
  onExport?: () => void;
  onPrint?: () => void;
}

const DocumentationPanel = ({
  logs = [
    {
      timestamp: new Date(Date.now() - 65000),
      action: "Resuscitation Started",
      details: "Initial assessment begun",
    },
    {
      timestamp: new Date(Date.now() - 60000),
      action: "Baby Positioned",
      details: "Placed on warmer",
    },
    {
      timestamp: new Date(Date.now() - 55000),
      action: "Warmth Maintained",
      details: "Covered with warm blanket",
    },
    {
      timestamp: new Date(Date.now() - 50000),
      action: "Tone & Cry Checked",
      details: "Poor tone, no cry",
    },
    {
      timestamp: new Date(Date.now() - 45000),
      action: "Airway Opened",
      details: "Sniffing position",
    },
    {
      timestamp: new Date(Date.now() - 40000),
      action: "Mouth Suctioned",
      vital: {
        type: "HR",
        value: "80",
      },
    },
    {
      timestamp: new Date(Date.now() - 30000),
      action: "PPV Started",
      details: "40 breaths/min",
    },
    {
      timestamp: new Date(Date.now() - 15000),
      action: "Heart Rate Checked",
      vital: {
        type: "HR",
        value: "120",
      },
    },
  ],
  startTime = new Date(Date.now() - 65000),
  currentStep = 8,
  onExport = () => console.log("Exporting documentation"),
  onPrint = () => console.log("Printing documentation"),
}: DocumentationPanelProps) => {
  const [filter, setFilter] = useState<"all" | "vitals" | "actions">("all");

  // Calculate key metrics
  const elapsedTime = Math.floor((Date.now() - startTime.getTime()) / 1000);
  const minutesElapsed = Math.floor(elapsedTime / 60);
  const secondsElapsed = elapsedTime % 60;

  // Get the latest vital signs
  const latestHR =
    logs
      .filter((log) => log.vital?.type === "HR")
      .sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime())[0]?.vital
      ?.value || "--";

  const filteredLogs = logs.filter((log) => {
    if (filter === "all") return true;
    if (filter === "vitals") return !!log.vital;
    if (filter === "actions") return !log.vital;
    return true;
  });

  return (
    <Card className="h-full bg-white shadow-md">
      <CardHeader className="pb-2">
        <div className="flex justify-between items-center">
          <CardTitle className="text-lg font-semibold text-gray-800">
            Documentation
          </CardTitle>
          <div className="flex space-x-2">
            <Button variant="outline" size="sm" onClick={onExport}>
              <Download className="h-4 w-4 mr-1" />
              Export
            </Button>
            <Button variant="outline" size="sm" onClick={onPrint}>
              <Printer className="h-4 w-4 mr-1" />
              Print
            </Button>
          </div>
        </div>
      </CardHeader>

      <CardContent className="pt-0">
        {/* Summary Section */}
        <div className="bg-gray-50 p-3 rounded-md mb-3">
          <h3 className="text-sm font-medium text-gray-700 mb-2">Summary</h3>
          <div className="grid grid-cols-2 gap-2 text-sm">
            <div>
              <p className="text-gray-500">Elapsed Time</p>
              <p className="font-medium">
                {minutesElapsed}m {secondsElapsed}s
              </p>
            </div>
            <div>
              <p className="text-gray-500">Current Step</p>
              <p className="font-medium">{currentStep}/25</p>
            </div>
            <div>
              <p className="text-gray-500">Latest HR</p>
              <p className="font-medium">{latestHR} bpm</p>
            </div>
            <div>
              <p className="text-gray-500">Interventions</p>
              <p className="font-medium">{logs.length}</p>
            </div>
          </div>
        </div>

        {/* Filter Tabs */}
        <div className="flex space-x-2 mb-3">
          <Badge
            variant={filter === "all" ? "default" : "outline"}
            className="cursor-pointer"
            onClick={() => setFilter("all")}
          >
            All
          </Badge>
          <Badge
            variant={filter === "actions" ? "default" : "outline"}
            className="cursor-pointer"
            onClick={() => setFilter("actions")}
          >
            Actions
          </Badge>
          <Badge
            variant={filter === "vitals" ? "default" : "outline"}
            className="cursor-pointer"
            onClick={() => setFilter("vitals")}
          >
            Vitals
          </Badge>
        </div>

        {/* Log Entries */}
        <ScrollArea className="h-[400px] pr-4">
          <div className="space-y-3">
            {filteredLogs.map((log, index) => {
              const timeString = log.timestamp.toLocaleTimeString([], {
                hour: "2-digit",
                minute: "2-digit",
                second: "2-digit",
              });
              const secondsFromStart = Math.floor(
                (log.timestamp.getTime() - startTime.getTime()) / 1000,
              );

              return (
                <div key={index} className="relative">
                  <div className="flex items-start">
                    <div className="min-w-[80px] text-xs text-gray-500">
                      {timeString}
                      <div className="text-xs text-gray-400">
                        +{secondsFromStart}s
                      </div>
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center">
                        <h4 className="text-sm font-medium">{log.action}</h4>
                        {log.vital && (
                          <Badge
                            variant="outline"
                            className="ml-2 bg-blue-50 text-blue-700 border-blue-200"
                          >
                            {log.vital.type}: {log.vital.value}
                          </Badge>
                        )}
                      </div>
                      {log.details && (
                        <p className="text-xs text-gray-600 mt-0.5">
                          {log.details}
                        </p>
                      )}
                    </div>
                  </div>
                  {index < filteredLogs.length - 1 && (
                    <Separator className="my-3" />
                  )}
                </div>
              );
            })}
          </div>
        </ScrollArea>
      </CardContent>
    </Card>
  );
};

export default DocumentationPanel;
