import express, { Request, Response } from 'express';
import { MoodEntry, User } from '../models';
import { 
  authenticateToken, 
  optionalAuth,
  moodValidation, 
  handleValidationErrors,
  asyncWrapper,
  AuthenticatedRequest
} from '../middleware';
import { CreateMoodRequest, ApiResponse, PaginatedResponse, IMoodEntry } from '../types';
import { logger } from '../utils/logger';

const router: express.Router = express.Router();

// Create a new mood entry
router.post(
  '/',
  authenticateToken,
  moodValidation,
  handleValidationErrors,
  asyncWrapper(async (req: AuthenticatedRequest, res: Response) => {
    const { mood, intensity, tags, notes, quizResponses }: CreateMoodRequest = req.body;
    const userId = req.user!.id;

    const moodEntry = new MoodEntry({
      userId,
      mood,
      intensity,
      tags: tags || [],
      notes,
      quizResponses
    });

    await moodEntry.save();

    // Update user's current mood
    await User.findByIdAndUpdate(userId, { currentMood: moodEntry._id });

    logger.info(`Mood entry created for user ${userId}: ${mood} (intensity: ${intensity})`);

    const response: ApiResponse<IMoodEntry> = {
      success: true,
      message: 'Mood entry created successfully',
      data: moodEntry
    };

    res.status(201).json(response);
  })
);

// Get user's mood history
router.get(
  '/history',
  authenticateToken,
  asyncWrapper(async (req: AuthenticatedRequest, res: Response) => {
    const userId = req.user!.id;
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 20;
    const skip = (page - 1) * limit;

    const [moods, total] = await Promise.all([
      MoodEntry.find({ userId })
        .sort({ timestamp: -1 })
        .skip(skip)
        .limit(limit),
      MoodEntry.countDocuments({ userId })
    ]);

    const response: PaginatedResponse<IMoodEntry> = {
      success: true,
      message: 'Mood history retrieved successfully',
      data: moods,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit)
      }
    };

    res.json(response);
  })
);

// Get current mood
router.get(
  '/current',
  authenticateToken,
  asyncWrapper(async (req: AuthenticatedRequest, res: Response) => {
    const userId = req.user!.id;

    const currentMood = await MoodEntry.findOne({ userId })
      .sort({ timestamp: -1 });

    const response: ApiResponse<IMoodEntry | null> = {
      success: true,
      message: currentMood ? 'Current mood retrieved' : 'No mood entries found',
      data: currentMood
    };

    res.json(response);
  })
);

// Get mood statistics
router.get(
  '/stats',
  authenticateToken,
  asyncWrapper(async (req: AuthenticatedRequest, res: Response) => {
    const userId = req.user!.id;
    const days = parseInt(req.query.days as string) || 30;

    const stats = await (MoodEntry as any).getMoodStats(userId, days);
    
    // Get recent trends
    const recentMoods = await MoodEntry.find({ userId })
      .sort({ timestamp: -1 })
      .limit(7)
      .select('mood intensity timestamp');

    const response: ApiResponse = {
      success: true,
      message: 'Mood statistics retrieved successfully',
      data: {
        stats,
        recent: recentMoods,
        period: `${days} days`
      }
    };

    res.json(response);
  })
);

// Get mood entry by ID
router.get(
  '/:id',
  authenticateToken,
  asyncWrapper(async (req: AuthenticatedRequest, res: Response) => {
    const { id } = req.params;
    const userId = req.user!.id;

    const moodEntry = await MoodEntry.findOne({ _id: id, userId });

    if (!moodEntry) {
      res.status(404).json({
        success: false,
        message: 'Mood entry not found',
        error: 'NOT_FOUND'
      });
      return;
    }

    const response: ApiResponse<IMoodEntry> = {
      success: true,
      message: 'Mood entry retrieved successfully',
      data: moodEntry
    };

    res.json(response);
  })
);

// Update mood entry
router.put(
  '/:id',
  authenticateToken,
  moodValidation,
  handleValidationErrors,
  asyncWrapper(async (req: AuthenticatedRequest, res: Response) => {
    const { id } = req.params;
    const userId = req.user!.id;
    const updates = req.body;

    const moodEntry = await MoodEntry.findOneAndUpdate(
      { _id: id, userId },
      updates,
      { new: true, runValidators: true }
    );

    if (!moodEntry) {
      res.status(404).json({
        success: false,
        message: 'Mood entry not found',
        error: 'NOT_FOUND'
      });
      return;
    }

    logger.info(`Mood entry updated for user ${userId}: ${id}`);

    const response: ApiResponse<IMoodEntry> = {
      success: true,
      message: 'Mood entry updated successfully',
      data: moodEntry
    };

    res.json(response);
  })
);

// Delete mood entry
router.delete(
  '/:id',
  authenticateToken,
  asyncWrapper(async (req: AuthenticatedRequest, res: Response) => {
    const { id } = req.params;
    const userId = req.user!.id;

    const moodEntry = await MoodEntry.findOneAndDelete({ _id: id, userId });

    if (!moodEntry) {
      res.status(404).json({
        success: false,
        message: 'Mood entry not found',
        error: 'NOT_FOUND'
      });
    }

    logger.info(`Mood entry deleted for user ${userId}: ${id}`);

    const response: ApiResponse = {
      success: true,
      message: 'Mood entry deleted successfully'
    };

    res.json(response);
  })
);

// Get public mood insights (no auth required)
router.get(
  '/insights/public',
  optionalAuth,
  asyncWrapper(async (req: Request, res: Response) => {
    // Get general mood trends (anonymized)
    const insights = await MoodEntry.aggregate([
      {
        $group: {
          _id: '$mood',
          count: { $sum: 1 },
          avgIntensity: { $avg: '$intensity' }
        }
      },
      {
        $sort: { count: -1 }
      },
      {
        $limit: 8
      }
    ]);

    const response: ApiResponse = {
      success: true,
      message: 'Public mood insights retrieved successfully',
      data: {
        insights,
        disclaimer: 'Data is anonymized and aggregated for privacy protection'
      }
    };

    res.json(response);
  })
);

export default router;