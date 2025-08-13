import { useState, useEffect, useRef, useCallback } from "react";

interface WebSocketMessage {
  type: string;
  data: any;
  timestamp: number;
}

interface UseWebSocketOptions {
  url?: string;
  protocols?: string | string[];
  onOpen?: (event: Event) => void;
  onClose?: (event: CloseEvent) => void;
  onError?: (event: Event) => void;
  onMessage?: (message: WebSocketMessage) => void;
  shouldReconnect?: boolean;
  reconnectInterval?: number;
  maxReconnectAttempts?: number;
}

interface UseWebSocketReturn {
  socket: WebSocket | null;
  connectionStatus: "Connecting" | "Open" | "Closing" | "Closed";
  lastMessage: WebSocketMessage | null;
  sendMessage: (message: any) => void;
  sendJsonMessage: (message: object) => void;
  connect: () => void;
  disconnect: () => void;
  reconnect: () => void;
}

export const useWebSocket = ({
  url = "wss://echo.websocket.org",
  protocols,
  onOpen,
  onClose,
  onError,
  onMessage,
  shouldReconnect = true,
  reconnectInterval = 3000,
  maxReconnectAttempts = 5,
}: UseWebSocketOptions = {}): UseWebSocketReturn => {
  const [socket, setSocket] = useState<WebSocket | null>(null);
  const [connectionStatus, setConnectionStatus] = useState<
    "Connecting" | "Open" | "Closing" | "Closed"
  >("Closed");
  const [lastMessage, setLastMessage] = useState<WebSocketMessage | null>(null);
  const reconnectAttempts = useRef(0);
  const reconnectTimeoutId = useRef<NodeJS.Timeout | null>(null);
  const socketRef = useRef<WebSocket | null>(null);

  const connect = useCallback(() => {
    if (socketRef.current?.readyState === WebSocket.OPEN) {
      return;
    }

    try {
      setConnectionStatus("Connecting");
      const ws = new WebSocket(url, protocols);
      socketRef.current = ws;
      setSocket(ws);

      ws.onopen = (event) => {
        setConnectionStatus("Open");
        reconnectAttempts.current = 0;
        try {
          onOpen?.(event);
        } catch (error) {
          console.warn("Error in onOpen callback:", error);
        }
      };

      ws.onclose = (event) => {
        setConnectionStatus("Closed");
        setSocket(null);
        socketRef.current = null;
        try {
          onClose?.(event);
        } catch (error) {
          console.warn("Error in onClose callback:", error);
        }

        // Auto-reconnect logic
        if (
          shouldReconnect &&
          reconnectAttempts.current < maxReconnectAttempts
        ) {
          reconnectAttempts.current++;
          reconnectTimeoutId.current = setTimeout(() => {
            connect();
          }, reconnectInterval);
        }
      };

      ws.onerror = (event) => {
        setConnectionStatus("Closed");
        try {
          onError?.(event);
        } catch (error) {
          console.warn("Error in onError callback:", error);
        }
      };

      ws.onmessage = (event) => {
        try {
          const parsedMessage: WebSocketMessage = {
            type: "message",
            data: JSON.parse(event.data),
            timestamp: Date.now(),
          };
          setLastMessage(parsedMessage);
          try {
            onMessage?.(parsedMessage);
          } catch (callbackError) {
            console.warn("Error in onMessage callback:", callbackError);
          }
        } catch (error) {
          // If parsing fails, treat as plain text
          const textMessage: WebSocketMessage = {
            type: "text",
            data: event.data,
            timestamp: Date.now(),
          };
          setLastMessage(textMessage);
          try {
            onMessage?.(textMessage);
          } catch (callbackError) {
            console.warn("Error in onMessage callback:", callbackError);
          }
        }
      };
    } catch (error) {
      console.error("WebSocket connection error:", error);
      setConnectionStatus("Closed");
    }
  }, [
    url,
    protocols,
    onOpen,
    onClose,
    onError,
    onMessage,
    shouldReconnect,
    reconnectInterval,
    maxReconnectAttempts,
  ]);

  const disconnect = useCallback(() => {
    if (reconnectTimeoutId.current) {
      clearTimeout(reconnectTimeoutId.current);
      reconnectTimeoutId.current = null;
    }

    if (socketRef.current) {
      setConnectionStatus("Closing");
      socketRef.current.close();
    }
  }, []);

  const reconnect = useCallback(() => {
    disconnect();
    setTimeout(() => {
      reconnectAttempts.current = 0;
      connect();
    }, 100);
  }, [disconnect, connect]);

  const sendMessage = useCallback((message: any) => {
    if (socketRef.current?.readyState === WebSocket.OPEN) {
      socketRef.current.send(message);
    } else {
      console.warn("WebSocket is not connected. Message not sent:", message);
    }
  }, []);

  const sendJsonMessage = useCallback((message: object) => {
    if (socketRef.current?.readyState === WebSocket.OPEN) {
      socketRef.current.send(JSON.stringify(message));
    } else {
      console.warn(
        "WebSocket is not connected. JSON message not sent:",
        message,
      );
    }
  }, []);

  useEffect(() => {
    return () => {
      if (reconnectTimeoutId.current) {
        clearTimeout(reconnectTimeoutId.current);
      }
      if (socketRef.current) {
        socketRef.current.close();
      }
    };
  }, []);

  return {
    socket,
    connectionStatus,
    lastMessage,
    sendMessage,
    sendJsonMessage,
    connect,
    disconnect,
    reconnect,
  };
};

export default useWebSocket;
