import { DEFAULT_CATEGORY_AVERAGES } from '../config/constants.js';
import { CategoryStats, Consultation } from '../config/db.js';

/**
 * Get stats for all categories or default values if empty.
 */
export async function getCategoryDurations() {
  const statsList = await CategoryStats.find({});
  const result = {};

  for (const cat of Object.keys(DEFAULT_CATEGORY_AVERAGES)) {
    const stat = statsList.find(s => s.category === cat);
    if (stat && stat.durations && stat.durations.length > 0) {
      const N = stat.durations.length;
      const avg = stat.averageDuration;
      const sumSqDiff = stat.durations.reduce((acc, d) => acc + Math.pow(d - avg, 2), 0);
      const variance = sumSqDiff / N;
      const stdDev = Math.sqrt(variance);

      result[cat] = {
        average: avg,
        stdDev: stdDev || (avg * 0.15), // fallback to 15% of avg
        sampleSize: N
      };
    } else {
      // Default fallback
      const avg = DEFAULT_CATEGORY_AVERAGES[cat];
      result[cat] = {
        average: avg,
        stdDev: avg * 0.2, // Default stddev is 20% of average
        sampleSize: 0
      };
    }
  }
  return result;
}

/**
 * Record a completed consultation, learn from it, and update average stats.
 */
export async function recordAndLearnConsultation(token, category, startTime, endTime) {
  const start = new Date(startTime);
  const end = new Date(endTime);
  const durationMs = end - start;
  const durationMins = Math.max(0.5, Number((durationMs / 60000).toFixed(2))); // minimum 30 seconds

  // Save consultation record
  await Consultation.create({
    token,
    category,
    startTime: start,
    endTime: end,
    duration: durationMins
  });

  // Fetch or create stats for this category
  let stat = await CategoryStats.findOne({ category });
  if (!stat) {
    stat = await CategoryStats.create({
      category,
      averageDuration: DEFAULT_CATEGORY_AVERAGES[category] || 8,
      durations: []
    });
  }

  // Add new duration and update average
  const updatedDurations = [...(stat.durations || []), durationMins];
  const newAverage = Number((updatedDurations.reduce((a, b) => a + b, 0) / updatedDurations.length).toFixed(2));

  stat.durations = updatedDurations;
  stat.averageDuration = newAverage;
  await stat.save();

  return {
    category,
    newAverage,
    durationMins,
    totalCases: updatedDurations.length
  };
}

/**
 * Calculate dynamic ETAs and Confidence scores for all waiting patients.
 * 
 * Logic:
 * - Active patient (In Consultation): remaining time is learnedAverage - elapsed.
 * - Called patient: full learnedAverage.
 * - Waiting patients: Sum of wait times of all patients ahead in queue.
 * - Confidence and Margin of Error:
 *   - Sum the variance of all patients ahead: Var_total = Sum(Var_i)
 *   - StdDev_total = Sqrt(Var_total)
 *   - Margin of Error = Math.max(1, Math.round(1.28 * StdDev_total)) (80% confidence interval width)
 *   - Confidence % = Based on average sample sizes and variance (lower if few samples or high variance)
 */
