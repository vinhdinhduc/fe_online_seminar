import { createContext, useContext, useEffect, useRef } from 'react';
import { io } from 'socket.io-client';
import { useSelector } from 'react-redux';

const SocketContext = createContext(null);

export function SocketProvider({ children }) {
  const socketRef = useRef(null);
  const { user } = useSelector((s) => s.auth);

  useEffect(() => {
    if (user) {
      const token = localStorage.getItem('accessToken');
      if (!token) return;
      socketRef.current = io('/', {
        auth: { token },
        transports: ['websocket', 'polling'],
        reconnection: true,
      });
      return () => { socketRef.current?.disconnect(); socketRef.current = null; };
    }
  }, [user?.id]);

  return (
    <SocketContext.Provider value={socketRef.current}>
      {children}
    </SocketContext.Provider>
  );
}

export const useSocketContext = () => useContext(SocketContext);
