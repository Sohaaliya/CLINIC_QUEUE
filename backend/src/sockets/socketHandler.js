import { getQueue, getQueueStats, getActivityFeed } from '../services/queueService.js';

let ioInstance = null;

export function initSocket(io) {
  ioInstance = io;

  io.on('connection', (socket) => {
    console.log(`🔌 Client connected: ${socket.id}`);

    // Immediately send current state to newly connected client
    sendInitialData(socket);

    socket.on('disconnect', () => {
      console.log(`🔌 Client disconnected: ${socket.id}`);
    });
  });
}

/**
 * Send initial queue and activities directly to a specific socket.
 */
async function sendInitialData(socket) {
  try {
    const queue = await getQueue();
    const stats = await getQueueStats();
    const activities = getActivityFeed();

    socket.emit('INITIAL_STATE', {
      queue,
      stats,
      activities
    });
  } catch (err) {
    console.error('Error sending initial socket state:', err);
  }
}

/**
 * Broadcast the latest queue state, statistics, and activities to all connected screens.
 */
export async function broadcastQueueUpdate() {
  if (!ioInstance) {
    console.warn('⚠️ Socket.IO instance not initialized yet.');
    return;
  }

  try {
    const queue = await getQueue();
    const stats = await getQueueStats();
    const activities = getActivityFeed();

    ioInstance.emit('QUEUE_UPDATED', {
      queue,
      stats,
      activities
    });
    
    console.log(`📢 Broadcasted queue update. Active patients: ${queue.length}, Waiting: ${stats.totalWaiting}`);
  } catch (err) {
    console.error('Error broadcasting queue update:', err);
  }
}
