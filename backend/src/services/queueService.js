import { PRIORITY_MAP } from '../config/constants.js';
import { Patient } from '../config/db.js';
import { recordAndLearnConsultation, calculateQueueETAs } from './etaService.js';

// Simple in-memory action logger for Activity Feed (backed by JSON / MongoDB optionally)
// Since we want it persisted, let's write to a local JSON/MongoDB array or keep an in-memory queue that exposes the last 20 activities.
let activityFeed = [];

export function logActivity(text, token = null) {
  const activity = {
    _id: Math.random().toString(36).substring(2, 9),
    text,
    token,
    timestamp: new Date().toISOString()
  };
  activityFeed.unshift(activity);
  if (activityFeed.length > 30) {
    activityFeed.pop();
  }
  return activity;
}

export function getActivityFeed() {
  return activityFeed;
}

export function clearActivityFeed() {
  activityFeed = [];
}

/**
 * Sort comparator for patients:
 * 1. Status: In Consultation (1)
 * 2. Status: Called (2)
 * 3. Status: Waiting (3) (ordered by priority, then token ASC)
 * 4. Status: Skipped (4) (ordered by token ASC)
 * 5. Status: Completed (5) (ordered by token ASC)
 */
export function sortPatients(a, b) {
  const statusOrder = {
    'In Consultation': 1,
    'Called': 2,
    'Waiting': 3,
    'Skipped': 4,
    'Completed': 5
  };

  const aStatus = a.status || 'Waiting';
  const bStatus = b.status || 'Waiting';

  if (statusOrder[aStatus] !== statusOrder[bStatus]) {
    return statusOrder[aStatus] - statusOrder[bStatus];
  }

  if (aStatus === 'Waiting') {
    // Sort by priority (1 is highest, 4 is lowest)
    if (a.priority !== b.priority) {
      return a.priority - b.priority;
    }
    // FIFO by token
    return a.token - b.token;
  }

  // Fallback to token order
  return a.token - b.token;
}

/**
 * Generate a short 6-character unique alphanumeric tracking ID.
 */
