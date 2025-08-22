import express, { Response } from 'express';
import { Story } from '../models';
import { 
  authenticateToken, 
  optionalAuth,
  handleValidationErrors,
  asyncWrapper,
  AuthenticatedRequest
} from '../middleware';
import { body } from 'express-validator';
import { GenerateStoryRequest, ApiResponse, PaginatedResponse, IStory } from '../types';
import { geminiService } from '../services/geminiService';
import { logger } from '../utils/logger';
import { v4 as uuidv4 } from 'uuid';

const router: express.Router = express.Router();

// Validation for story generation
const generateStoryValidation = [
  body('mood')
    .isIn(['happy', 'sad', 'anxious', 'calm', 'excited', 'angry', 'peaceful', 'stressed'])
    .withMessage('Invalid mood value'),
  body('theme')
    .optional()
    .isLength({ max: 100 })
    .withMessage('Theme must not exceed 100 characters'),
  body('length')
    .optional()
    .isIn(['short', 'medium', 'long'])
    .withMessage('Length must be short, medium, or long')
];

// Generate a new story
router.post(
  '/generate',
  authenticateToken,
  generateStoryValidation,
  handleValidationErrors,
  asyncWrapper(async (req: AuthenticatedRequest, res: Response) => {
    const { mood, theme, length }: GenerateStoryRequest = req.body;
    const userId = req.user!.id;

    logger.info(`Generating story for user ${userId}: mood=${mood}, theme=${theme || 'none'}`);

    // Generate story using AI service
    const storyData = await geminiService.generateStory(mood, theme, length || 'medium');

    // Process panels and add IDs
    const panels = storyData.panels.map((panel, index) => ({
      ...panel,
      id: uuidv4(),
      position: index,
      // Add placeholder images for development
      imageUrl: `https://placehold.co/400x300/${panel.backgroundColor.slice(1)}/${panel.textColor.slice(1)}?text=Panel+${index + 1}`
    }));

    // Create story document
    const story = new Story({
      userId,
      mood,
      title: storyData.title,
      content: storyData.content,
      panels,
      generated: true
    });

    await story.save();

    logger.info(`Story generated successfully for user ${userId}: ${story._id}`);

    const response: ApiResponse<IStory> = {
      success: true,
      message: 'Story generated successfully',
      data: story
    };

    res.status(201).json(response);
  })
);

// Get user's stories
router.get(
  '/my-stories',
  authenticateToken,
  asyncWrapper(async (req: AuthenticatedRequest, res: Response) => {
    const userId = req.user!.id;
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 10;
    const skip = (page - 1) * limit;
    const mood = req.query.mood as string;

    // Build query
    const query: any = { userId };
    if (mood) {
      query.mood = mood;
    }

    const [stories, total] = await Promise.all([
      Story.find(query)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit),
      Story.countDocuments(query)
    ]);

    const response: PaginatedResponse<IStory> = {
      success: true,
      message: 'Stories retrieved successfully',
      data: stories,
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

// Get story by ID
router.get(
  '/:id',
  authenticateToken,
  asyncWrapper(async (req: AuthenticatedRequest, res: Response) => {
    const { id } = req.params;
    const userId = req.user!.id;

    const story = await Story.findOne({ _id: id, userId });

    if (!story) {
      res.status(404).json({
        success: false,
        message: 'Story not found',
        error: 'NOT_FOUND'
      });
      return;
    }

    const response: ApiResponse<IStory> = {
      success: true,
      message: 'Story retrieved successfully',
      data: story
    };

    res.json(response);
  })
);

// Get featured/public stories (no auth required)
router.get(
  '/featured/public',
  optionalAuth,
  asyncWrapper(async (req: Request, res: Response) => {
    const mood = (req as any).query.mood as string;
    const limit = parseInt((req as any).query.limit as string) || 5;

    // Get featured stories (you might want to add a featured flag to the model)
    let query: any = { generated: true };
    if (mood) {
      query.mood = mood;
    }

    const stories = await Story.find(query)
      .sort({ createdAt: -1 })
      .limit(limit)
      .select('title mood panels createdAt') // Don't include user info for privacy
      .lean();

    // Remove any user-specific information
    const sanitizedStories = stories.map(story => ({
      ...story,
      userId: undefined
    }));

    const response: ApiResponse<typeof sanitizedStories> = {
      success: true,
      message: 'Featured stories retrieved successfully',
      data: sanitizedStories
    };

    res.json(response);
  })
);

// Update story
router.put(
  '/:id',
  authenticateToken,
  [
    body('title')
      .optional()
      .isLength({ min: 1, max: 100 })
      .withMessage('Title must be between 1 and 100 characters'),
    body('content')
      .optional()
      .isLength({ min: 1, max: 5000 })
      .withMessage('Content must be between 1 and 5000 characters')
  ],
  handleValidationErrors,
  asyncWrapper(async (req: AuthenticatedRequest, res: Response) => {
    const { id } = req.params;
    const userId = req.user!.id;
    const updates = req.body;

    // Don't allow updating generated stories' core content
    if (updates.panels || updates.mood) {
      res.status(400).json({
        success: false,
        message: 'Cannot modify panels or mood of generated stories',
        error: 'INVALID_UPDATE'
      });
      return;
    }

    const story = await Story.findOneAndUpdate(
      { _id: id, userId },
      updates,
      { new: true, runValidators: true }
    );

    if (!story) {
      res.status(404).json({
        success: false,
        message: 'Story not found',
        error: 'NOT_FOUND'
      });
      return;
    }

    logger.info(`Story updated for user ${userId}: ${id}`);

    const response: ApiResponse<IStory> = {
      success: true,
      message: 'Story updated successfully',
      data: story
    };

    res.json(response);
  })
);

// Delete story
router.delete(
  '/:id',
  authenticateToken,
  asyncWrapper(async (req: AuthenticatedRequest, res: Response) => {
    const { id } = req.params;
    const userId = req.user!.id;

    const story = await Story.findOneAndDelete({ _id: id, userId });

    if (!story) {
      res.status(404).json({
        success: false,
        message: 'Story not found',
        error: 'NOT_FOUND'
      });
      return;
    }

    logger.info(`Story deleted for user ${userId}: ${id}`);

    const response: ApiResponse = {
      success: true,
      message: 'Story deleted successfully'
    };

    res.json(response);
  })
);

// Get story suggestions based on mood
router.get(
  '/suggestions/:mood',
  optionalAuth,
  asyncWrapper(async (req: Request, res: Response) => {
    const { mood } = (req as any).params;
    const limit = parseInt((req as any).query.limit as string) || 3;

    if (!['happy', 'sad', 'anxious', 'calm', 'excited', 'angry', 'peaceful', 'stressed'].includes(mood)) {
      res.status(400).json({
        success: false,
        message: 'Invalid mood parameter',
        error: 'INVALID_MOOD'
      });
      return;
    }

    const suggestions = await (Story as any).getStoriesByMood(mood, limit);

    const response: ApiResponse = {
      success: true,
      message: 'Story suggestions retrieved successfully',
      data: {
        mood,
        suggestions: suggestions.map((story: any) => ({
          id: story._id,
          title: story.title,
          panelCount: story.panels.length,
          createdAt: story.createdAt
        }))
      }
    };

    res.json(response);
  })
);

export default router;