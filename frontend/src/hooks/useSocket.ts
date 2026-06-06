import { useEffect, useState } from "react";
import { io, Socket } from "socket.io-client";

let socketInstance: Socket | null = null;

export const useSocket = () => {
  const [socket, setSocket] = useState<Socket | null>(null);

  useEffect(() => {
    if (!socketInstance) {
      socketInstance = io(process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000", {
        withCredentials: true,
      });
      
      socketInstance.on("connect", () => {
        console.log("[useSocket] Connected to Socket.io server");
      });
      
      socketInstance.on("disconnect", () => {
        console.log("[useSocket] Disconnected from Socket.io server");
      });
    }

    setSocket(socketInstance);

    return () => {
      // We don't disconnect the socket entirely here to allow reuse across components,
      // unless we want strict lifecycle management. But listeners should be detached in the components.
    };
  }, []);

  return socket;
};
