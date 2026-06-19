import { useEffect, useState, useCallback } from 'react';
import { socket } from '../lib/socket';

const getApiUrl = () => {
  if (typeof window !== 'undefined') {
    const hostname = window.location.hostname;
    if (hostname === 'localhost' || hostname === '127.0.0.1') {
      return 'http://127.0.0.1:5000/api';
    }
    return `http://${hostname}:5000/api`;
  }
  if (process.env.NEXT_PUBLIC_API_URL) {
    return process.env.NEXT_PUBLIC_API_URL;
  }
  return 'http://127.0.0.1:5000/api';
};

const API_URL = getApiUrl();


export function useSocket() {
  const [queue, setQueue] = useState<any[]>([]);
  const [stats, setStats] = useState({
    totalWaiting: 0,
    totalCompleted: 0,
    averageConsultationMins: 6,
    healthStatus: 'Normal',
    healthColor: 'success'
  });
  const [activities, setActivities] = useState<any[]>([]);
  const [isConnected, setIsConnected] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Connect socket and register listeners
  useEffect(() => {
    socket.connect();

    function onConnect() {
      setIsConnected(true);
      setError(null);
    }

    function onDisconnect() {
      setIsConnected(false);
    }

    function onConnectError(err: any) {
      console.error('Socket connection error:', err);
      setError('Connection to queue server lost. Retrying...');
    }

    function onInitialState(data: any) {
      if (data) {
        setQueue(data.queue || []);
        setStats(data.stats || {
          totalWaiting: 0,
          totalCompleted: 0,
          averageConsultationMins: 6,
          healthStatus: 'Normal',
          healthColor: 'success'
        });
        setActivities(data.activities || []);
      }
    }

    function onQueueUpdated(data: any) {
      if (data) {
        setQueue(data.queue || []);
        setStats(data.stats || {
          totalWaiting: 0,
          totalCompleted: 0,
          averageConsultationMins: 6,
          healthStatus: 'Normal',
          healthColor: 'success'
        });
        setActivities(data.activities || []);
      }
    }

    socket.on('connect', onConnect);
    socket.on('disconnect', onDisconnect);
    socket.on('connect_error', onConnectError);
    socket.on('INITIAL_STATE', onInitialState);
    socket.on('QUEUE_UPDATED', onQueueUpdated);

    // If socket is already connected when hook mounts
    if (socket.connected) {
      onConnect();
    }

    return () => {
      socket.off('connect', onConnect);
      socket.off('disconnect', onDisconnect);
      socket.off('connect_error', onConnectError);
      socket.off('INITIAL_STATE', onInitialState);
      socket.off('QUEUE_UPDATED', onQueueUpdated);
      socket.disconnect();
    };
  }, []);

  // Utility triggers for REST API queue commands
  const performQueueAction = useCallback(async (actionType: string, patientId: string = '') => {
    try {
      let endpoint = `${API_URL}/queue/call-next`;
      if (actionType === 'call' && patientId) {
        endpoint = `${API_URL}/queue/call/${patientId}`;
      } else if (actionType === 'start' && patientId) {
        endpoint = `${API_URL}/queue/start/${patientId}`;
      } else if (actionType === 'complete' && patientId) {
        endpoint = `${API_URL}/queue/complete/${patientId}`;
      } else if (actionType === 'skip' && patientId) {
        endpoint = `${API_URL}/queue/skip/${patientId}`;
      } else if (actionType === 'recall' && patientId) {
        endpoint = `${API_URL}/queue/recall/${patientId}`;
      } else if (actionType === 'reset') {
        endpoint = `${API_URL}/queue/reset`;
      } else if (actionType === 'add') {
        endpoint = `${API_URL}/patients`;
      }
      
      // We perform a POST request. If body is passed, handle in caller.
      // This is simple and leaves the data logic unified in the service/backend.
      return { endpoint };
    } catch (err) {
      console.error(`Error triggering queue action ${actionType}:`, err);
      throw err;
    }
  }, []);


  return {
    queue,
    stats,
    activities,
    isConnected,
    error,
    performQueueAction
  };
}
