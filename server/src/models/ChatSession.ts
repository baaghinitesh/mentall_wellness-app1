import mongoose, { Schema } from 'mongoose';
import { IChatSession, IChatMessage } from '../types';

const ChatMessageSchema = new Schema<IChatMessage>({
  id: {
    type: String,
    required: true
  },
  content: {
    type: String,
    required: [true, 'Message content is required'],
    maxlength: [2000, 'Message cannot exceed 2000 characters']
  },
  sender: {
    type: String,
    enum: ['user', 'ai'],
    required: [true, 'Sender is required']
  },
  timestamp: {
    type: Date,
    default: Date.now
  },
  mood: {
    type: String,
    enum: ['happy', 'sad', 'anxious', 'calm', 'excited', 'angry', 'peaceful', 'stressed'],
    default: null
  }
}, { _id: false });

const ChatSessionSchema = new Schema<IChatSession>({
  userId: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'User ID is required']
  },
  sessionId: {
    type: String,
    required: [true, 'Session ID is required'],
    unique: true,
    index: true
  },
  messages: [ChatMessageSchema],
  mood: {
    type: String,
    enum: ['happy', 'sad', 'anxious', 'calm', 'excited', 'angry', 'peaceful', 'stressed'],
    default: null
  },
  startedAt: {
    type: Date,
    default: Date.now
  },
  lastMessageAt: {
    type: Date,
    default: Date.now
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
ChatSessionSchema.index({ userId: 1, lastMessageAt: -1 });
ChatSessionSchema.index({ sessionId: 1 });
ChatSessionSchema.index({ isActive: 1 });

// Instance methods
ChatSessionSchema.methods.addMessage = function(message: Omit<IChatMessage, 'id' | 'timestamp'>) {
  const newMessage: IChatMessage = {
    ...message,
    id: new mongoose.Types.ObjectId().toString(),
    timestamp: new Date()
  };
  
  this.messages.push(newMessage);
  this.lastMessageAt = new Date();
  return this.save();
};

// Static methods
ChatSessionSchema.statics.getActiveSession = function(userId: string) {
  return this.findOne({ userId, isActive: true })
    .sort({ lastMessageAt: -1 });
};

ChatSessionSchema.statics.getUserSessions = function(userId: string, limit: number = 10) {
  return this.find({ userId })
    .sort({ lastMessageAt: -1 })
    .limit(limit)
    .select('sessionId startedAt lastMessageAt isActive mood messages');
};

// Pre-save middleware to update lastMessageAt
ChatSessionSchema.pre('save', function(next) {
  if (this.isModified('messages') && this.messages.length > 0) {
    this.lastMessageAt = new Date();
  }
  next();
});

export const ChatSession = mongoose.model<IChatSession>('ChatSession', ChatSessionSchema);