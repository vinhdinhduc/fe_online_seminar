import { useEffect, useRef, useCallback } from 'react';
import { io } from 'socket.io-client';

let sharedSocket = null;

export function useSocket() {
  const ensureSocket = useCallback(() => {
    if (!sharedSocket || sharedSocket.disconnected) {
      const token = localStorage.getItem('accessToken');
      if (!token) return null;
      sharedSocket = io('/', {
        auth: { token },
        transports: ['websocket', 'polling'],
        reconnection: true,
        reconnectionAttempts: 5,
        reconnectionDelay: 1000,
      });
    }
    return sharedSocket;
  }, []);

  useEffect(() => {
    return () => { /* Don't disconnect shared socket on unmount */ };
  }, []);

  return { socket: ensureSocket(), ensureSocket };
}

export function useSessionSocket(sessionId, handlers = {}) {
  const socketRef = useRef(null);

  useEffect(() => {
    if (!sessionId) return;
    const token = localStorage.getItem('accessToken');
    if (!token) return;

    const socket = io('/', {
      auth: { token },
      transports: ['websocket', 'polling'],
    });
    socketRef.current = socket;

    socket.on('connect', () => {
      socket.emit('session:join', { sessionId });
    });

    // Register all handlers
    Object.entries(handlers).forEach(([event, handler]) => {
      socket.on(event, handler);
    });

    return () => {
      socket.emit('session:leave', { sessionId });
      socket.disconnect();
    };
  }, [sessionId]);

  const emit = useCallback((event, data) => {
    socketRef.current?.emit(event, data);
  }, []);

  return { emit, socket: socketRef.current };
}
