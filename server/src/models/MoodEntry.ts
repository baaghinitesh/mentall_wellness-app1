import mongoose, { Schema } from 'mongoose';
import { IMoodEntry } from '../types';

const MoodEntrySchema = new Schema<IMoodEntry>({
  userId: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'User ID is required']
  },
  mood: {
    type: String,
    enum: ['happy', 'sad', 'anxious', 'calm', 'excited', 'angry', 'peaceful', 'stressed'],
    required: [true, 'Mood is required']
  },
  intensity: {
    type: Number,
    required: [true, 'Intensity is required'],
    min: [1, 'Intensity must be at least 1'],
    max: [10, 'Intensity cannot exceed 10']
  },
  tags: [{
    type: String,
    trim: true,
    maxlength: [50, 'Tag cannot exceed 50 characters']
  }],
  notes: {
    type: String,
    trim: true,
    maxlength: [1000, 'Notes cannot exceed 1000 characters']
  },
  timestamp: {
    type: Date,
    default: Date.now
  },
  quizResponses: {
    question1: {
      type: String,
      trim: true
    },
    question2: {
      type: String,
      trim: true
    },
    question3: {
      type: String,
      trim: true
    },
    moodScore: {
      type: Number,
      min: 0,
      max: 100
    }
  }
}, {
  timestamps: true,
  versionKey: false
});

// Indexes
MoodEntrySchema.index({ userId: 1, timestamp: -1 });
MoodEntrySchema.index({ mood: 1 });
MoodEntrySchema.index({ timestamp: -1 });

// Static methods
MoodEntrySchema.statics.getRecentMoodsByUser = function(userId: string, limit: number = 10) {
  return this.find({ userId })
    .sort({ timestamp: -1 })
    .limit(limit)
    .populate('userId', 'username');
};

MoodEntrySchema.statics.getMoodStats = function(userId: string, days: number = 30) {
  const startDate = new Date();
  startDate.setDate(startDate.getDate() - days);
  
  return this.aggregate([
    {
      $match: {
        userId: new mongoose.Types.ObjectId(userId),
        timestamp: { $gte: startDate }
      }
    },
    {
      $group: {
        _id: '$mood',
        count: { $sum: 1 },
        avgIntensity: { $avg: '$intensity' }
      }
    },
    {
      $sort: { count: -1 }
    }
  ]);
};

export const MoodEntry = mongoose.model<IMoodEntry>('MoodEntry', MoodEntrySchema);