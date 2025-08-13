import React from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Wifi, WifiOff, RefreshCw, Zap } from "lucide-react";

interface WebSocketStatusProps {
  connectionStatus: "Connecting" | "Open" | "Closing" | "Closed";
  onConnect?: () => void;
  onDisconnect?: () => void;
  onReconnect?: () => void;
  lastMessage?: any;
  messagesCount?: number;
}

const WebSocketStatus = ({
  connectionStatus = "Closed",
  onConnect = () => {},
  onDisconnect = () => {},
  onReconnect = () => {},
  lastMessage = null,
  messagesCount = 0,
}: WebSocketStatusProps) => {
  const getStatusColor = () => {
    switch (connectionStatus) {
      case "Open":
        return "bg-green-500";
      case "Connecting":
        return "bg-yellow-500";
      case "Closing":
        return "bg-orange-500";
      default:
        return "bg-red-500";
    }
  };

  const getStatusIcon = () => {
    switch (connectionStatus) {
      case "Open":
        return <Wifi className="h-4 w-4" />;
      case "Connecting":
        return <RefreshCw className="h-4 w-4 animate-spin" />;
      default:
        return <WifiOff className="h-4 w-4" />;
    }
  };

  return (
    <Card className="w-full bg-white border-2">
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center justify-between text-lg">
          <div className="flex items-center gap-2">
            <Zap className="h-5 w-5 text-blue-500" />
            WebSocket Connection
          </div>
          <Badge
            variant="outline"
            className={`${getStatusColor()} text-white border-0`}
          >
            <div className="flex items-center gap-1">
              {getStatusIcon()}
              {connectionStatus}
            </div>
          </Badge>
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {/* Connection Controls */}
          <div className="flex gap-2">
            {connectionStatus === "Closed" && (
              <Button
                onClick={onConnect}
                size="sm"
                className="flex items-center gap-1"
              >
                <Wifi className="h-4 w-4" />
                Connect
              </Button>
            )}
            {connectionStatus === "Open" && (
              <Button
                onClick={onDisconnect}
                variant="outline"
                size="sm"
                className="flex items-center gap-1"
              >
                <WifiOff className="h-4 w-4" />
                Disconnect
              </Button>
            )}
            <Button
              onClick={onReconnect}
              variant="outline"
              size="sm"
              className="flex items-center gap-1"
            >
              <RefreshCw className="h-4 w-4" />
              Reconnect
            </Button>
          </div>

          {/* Connection Stats */}
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <p className="text-gray-500">Status</p>
              <p className="font-medium">{connectionStatus}</p>
            </div>
            <div>
              <p className="text-gray-500">Messages</p>
              <p className="font-medium">{messagesCount}</p>
            </div>
          </div>

          {/* Last Message Preview */}
          {lastMessage && (
            <div className="bg-gray-50 p-3 rounded-md">
              <p className="text-xs text-gray-500 mb-1">Last Message:</p>
              <pre className="text-xs text-gray-700 whitespace-pre-wrap break-all">
                {typeof lastMessage.data === "object"
                  ? JSON.stringify(lastMessage.data, null, 2)
                  : lastMessage.data}
              </pre>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
};

export default WebSocketStatus;