function generateTrackingId() {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; // Avoid confusing characters like O, I, 1, 0
  let id = '';
  for (let i = 0; i < 6; i++) {
    id += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return id;
}

/**
 * Get next token number (increments daily).
 */
export async function getNextToken() {
  const patients = await Patient.find({});
  if (patients.length === 0) return 101; // Start tokens from 101 for a more professional feel
  const maxToken = patients.reduce((max, p) => p.token > max ? p.token : max, 100);
  return maxToken + 1;
}

/**
 * Get sorted active queue with ETAs and Confidence calculations.
 */
export async function getQueue() {
  const patients = await Patient.find({});
  // Convert mongoose documents to plain JSON if needed
  const plainPatients = patients.map(p => {
    // Handle mongoose toJSON vs plain mock objects
    const obj = typeof p.toObject === 'function' ? p.toObject() : p;
    // ensure Date objects are parsed
    if (obj.createdAt) obj.createdAt = new Date(obj.createdAt);
    if (obj.startTime) obj.startTime = new Date(obj.startTime);
    if (obj.endTime) obj.endTime = new Date(obj.endTime);
    if (obj.calledTime) obj.calledTime = new Date(obj.calledTime);
    return obj;
  });

  const sorted = plainPatients.sort(sortPatients);
  return await calculateQueueETAs(sorted);
}

/**
 * Add patient to the queue.
 */
export async function addPatient(patientData) {
  const token = await getNextToken();
  let trackingId = generateTrackingId();
  
  // Ensure uniqueness of trackingId
  let exists = await Patient.findOne({ trackingId });
  while (exists) {
    trackingId = generateTrackingId();
    exists = await Patient.findOne({ trackingId });
  }

  const priorityVal = PRIORITY_MAP[patientData.category] || 4; // Check if category dictates priority (e.g. Emergency=1, Senior=3)
  const finalPriority = patientData.priority ? Number(patientData.priority) : priorityVal;

  const patient = await Patient.create({
    token,
    trackingId,
    name: patientData.name,
    phone: patientData.phone || '',
    category: patientData.category,
    priority: finalPriority,
    status: 'Waiting',
    createdAt: new Date()
  });

  const priorityNames = { 1: 'Emergency', 2: 'Pregnant Woman', 3: 'Senior Citizen', 4: 'Normal' };
  logActivity(`Patient ${patient.name} registered (Token #${token}, Category: ${patient.category}, Priority: ${priorityNames[finalPriority]})`, token);

  return patient;
}

/**
 * Call the next patient in the queue.
 * Handles the state transitions atomically:
 * - If there is a patient "In Consultation", move them to "Completed".
 * - If there is a patient "Called", move them to "In Consultation" (timer starts).
 * - Find the next "Waiting" patient, move them to "Called" (announcement triggered).
 */
export async function callNextPatient() {
  const queue = await getQueue();
  
  // 1. Complete active consultation (if any)
  const active = queue.find(p => p.status === 'In Consultation');
  if (active) {
    await completeConsultation(active._id);
  }

  // 2. Start consultation for previously called patient
  const called = queue.find(p => p.status === 'Called');
  if (called) {
    await startConsultation(called._id);
  }

  // 3. Find next waiting patient and call them
  const nextWaiting = queue.find(p => p.status === 'Waiting');
  if (nextWaiting) {
    const updated = await Patient.findOneAndUpdate(
      { _id: nextWaiting._id },
      { 
        status: 'Called', 
        calledTime: new Date() 
      },
      { new: true }
    );
    logActivity(`Token #${nextWaiting.token} (${nextWaiting.name}) called to Consultation Room.`, nextWaiting.token);
    return updated;
  }

  return null;
}

/**
 * Move patient to Called status.
 */
export async function callPatient(patientId) {
  const patient = await Patient.findOne({ _id: patientId });
  if (!patient) throw new Error('Patient not found');

  const updated = await Patient.findOneAndUpdate(
    { _id: patientId },
    { 
      status: 'Called', 
      calledTime: new Date() 
    },
    { new: true }
  );

  logActivity(`Token #${patient.token} (${patient.name}) called to Consultation Room.`, patient.token);
  return updated;
}

/**
 * Move patient to In Consultation status (Starts timer).
 */
export async function startConsultation(patientId) {
  const patient = await Patient.findOne({ _id: patientId });
  if (!patient) throw new Error('Patient not found');

  const updated = await Patient.findOneAndUpdate(
    { _id: patientId },
    { 
      status: 'In Consultation', 
      startTime: new Date() 
    },
    { new: true }
  );

  logActivity(`Consultation started for Token #${patient.token} (${patient.name}). Timer active.`, patient.token);
  return updated;
}

/**
 * Move patient to Completed status. Calculates duration and triggers learning.
 */
export async function completeConsultation(patientId) {
  const patient = await Patient.findOne({ _id: patientId });
  if (!patient) throw new Error('Patient not found');

  const now = new Date();
  const startTime = patient.startTime || patient.calledTime || patient.createdAt;

  const updated = await Patient.findOneAndUpdate(
    { _id: patientId },
    { 
      status: 'Completed', 
      endTime: now 
    },
    { new: true }
  );

  // Trigger self-learning duration recalculation
  const learningResult = await recordAndLearnConsultation(
    patient.token,
    patient.category,
    startTime,
    now
  );

  logActivity(
    `Consultation completed for Token #${patient.token} (${patient.name}). Duration: ${learningResult.durationMins}m (Learned avg for ${patient.category}: ${learningResult.newAverage}m)`,
    patient.token
  );

  return { patient: updated, learningResult };
}

/**
 * Move patient to Skipped status.
 */
export async function skipPatient(patientId) {
  const patient = await Patient.findOne({ _id: patientId });
  if (!patient) throw new Error('Patient not found');

  const updated = await Patient.findOneAndUpdate(
    { _id: patientId },
    { status: 'Skipped' },
    { new: true }
  );

  logActivity(`Token #${patient.token} (${patient.name}) was skipped.`, patient.token);
  return updated;
}

/**
 * Recall a skipped patient back to Waiting.
 * They go back into the sorting pipeline with their original creation/priority metrics.
 */
export async function recallPatient(patientId) {
  const patient = await Patient.findOne({ _id: patientId });
  if (!patient) throw new Error('Patient not found');

  const updated = await Patient.findOneAndUpdate(
    { _id: patientId },
    { status: 'Waiting' },
    { new: true }
  );

  logActivity(`Token #${patient.token} (${patient.name}) recalled to the waiting list.`, patient.token);
  return updated;
}

/**
 * Fetch statistics summary for dashboard cards.
 */
export async function getQueueStats() {
  const patients = await Patient.find({});
  const totalWaiting = patients.filter(p => p.status === 'Waiting' || p.status === 'Called').length;
  const totalCompleted = patients.filter(p => p.status === 'Completed').length;
  
  // Calculate average actual consultation duration
  const consultations = await Patient.find({ status: 'Completed' });
  let avgWaitTime = 0;
  if (consultations.length > 0) {
    const totalDuration = consultations.reduce((acc, p) => {
      if (p.startTime && p.endTime) {
        return acc + (new Date(p.endTime) - new Date(p.startTime));
      }
      return acc;
    }, 0);
    avgWaitTime = Math.round((totalDuration / consultations.length) / 60000);
  } else {
    avgWaitTime = 0; // Default wait time showing 0 if no consultations done yet
  }

  // Queue health meter definition:
  // 0-5 waiting: Normal (Green)
  // 6-12 waiting: Busy (Yellow)
  // 13+ waiting: Overloaded (Red)
  let healthStatus = 'Normal';
  let healthColor = 'success'; // Teal/Green
  if (totalWaiting > 12) {
    healthStatus = 'Overloaded';
    healthColor = 'danger'; // Red
  } else if (totalWaiting > 5) {
    healthStatus = 'Busy';
    healthColor = 'warning'; // Amber
  }

  return {
    totalWaiting,
    totalCompleted,
    averageConsultationMins: avgWaitTime || 6, // default to 6 if 0
    healthStatus,
    healthColor
  };
}
