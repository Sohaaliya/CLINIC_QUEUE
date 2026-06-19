import mongoose from 'mongoose';

const categoryStatsSchema = new mongoose.Schema({
  category: {
    type: String,
    required: true,
    unique: true
  },
  averageDuration: {
    type: Number,
    required: true
  },
  durations: {
    type: [Number],
    default: []
  }
});

if (!mongoose.models.CategoryStats) {
  mongoose.model('CategoryStats', categoryStatsSchema);
}
export default mongoose.models.CategoryStats || mongoose.model('CategoryStats', categoryStatsSchema);
