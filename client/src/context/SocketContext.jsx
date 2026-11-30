import React, { createContext, useContext, useEffect, useState } from 'react';
import { io } from 'socket.io-client';

const SocketContext = createContext(null);

function isStandaloneVercel() {
  return (
    import.meta.env.VITE_DEMO_MODE === 'true' ||
    (!import.meta.env.VITE_SOCKET_URL &&
      typeof window !== 'undefined' &&
      window.location.hostname.endsWith('.vercel.app'))
  );
}

function createLocalDemoSocket() {
  const listeners = new Map();
  const history = [
    {
      id: 'demo-chat-1',
      sender: 'Sara Khan',
      text: 'Welcome to Foundlium live community chat! Drop a note if you spotted a lost item.',
      createdAt: new Date(Date.now() - 1000 * 60 * 14).toISOString()
    }
  ];

  function emitLocal(event, payload) {
    const set = listeners.get(event);
    if (!set) return;
    set.forEach((fn) => fn(payload));
  }

  return {
    on(event, fn) {
      if (!listeners.has(event)) listeners.set(event, new Set());
      listeners.get(event).add(fn);
      if (event === 'chat:history') fn(history);
    },
    off(event, fn) {
      const set = listeners.get(event);
      if (set) set.delete(fn);
    },
    emit(event, payload) {
      if (event === 'chat:message' && payload && payload.text) {
        const msg = {
          id: `demo-msg-${Date.now()}`,
          sender: payload.sender || 'Guest Visitor',
          text: payload.text,
          createdAt: new Date().toISOString()
        };
        history.push(msg);
        emitLocal('chat:message', msg);
      }
    },
    disconnect() {
      listeners.clear();
    }
  };
}

export function SocketProvider({ children }) {
  const [socket, setSocket] = useState(null);
  const [connected, setConnected] = useState(false);
  const [onlineCount, setOnlineCount] = useState(1);
  const [liveAlert, setLiveAlert] = useState(null);

  useEffect(() => {
    if (isStandaloneVercel()) {
      const demoSocket = createLocalDemoSocket();
      setSocket(demoSocket);
      setConnected(true);
      setOnlineCount(3);
      return () => demoSocket.disconnect();
    }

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
