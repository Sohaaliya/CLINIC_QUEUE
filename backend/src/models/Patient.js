import mongoose from 'mongoose';

const patientSchema = new mongoose.Schema({
  token: {
    type: Number,
    required: true
  },
  trackingId: {
    type: String,
    required: true,
    unique: true
  },
  name: {
    type: String,
    required: true
  },
  phone: {
    type: String,
    default: ''
  },
  category: {
    type: String,
    required: true,
    enum: ['Fever', 'Follow-up', 'General Consultation', 'Emergency', 'Senior Citizen', 'Pregnant Woman']
  },
  priority: {
    type: Number,
    required: true,
    enum: [1, 2, 3, 4] // 1: Emergency, 2: Pregnant Woman, 3: Senior Citizen, 4: Normal
  },
  status: {
    type: String,
    required: true,
    enum: ['Waiting', 'Called', 'In Consultation', 'Completed', 'Skipped'],
    default: 'Waiting'
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  startTime: {
    type: Date
  },
  endTime: {
    type: Date
  },
  calledTime: {
    type: Date
  }
});

// Register model with mongoose
if (!mongoose.models.Patient) {
  mongoose.model('Patient', patientSchema);
}
export default mongoose.models.Patient || mongoose.model('Patient', patientSchema);