export async function calculateQueueETAs(sortedPatients) {
  const catStats = await getCategoryDurations();
  const now = new Date();

  let cumulativeTime = 0;
  let cumulativeVariance = 0;
  let totalSampleSize = 0;
  let countedPatientsAhead = 0;

  // 1. Calculate remaining time for patient currently in consultation (if any)
  const activePatient = sortedPatients.find(p => p.status === 'In Consultation');
  if (activePatient) {
    const stats = catStats[activePatient.category] || { average: 8, stdDev: 1.6, sampleSize: 0 };
    const elapsedMins = (now - new Date(activePatient.startTime)) / 60000;
    const remainingTime = Math.max(0.5, stats.average - elapsedMins);
    
    // Variance scales down as consultation progresses
    const progressRatio = Math.min(0.9, elapsedMins / stats.average);
    const adjustedVariance = Math.pow(stats.stdDev, 2) * (1 - progressRatio);

    cumulativeTime += remainingTime;
    cumulativeVariance += adjustedVariance;
    totalSampleSize += stats.sampleSize;
    countedPatientsAhead++;
  }

  // 2. Loop through all patients to assign ETAs
  return sortedPatients.map(patient => {
    // If patient is completed or skipped, ETA is not applicable
    if (patient.status === 'Completed' || patient.status === 'Skipped') {
      return {
        ...patient,
        eta: 0,
        etaMargin: 0,
        etaConfidence: 100
      };
    }

    // Active patient is being seen right now
    if (patient.status === 'In Consultation') {
      const stats = catStats[patient.category] || { average: 8, stdDev: 1.6, sampleSize: 0 };
      const elapsedMins = (now - new Date(patient.startTime)) / 60000;
      const remainingTime = Math.max(0.5, stats.average - elapsedMins);
      const remainingRounded = Math.round(remainingTime);
      const stdDev = stats.stdDev * (1 - Math.min(0.9, elapsedMins / stats.average));

      return {
        ...patient,
        eta: remainingRounded || 1,
        etaMargin: Math.max(1, Math.round(1.15 * stdDev)),
        etaConfidence: 95
      };
    }

    // If patient is "Called", they are next
    if (patient.status === 'Called') {
      const stats = catStats[patient.category] || { average: 8, stdDev: 1.6, sampleSize: 0 };
      
      // If there is an active patient, they wait for active patient + called duration
      // otherwise, they just wait for called duration (which is active now, so essentially immediate)
      let wait = stats.average;
      let variance = Math.pow(stats.stdDev, 2);

      if (activePatient) {
        const activeStats = catStats[activePatient.category] || { average: 8, stdDev: 1.6, sampleSize: 0 };
        const elapsedMins = (now - new Date(activePatient.startTime)) / 60000;
        const activeRemaining = Math.max(0.5, activeStats.average - elapsedMins);
        wait = activeRemaining + stats.average;
        
        const progressRatio = Math.min(0.9, elapsedMins / activeStats.average);
        const activeVar = Math.pow(activeStats.stdDev, 2) * (1 - progressRatio);
        variance = activeVar + Math.pow(stats.stdDev, 2);
      }

      const totalStdDev = Math.sqrt(variance);

      return {
        ...patient,
        eta: Math.round(wait) || 1,
        etaMargin: Math.max(1, Math.round(1.15 * totalStdDev)),
        etaConfidence: 90
      };
    }

    // For Waiting patients
    // Let's find patients ahead of them (either Called or In Consultation or Waiting with lower token/priority)
    // We already have a sorted patients list. The waiting patient is at some index.
    // Patients ahead of them are all patients in the list that appear before them.
    // Let's compute their wait time based on the rolling cumulative metrics.
    
    const stats = catStats[patient.category] || { average: 8, stdDev: 1.6, sampleSize: 0 };
    
    // Add this patient's stats to cumulative totals for subsequent patients
    const patientWait = stats.average;
    const patientVar = Math.pow(stats.stdDev, 2);

    // Calculate current stats before adding this patient
    const currentETA = Math.round(cumulativeTime) || 1;
    const currentStdDev = Math.sqrt(cumulativeVariance || 0.5);
    const currentMargin = Math.max(1, Math.round(1.28 * currentStdDev));
    
    // Confidence calculation
    const avgSampleSize = countedPatientsAhead > 0 ? (totalSampleSize / countedPatientsAhead) : 0;
    // Base confidence starts at 85%. Increases with sample size, decreases with high variance relative to ETA.
    const sampleMultiplier = Math.min(10, avgSampleSize * 1.5);
    const varianceRatio = currentStdDev / (currentETA || 1);
    const variancePenalty = Math.min(25, varianceRatio * 40);
    
    let confidence = Math.round(80 + sampleMultiplier - variancePenalty);
    confidence = Math.max(65, Math.min(96, confidence));

    // Update accumulators for the next patient in the iteration
    cumulativeTime += patientWait;
    cumulativeVariance += patientVar;
    totalSampleSize += stats.sampleSize;
    countedPatientsAhead++;

    return {
      ...patient,
      eta: currentETA,
      etaMargin: currentMargin,
      etaConfidence: confidence
    };
  });
}
