import { io, Socket } from 'socket.io-client';

const getSocketUrl = () => {
  if (typeof window !== 'undefined') {
    const hostname = window.location.hostname;
    if (hostname === 'localhost' || hostname === '127.0.0.1') {
      return 'http://127.0.0.1:5000';
    }
    return `http://${hostname}:5000`;
  }
  if (process.env.NEXT_PUBLIC_SOCKET_URL) {
    return process.env.NEXT_PUBLIC_SOCKET_URL;
  }
  return 'http://127.0.0.1:5000';
};

export const socket: Socket = io(getSocketUrl(), {
  autoConnect: false,
  reconnectionAttempts: 15,
  reconnectionDelay: 1000,
  transports: ['polling', 'websocket']
});

