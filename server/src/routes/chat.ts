import express, { Response } from 'express';
import { ChatSession } from '../models';
import { 
  authenticateToken,
  chatValidation,
  handleValidationErrors,
  asyncWrapper,
  AuthenticatedRequest
} from '../middleware';
import { ChatMessageRequest, ApiResponse, IChatSession } from '../types';
import { geminiService } from '../services/geminiService';
import { logger } from '../utils/logger';
import { v4 as uuidv4 } from 'uuid';

const router: express.Router = express.Router();

// Start a new chat session or get existing active session
router.post(
  '/sessions',
  authenticateToken,
  asyncWrapper(async (req: AuthenticatedRequest, res: Response) => {
    const userId = req.user!.id;
    const { mood } = req.body;

    // Check for existing active session
    let session = await (ChatSession as any).getActiveSession(userId);

    if (!session) {
      // Create new session
      session = new ChatSession({
        userId,
        sessionId: uuidv4(),
        messages: [],
        mood,
        isActive: true
      });

      await session.save();
      logger.info(`New chat session created for user ${userId}: ${session.sessionId}`);
    }

    const response: ApiResponse<IChatSession> = {
      success: true,
      message: session.messages.length === 0 ? 'New chat session created' : 'Active session retrieved',
      data: session
    };

    res.status(session.messages.length === 0 ? 201 : 200).json(response);
  })
);

// Send a message to the AI
router.post(
  '/messages',
  authenticateToken,
  chatValidation,
  handleValidationErrors,
  asyncWrapper(async (req: AuthenticatedRequest, res: Response): Promise<void> => {
    const { content, sessionId, mood }: ChatMessageRequest = req.body;
    const userId = req.user!.id;

    let session: any;

    if (sessionId) {
      // Find specific session
      session = await ChatSession.findOne({ sessionId, userId, isActive: true });
      if (!session) {
        res.status(404).json({
          success: false,
          message: 'Chat session not found',
          error: 'SESSION_NOT_FOUND'
        });
        return;
      }
    } else {
      // Get or create active session
      session = await (ChatSession as any).getActiveSession(userId);
      if (!session) {
        session = new ChatSession({
          userId,
          sessionId: uuidv4(),
          messages: [],
          mood,
          isActive: true
        });
        await session.save();
      }
    }

    // Add user message
    await session.addMessage({
      content,
      sender: 'user',
      mood
    });

    // Get conversation history for context
    const conversationHistory = session.messages.slice(-10).map((msg: any) => ({
      sender: msg.sender,
      content: msg.content
    }));

    // Generate AI response
    const aiResponse = await geminiService.generateChatResponse(
      content,
      mood || session.mood,
      conversationHistory
    );

    // Add AI message
    await session.addMessage({
      content: aiResponse,
      sender: 'ai',
      mood: mood || session.mood
    });

    // Get updated session
    const updatedSession = await ChatSession.findById(session._id);

    logger.info(`Chat message processed for user ${userId} in session ${session.sessionId}`);

    const response: ApiResponse<IChatSession> = {
      success: true,
      message: 'Message sent and response generated',
      data: updatedSession as IChatSession
    };

    res.json(response);
  })
);

// Get chat session history
router.get(
  '/sessions/:sessionId',
  authenticateToken,
  asyncWrapper(async (req: AuthenticatedRequest, res: Response): Promise<void> => {
    const { sessionId } = req.params;
    const userId = req.user!.id;

    const session = await ChatSession.findOne({ sessionId, userId });

    if (!session) {
      res.status(404).json({
        success: false,
        message: 'Chat session not found',
        error: 'SESSION_NOT_FOUND'
      });
      return;
    }

    const response: ApiResponse<IChatSession> = {
      success: true,
      message: 'Chat session retrieved successfully',
      data: session
    };

    res.json(response);
  })
);

