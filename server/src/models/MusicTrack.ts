import mongoose, { Schema } from 'mongoose';
import { IMusicTrack } from '../types';

const MusicTrackSchema = new Schema<IMusicTrack>({
  name: {
    type: String,
    required: [true, 'Track name is required'],
    trim: true,
    maxlength: [100, 'Track name cannot exceed 100 characters']
  },
  artist: {
    type: String,
    required: [true, 'Artist name is required'],
    trim: true,
    maxlength: [100, 'Artist name cannot exceed 100 characters']
  },
  url: {
    type: String,
    required: [true, 'Track URL is required'],
    match: [/^https?:\/\/.+/, 'Invalid URL format']
  },
  mood: [{
    type: String,
    enum: ['happy', 'sad', 'anxious', 'calm', 'excited', 'angry', 'peaceful', 'stressed'],
    required: true
  }],
  genre: {
    type: String,
    required: [true, 'Genre is required'],
    trim: true,
    maxlength: [50, 'Genre cannot exceed 50 characters']
  },
  duration: {
    type: Number,
    required: [true, 'Duration is required'],
    min: [1, 'Duration must be at least 1 second'],
    max: [3600, 'Duration cannot exceed 1 hour']
  },
  isActive: {
    type: Boolean,
    default: true
  }
}, {
  timestamps: true,
  versionKey: false
});

// Indexes
MusicTrackSchema.index({ mood: 1 });
MusicTrackSchema.index({ genre: 1 });
MusicTrackSchema.index({ isActive: 1 });

// Static methods
MusicTrackSchema.statics.getTracksByMood = function(mood: string, limit: number = 10) {
  return this.find({ 
    mood: { $in: [mood] }, 
    isActive: true 
  })
    .limit(limit)
    .sort({ createdAt: -1 });
};

MusicTrackSchema.statics.getRandomTracksByMood = function(mood: string, limit: number = 5) {
  return this.aggregate([
    {
      $match: {
        mood: { $in: [mood] },
        isActive: true
      }
    },
    { $sample: { size: limit } }
  ]);
};

MusicTrackSchema.statics.getAllGenres = function() {
  return this.distinct('genre', { isActive: true });
};

export const MusicTrack = mongoose.model<IMusicTrack>('MusicTrack', MusicTrackSchema);