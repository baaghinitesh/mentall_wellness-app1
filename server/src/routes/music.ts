import express, { Response } from 'express';
import { MusicTrack } from '../models';
import { 
  authenticateToken, 
  optionalAuth,
  asyncWrapper,
  AuthenticatedRequest
} from '../middleware';
import { ApiResponse } from '../types';
import { logger } from '../utils/logger';

const router: express.Router = express.Router();

// Get music tracks by mood
router.get(
  '/mood/:mood',
  optionalAuth,
  asyncWrapper(async (req: express.Request, res: Response): Promise<void> => {
    const { mood } = req.params;
    const limit = parseInt(req.query.limit as string) || 10;
    const random = req.query.random === 'true';

    if (!mood || !['happy', 'sad', 'anxious', 'calm', 'excited', 'angry', 'peaceful', 'stressed'].includes(mood)) {
      res.status(400).json({
        success: false,
        message: 'Invalid mood parameter',
        error: 'INVALID_MOOD'
      });
      return;
    }

    let tracks;
    if (random) {
      tracks = await (MusicTrack as any).getRandomTracksByMood(mood, limit);
    } else {
      tracks = await (MusicTrack as any).getTracksByMood(mood, limit);
    }

    logger.info(`Retrieved ${tracks.length} tracks for mood: ${mood}`);

    const response: ApiResponse = {
      success: true,
      message: `Music tracks for ${mood} mood retrieved successfully`,
      data: {
        mood,
        tracks,
        count: tracks.length
      }
    };

    res.json(response);
  })
);

// Get all available genres
router.get(
  '/genres',
  optionalAuth,
  asyncWrapper(async (req: express.Request, res: Response): Promise<void> => {
    const genres = await (MusicTrack as any).getAllGenres();

    const response: ApiResponse = {
      success: true,
      message: 'Music genres retrieved successfully',
      data: { genres }
    };

    res.json(response);
  })
);

// Get tracks by genre
router.get(
  '/genre/:genre',
  optionalAuth,
  asyncWrapper(async (req: express.Request, res: Response): Promise<void> => {
    const { genre } = req.params;
    const limit = parseInt(req.query.limit as string) || 10;
    const page = parseInt(req.query.page as string) || 1;
    const skip = (page - 1) * limit;

    const [tracks, total] = await Promise.all([
      MusicTrack.find({ genre, isActive: true })
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit),
      MusicTrack.countDocuments({ genre, isActive: true })
    ]);

    const response: ApiResponse = {
      success: true,
      message: `Tracks for genre '${genre}' retrieved successfully`,
      data: {
        genre,
        tracks,
        pagination: {
          page,
          limit,
          total,
          pages: Math.ceil(total / limit)
        }
      }
    };

    res.json(response);
  })
);

// Get featured/popular tracks
router.get(
  '/featured',
  optionalAuth,
  asyncWrapper(async (req: express.Request, res: Response): Promise<void> => {
    const limit = parseInt(req.query.limit as string) || 15;

    // Get a mix of tracks from different moods
    const moods = ['happy', 'calm', 'peaceful', 'excited'];
    const tracksPerMood = Math.ceil(limit / moods.length);

    const trackPromises = moods.map(mood => 
      (MusicTrack as any).getRandomTracksByMood(mood, tracksPerMood)
    );

    const tracksByMood = await Promise.all(trackPromises);
    const allTracks = tracksByMood.flat().slice(0, limit);

    // Shuffle the tracks
    for (let i = allTracks.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [allTracks[i], allTracks[j]] = [allTracks[j], allTracks[i]];
    }

    const response: ApiResponse = {
      success: true,
      message: 'Featured tracks retrieved successfully',
      data: {
        tracks: allTracks,
        count: allTracks.length
      }
    };

    res.json(response);
  })
);

