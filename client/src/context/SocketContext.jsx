import React, { createContext, useContext, useEffect, useState } from 'react';
import { io } from 'socket.io-client';

const SocketContext = createContext(null);

export function SocketProvider({ children }) {
  const [socket, setSocket] = useState(null);
  const [connected, setConnected] = useState(false);
  const [onlineCount, setOnlineCount] = useState(1);
  const [liveAlert, setLiveAlert] = useState(null);

  useEffect(() => {
    const socketUrl = import.meta.env.VITE_SOCKET_URL || window.location.origin;
    const instance = io(socketUrl, {
      transports: ['websocket', 'polling']
    });

    instance.on('connect', () => setConnected(true));
    instance.on('disconnect', () => setConnected(false));
    instance.on('community:onlineCount', (count) => setOnlineCount(count));

    instance.on('item:created', (item) => {
      setLiveAlert(
        `New ${item.type.toUpperCase()} report: "${item.title}" near ${item.location}`
      );
    });

    instance.on('claim:created', (payload) => {
      setLiveAlert(
        `${payload.claimantName} submitted an ownership claim for "${payload.itemTitle}"`
      );
    });

    instance.on('claim:updated', (payload) => {
      setLiveAlert(`Claim for "${payload.itemTitle}" updated to ${payload.status}`);
    });

    setSocket(instance);

    return () => {
      instance.disconnect();
    };
  }, []);

  function dismissAlert() {
    setLiveAlert(null);
  }

  return (
    <SocketContext.Provider
      value={{ socket, connected, onlineCount, liveAlert, dismissAlert }}
    >
      {children}
    </SocketContext.Provider>
  );
}

export function useSocket() {
  return useContext(SocketContext);
}
