import express from 'express';
import { 
  callNextPatient, 
  callPatient, 
  startConsultation, 
  completeConsultation, 
  skipPatient, 
  recallPatient, 
  getQueueStats, 
  getActivityFeed,
  logActivity,
  clearActivityFeed
} from '../services/queueService.js';
import { Patient, Consultation, CategoryStats } from '../config/db.js';
import { broadcastQueueUpdate } from '../sockets/socketHandler.js';

const router = express.Router();

/**
 * Get queue stats for dashboard cards.
 */
router.get('/stats', async (req, res) => {
  try {
    const stats = await getQueueStats();
    res.json(stats);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

/**
 * Get recent system activities.
 */
router.get('/activities', (req, res) => {
  try {
    const activities = getActivityFeed();
    res.json(activities);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

/**
 * Call the next patient in line.
 */
router.post('/call-next', async (req, res) => {
  try {
    const updated = await callNextPatient();
    await broadcastQueueUpdate();
    res.json({ success: true, patient: updated });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

/**
 * Call a specific patient.
 */
router.post('/call/:id', async (req, res) => {
  try {
    const updated = await callPatient(req.params.id);
    await broadcastQueueUpdate();
    res.json({ success: true, patient: updated });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

/**
 * Start consultation for a patient (starts stopwatch).
 */
router.post('/start/:id', async (req, res) => {
  try {
    const updated = await startConsultation(req.params.id);
    await broadcastQueueUpdate();
    res.json({ success: true, patient: updated });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

/**
 * Complete consultation for a patient (ends stopwatch, logs stats).
 */
router.post('/complete/:id', async (req, res) => {
  try {
    const result = await completeConsultation(req.params.id);
    await broadcastQueueUpdate();
    res.json({ success: true, ...result });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

/**
 * Skip a patient.
 */
router.post('/skip/:id', async (req, res) => {
  try {
    const updated = await skipPatient(req.params.id);
    await broadcastQueueUpdate();
    res.json({ success: true, patient: updated });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

/**
 * Recall a skipped patient.
 */
router.post('/recall/:id', async (req, res) => {
  try {
    const updated = await recallPatient(req.params.id);
    await broadcastQueueUpdate();
    res.json({ success: true, patient: updated });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

/**
 * Reset endpoint - clears all database records and logs.
 * Highly useful for demonstrating a clean queue flow during hackathon review.
 */
router.post('/reset', async (req, res) => {
  try {
    await Patient.deleteMany({});
    await Consultation.deleteMany({});
    
    // Reset learned averages to default seed values
    await CategoryStats.deleteMany({});
    clearActivityFeed();
    logActivity("Queue cleared and re-initialized.");
    
    await broadcastQueueUpdate();
    res.json({ success: true, message: 'Queue data reset successfully.' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
