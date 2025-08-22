import mongoose, { Schema } from 'mongoose';
import { IStory, IStoryPanel } from '../types';

const StoryPanelSchema = new Schema<IStoryPanel>({
  id: {
    type: String,
    required: true
  },
  text: {
    type: String,
    required: [true, 'Panel text is required'],
    maxlength: [500, 'Panel text cannot exceed 500 characters']
  },
  imagePrompt: {
    type: String,
    required: [true, 'Image prompt is required'],
    maxlength: [200, 'Image prompt cannot exceed 200 characters']
  },
  imageUrl: {
    type: String,
    default: null
  },
  backgroundColor: {
    type: String,
    required: true,
    match: [/^#([A-Fa-f0-9]{6}|[A-Fa-f0-9]{3})$/, 'Invalid hex color format']
  },
  textColor: {
    type: String,
    required: true,
    match: [/^#([A-Fa-f0-9]{6}|[A-Fa-f0-9]{3})$/, 'Invalid hex color format']
  },
  position: {
    type: Number,
    required: true,
    min: [0, 'Position must be a non-negative number']
  }
}, { _id: false });

const StorySchema = new Schema<IStory>({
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
  title: {
    type: String,
    required: [true, 'Story title is required'],
    trim: true,
    maxlength: [100, 'Title cannot exceed 100 characters']
  },
  content: {
    type: String,
    required: [true, 'Story content is required'],
    maxlength: [5000, 'Content cannot exceed 5000 characters']
  },
  panels: [StoryPanelSchema],
  generated: {
    type: Boolean,
    default: true
  }
}, {
  timestamps: true,
  versionKey: false
});

// Indexes
StorySchema.index({ userId: 1, createdAt: -1 });
StorySchema.index({ mood: 1 });
StorySchema.index({ generated: 1 });

// Static methods
StorySchema.statics.getStoriesByMood = function(mood: string, limit: number = 10) {
  return this.find({ mood, generated: true })
    .sort({ createdAt: -1 })
    .limit(limit)
    .populate('userId', 'username');
};

StorySchema.statics.getUserStories = function(userId: string, limit: number = 10) {
  return this.find({ userId })
    .sort({ createdAt: -1 })
    .limit(limit);
};

export const Story = mongoose.model<IStory>('Story', StorySchema);