// Get track recommendations based on multiple moods
router.post(
  '/recommendations',
  optionalAuth,
  asyncWrapper(async (req: express.Request, res: Response): Promise<void> => {
    const { moods, limit = 10 } = req.body;

    if (!Array.isArray(moods) || moods.length === 0) {
      res.status(400).json({
        success: false,
        message: 'Moods array is required and cannot be empty',
        error: 'INVALID_MOODS'
      });
      return;
    }

    // Validate mood values
    const validMoods = ['happy', 'sad', 'anxious', 'calm', 'excited', 'angry', 'peaceful', 'stressed'];
    const invalidMoods = moods.filter(mood => !validMoods.includes(mood));
    
    if (invalidMoods.length > 0) {
      res.status(400).json({
        success: false,
        message: `Invalid mood values: ${invalidMoods.join(', ')}`,
        error: 'INVALID_MOOD_VALUES'
      });
      return;
    }

    // Get tracks that match any of the provided moods
    const tracks = await MusicTrack.aggregate([
      {
        $match: {
          mood: { $in: moods },
          isActive: true
        }
      },
      { $sample: { size: limit } }
    ]);

    logger.info(`Generated ${tracks.length} recommendations for moods: ${moods.join(', ')}`);

    const response: ApiResponse = {
      success: true,
      message: 'Music recommendations generated successfully',
      data: {
        moods,
        tracks,
        count: tracks.length
      }
    };

    res.json(response);
  })
);

// Search tracks
router.get(
  '/search',
  optionalAuth,
  asyncWrapper(async (req: express.Request, res: Response): Promise<void> => {
    const { q: query, genre, mood } = req.query;
    const limit = parseInt(req.query.limit as string) || 10;
    const page = parseInt(req.query.page as string) || 1;
    const skip = (page - 1) * limit;

    if (!query) {
      res.status(400).json({
        success: false,
        message: 'Search query is required',
        error: 'MISSING_QUERY'
      });
      return;
    }

    // Build search criteria
    const searchCriteria: any = {
      isActive: true,
      $or: [
        { name: { $regex: query, $options: 'i' } },
        { artist: { $regex: query, $options: 'i' } }
      ]
    };

    if (genre) {
      searchCriteria.genre = { $regex: genre, $options: 'i' };
    }

    if (mood) {
      searchCriteria.mood = { $in: [mood] };
    }

    const [tracks, total] = await Promise.all([
      MusicTrack.find(searchCriteria)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit),
      MusicTrack.countDocuments(searchCriteria)
    ]);

    const response: ApiResponse = {
      success: true,
      message: `Search results for "${query}"`,
      data: {
        query,
        filters: { genre, mood },
        tracks,
        pagination: {
          page,
          limit,
          total,
          pages: Math.ceil(total / limit)
        }
      }
    };

    res.json(response);
  })
);

// Get track by ID
router.get(
  '/:id',
  optionalAuth,
  asyncWrapper(async (req: express.Request, res: Response): Promise<void> => {
    const { id } = req.params;

    const track = await MusicTrack.findOne({ _id: id, isActive: true });

    if (!track) {
      res.status(404).json({
        success: false,
        message: 'Track not found',
        error: 'NOT_FOUND'
      });
      return;
    }

    const response: ApiResponse = {
      success: true,
      message: 'Track retrieved successfully',
      data: track
    };

    res.json(response);
  })
);

// Admin routes (would require admin authentication in production)
// Create a new track (for seeding data)
router.post(
  '/admin/create',
  authenticateToken, // In production, this should check for admin role
  asyncWrapper(async (req: AuthenticatedRequest, res: Response): Promise<void> => {
    const { name, artist, url, mood, genre, duration } = req.body;

    const track = new MusicTrack({
      name,
      artist,
      url,
      mood: Array.isArray(mood) ? mood : [mood],
      genre,
      duration,
      isActive: true
    });

    await track.save();

    logger.info(`New track created: ${name} by ${artist}`);

    const response: ApiResponse = {
      success: true,
      message: 'Track created successfully',
      data: track
    };

    res.status(201).json(response);
  })
);

export default router;