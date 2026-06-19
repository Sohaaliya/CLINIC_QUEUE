import mongoose from 'mongoose';

const consultationSchema = new mongoose.Schema({
  token: {
    type: Number,
    required: true
  },
  category: {
    type: String,
    required: true
  },
  startTime: {
    type: Date,
    required: true
  },
  endTime: {
    type: Date,
    required: true
  },
  duration: {
    type: Number, // In minutes (decimal)
    required: true
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

if (!mongoose.models.Consultation) {
  mongoose.model('Consultation', consultationSchema);
}
export default mongoose.models.Consultation || mongoose.model('Consultation', consultationSchema);
