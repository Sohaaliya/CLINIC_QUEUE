import express from 'express';
import { addPatient, getQueue } from '../services/queueService.js';
import { Patient } from '../config/db.js';
import { broadcastQueueUpdate } from '../sockets/socketHandler.js';

const router = express.Router();

/**
 * Get active queue.
 */
router.get('/', async (req, res) => {
  try {
    const queue = await getQueue();
    res.json(queue);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

/**
 * Add a new patient to the queue.
 */
router.post('/', async (req, res) => {
  try {
    const { name, phone, category, priority } = req.body;
    if (!name || !category) {
      return res.status(400).json({ error: 'Name and Category are required.' });
    }

    const patient = await addPatient({ name, phone, category, priority });
    
    // Broadcast update to sockets
    await broadcastQueueUpdate();

    res.status(201).json(patient);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

/**
 * Track a specific patient by short trackingId.
 * Used by patients scanning their QR codes.
 */
router.get('/track/:trackingId', async (req, res) => {
  try {
    const { trackingId } = req.params;
    const patient = await Patient.findOne({ trackingId: trackingId.toUpperCase() });
    if (!patient) {
      return res.status(404).json({ error: 'Patient tracking ID not found.' });
    }
    
    // Return patient details alongside the overall sorted queue to compute their relative index
    const queue = await getQueue();
    const mySpotIndex = queue.findIndex(p => p.trackingId === patient.trackingId);
    
    // Filter waiting patients ahead of this patient
    const waitingAhead = queue.filter((p, idx) => idx < mySpotIndex && (p.status === 'Waiting' || p.status === 'Called' || p.status === 'In Consultation'));

    res.json({
      patient: queue[mySpotIndex] || patient,
      spotIndex: mySpotIndex,
      patientsAhead: waitingAhead.length,
      queue
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