// Get all user's chat sessions
router.get(
  '/sessions',
  authenticateToken,
  asyncWrapper(async (req: AuthenticatedRequest, res: Response): Promise<void> => {
    const userId = req.user!.id;
    const limit = parseInt(req.query.limit as string) || 10;

    const sessions = await (ChatSession as any).getUserSessions(userId, limit);

    // Transform sessions for list view (reduce message payload)
    const sessionList = sessions.map((session: any) => ({
      sessionId: session.sessionId,
      startedAt: session.startedAt,
      lastMessageAt: session.lastMessageAt,
      isActive: session.isActive,
      mood: session.mood,
      messageCount: session.messages.length,
      lastMessage: session.messages.length > 0 
        ? session.messages[session.messages.length - 1]
        : null
    }));

    const response: ApiResponse = {
      success: true,
      message: 'Chat sessions retrieved successfully',
      data: {
        sessions: sessionList,
        count: sessions.length
      }
    };

    res.json(response);
  })
);

// Get active chat session
router.get(
  '/sessions/active/current',
  authenticateToken,
  asyncWrapper(async (req: AuthenticatedRequest, res: Response): Promise<void> => {
    const userId = req.user!.id;

    const session = await (ChatSession as any).getActiveSession(userId);

    if (!session) {
      res.status(404).json({
        success: false,
        message: 'No active chat session found',
        error: 'NO_ACTIVE_SESSION'
      });
      return;
    }

    const response: ApiResponse<IChatSession> = {
      success: true,
      message: 'Active chat session retrieved successfully',
      data: session
    };

    res.json(response);
  })
);

// End chat session
router.patch(
  '/sessions/:sessionId/end',
  authenticateToken,
  asyncWrapper(async (req: AuthenticatedRequest, res: Response): Promise<void> => {
    const { sessionId } = req.params;
    const userId = req.user!.id;

    const session = await ChatSession.findOneAndUpdate(
      { sessionId, userId },
      { isActive: false },
      { new: true }
    );

    if (!session) {
      res.status(404).json({
        success: false,
        message: 'Chat session not found',
        error: 'SESSION_NOT_FOUND'
      });
      return;
    }

    logger.info(`Chat session ended for user ${userId}: ${sessionId}`);

    const response: ApiResponse = {
      success: true,
      message: 'Chat session ended successfully',
      data: {
        sessionId: session.sessionId,
        endedAt: new Date(),
        messageCount: session.messages.length
      }
    };

    res.json(response);
  })
);

// Delete chat session
router.delete(
  '/sessions/:sessionId',
  authenticateToken,
  asyncWrapper(async (req: AuthenticatedRequest, res: Response): Promise<void> => {
    const { sessionId } = req.params;
    const userId = req.user!.id;

    const session = await ChatSession.findOneAndDelete({ sessionId, userId });

    if (!session) {
      res.status(404).json({
        success: false,
        message: 'Chat session not found',
        error: 'SESSION_NOT_FOUND'
      });
      return;
    }

    logger.info(`Chat session deleted for user ${userId}: ${sessionId}`);

    const response: ApiResponse = {
      success: true,
      message: 'Chat session deleted successfully'
    };

    res.json(response);
  })
);

// Get chat statistics
router.get(
  '/stats',
  authenticateToken,
  asyncWrapper(async (req: AuthenticatedRequest, res: Response): Promise<void> => {
    const userId = req.user!.id;

    const stats = await ChatSession.aggregate([
      { $match: { userId: userId } },
      {
        $group: {
          _id: null,
          totalSessions: { $sum: 1 },
          activeSessions: {
            $sum: { $cond: [{ $eq: ['$isActive', true] }, 1, 0] }
          },
          totalMessages: { $sum: { $size: '$messages' } },
          avgMessagesPerSession: { $avg: { $size: '$messages' } }
        }
      }
    ]);

    const response: ApiResponse = {
      success: true,
      message: 'Chat statistics retrieved successfully',
      data: stats.length > 0 ? stats[0] : {
        totalSessions: 0,
        activeSessions: 0,
        totalMessages: 0,
        avgMessagesPerSession: 0
      }
    };

    res.json(response);
  })
);

export default router;