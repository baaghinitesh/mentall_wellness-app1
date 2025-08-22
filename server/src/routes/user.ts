import express, { Response } from 'express';
import bcrypt from 'bcryptjs';
import { User } from '../models';
import { 
  authenticateToken,
  generateToken,
  handleValidationErrors,
  asyncWrapper,
  AuthenticatedRequest
} from '../middleware';
import { body } from 'express-validator';
import { ApiResponse, IUser } from '../types';
import { logger } from '../utils/logger';

const router: express.Router = express.Router();

// User registration validation
const registerValidation = [
  body('username')
    .isLength({ min: 3, max: 30 })
    .withMessage('Username must be between 3 and 30 characters')
    .matches(/^[a-zA-Z0-9_]+$/)
    .withMessage('Username can only contain letters, numbers, and underscores'),
  body('email')
    .isEmail()
    .normalizeEmail()
    .withMessage('Please provide a valid email address'),
  body('password')
    .isLength({ min: 6 })
    .withMessage('Password must be at least 6 characters long')
    .matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/)
    .withMessage('Password must contain at least one lowercase letter, one uppercase letter, and one number')
];

// User login validation
const loginValidation = [
  body('email')
    .isEmail()
    .normalizeEmail()
    .withMessage('Please provide a valid email address'),
  body('password')
    .notEmpty()
    .withMessage('Password is required')
];

// Profile update validation
const updateProfileValidation = [
  body('username')
    .optional()
    .isLength({ min: 3, max: 30 })
    .withMessage('Username must be between 3 and 30 characters')
    .matches(/^[a-zA-Z0-9_]+$/)
    .withMessage('Username can only contain letters, numbers, and underscores'),
  body('email')
    .optional()
    .isEmail()
    .normalizeEmail()
    .withMessage('Please provide a valid email address'),
  body('preferences.theme')
    .optional()
    .isIn(['light', 'dark'])
    .withMessage('Theme must be light or dark'),
  body('preferences.reducedMotion')
    .optional()
    .isBoolean()
    .withMessage('Reduced motion must be a boolean'),
  body('preferences.textSize')
    .optional()
    .isIn(['small', 'medium', 'large'])
    .withMessage('Text size must be small, medium, or large'),
  body('preferences.highContrast')
    .optional()
    .isBoolean()
    .withMessage('High contrast must be a boolean')
];

// Register new user
router.post(
  '/register',
  registerValidation,
  handleValidationErrors,
  asyncWrapper(async (req: express.Request, res: Response): Promise<void> => {
    const { username, email, password } = req.body;

    // Check if user already exists
    const existingUser = await User.findOne({
      $or: [{ email }, { username }]
    });

    if (existingUser) {
      const field = existingUser.email === email ? 'email' : 'username';
      res.status(409).json({
        success: false,
        message: `User with this ${field} already exists`,
        error: 'USER_EXISTS'
      });
      return;
    }

    // Hash password
    const saltRounds = parseInt(process.env.BCRYPT_ROUNDS || '12');
    const passwordHash = await bcrypt.hash(password, saltRounds);

    // Create user
    const user = new User({
      username,
      email,
      passwordHash,
      preferences: {
        theme: 'light',
        reducedMotion: false,
        textSize: 'medium',
        highContrast: false
      }
    });

    await user.save();

    // Generate token
    const token = generateToken((user._id as any).toString());

    logger.info(`New user registered: ${username} (${email})`);

    const response: ApiResponse = {
      success: true,
      message: 'User registered successfully',
      data: {
        user: {
          id: user._id,
          username: user.username,
          email: user.email,
          preferences: user.preferences,
          createdAt: user.createdAt
        },
        token
      }
    };

    res.status(201).json(response);
  })
);

// Login user
router.post(
  '/login',
  loginValidation,
  handleValidationErrors,
  asyncWrapper(async (req: express.Request, res: Response): Promise<void> => {
    const { email, password } = req.body;

    // Find user with password
    const user = await User.findOne({ email }).select('+passwordHash');

    if (!user || !user.passwordHash) {
      res.status(401).json({
        success: false,
        message: 'Invalid email or password',
        error: 'INVALID_CREDENTIALS'
      });
      return;
    }

    // Check password
    const isPasswordValid = await bcrypt.compare(password, user.passwordHash);

    if (!isPasswordValid) {
      res.status(401).json({
        success: false,
        message: 'Invalid email or password',
        error: 'INVALID_CREDENTIALS'
      });
      return;
    }

    // Generate token
    const token = generateToken((user._id as any).toString());

    logger.info(`User logged in: ${user.username} (${email})`);

    const response: ApiResponse = {
      success: true,
      message: 'Login successful',
      data: {
        user: {
          id: user._id,
          username: user.username,
          email: user.email,
          preferences: user.preferences,
          currentMood: user.currentMood,
          createdAt: user.createdAt
        },
        token
      }
    };

    res.json(response);
  })
);

// Get user profile
router.get(
  '/profile',
  authenticateToken,
  asyncWrapper(async (req: AuthenticatedRequest, res: Response): Promise<void> => {
    const userId = req.user!.id;

    const user = await User.findById(userId).populate('currentMood');

    if (!user) {
      res.status(404).json({
        success: false,
        message: 'User not found',
        error: 'USER_NOT_FOUND'
      });
      return;
    }

    const response: ApiResponse<IUser> = {
      success: true,
      message: 'User profile retrieved successfully',
      data: user
    };

    res.json(response);
  })
);

// Update user profile
router.put(
  '/profile',
  authenticateToken,
  updateProfileValidation,
  handleValidationErrors,
  asyncWrapper(async (req: AuthenticatedRequest, res: Response): Promise<void> => {
    const userId = req.user!.id;
    const updates = req.body;

    // Check if username/email already exists (if being updated)
    if (updates.username || updates.email) {
      const query: any = { _id: { $ne: userId } };
      if (updates.username) query.username = updates.username;
      if (updates.email) query.email = updates.email;

      const existingUser = await User.findOne(query);
      if (existingUser) {
        const field = existingUser.username === updates.username ? 'username' : 'email';
        res.status(409).json({
          success: false,
          message: `${field} already taken by another user`,
          error: 'FIELD_TAKEN'
        });
        return;
      }
    }

    const user = await User.findByIdAndUpdate(
      userId,
      updates,
      { new: true, runValidators: true }
    ).populate('currentMood');

    if (!user) {
      res.status(404).json({
        success: false,
        message: 'User not found',
        error: 'USER_NOT_FOUND'
      });
      return;
    }

    logger.info(`User profile updated: ${user.username}`);

    const response: ApiResponse<IUser> = {
      success: true,
      message: 'Profile updated successfully',
      data: user
    };

    res.json(response);
  })
);

// Update user preferences
router.patch(
  '/preferences',
  authenticateToken,
  [
    body('theme').optional().isIn(['light', 'dark']),
    body('reducedMotion').optional().isBoolean(),
    body('textSize').optional().isIn(['small', 'medium', 'large']),
    body('highContrast').optional().isBoolean()
  ],
  handleValidationErrors,
  asyncWrapper(async (req: AuthenticatedRequest, res: Response): Promise<void> => {
    const userId = req.user!.id;
    const preferences = req.body;

    const user = await User.findByIdAndUpdate(
      userId,
      { $set: { preferences } },
      { new: true, runValidators: true }
    );

    if (!user) {
      res.status(404).json({
        success: false,
        message: 'User not found',
        error: 'USER_NOT_FOUND'
      });
      return;
    }

    logger.info(`User preferences updated: ${user.username}`);

    const response: ApiResponse = {
      success: true,
      message: 'Preferences updated successfully',
      data: {
        preferences: user.preferences
      }
    };

    res.json(response);
  })
);

// Change password
router.patch(
  '/password',
  authenticateToken,
  [
    body('currentPassword').notEmpty().withMessage('Current password is required'),
    body('newPassword')
      .isLength({ min: 6 })
      .withMessage('New password must be at least 6 characters long')
      .matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/)
      .withMessage('New password must contain at least one lowercase letter, one uppercase letter, and one number')
  ],
  handleValidationErrors,
  asyncWrapper(async (req: AuthenticatedRequest, res: Response): Promise<void> => {
    const userId = req.user!.id;
    const { currentPassword, newPassword } = req.body;

    const user = await User.findById(userId).select('+passwordHash');

    if (!user || !user.passwordHash) {
      res.status(404).json({
        success: false,
        message: 'User not found',
        error: 'USER_NOT_FOUND'
      });
      return;
    }

    // Verify current password
    const isCurrentPasswordValid = await bcrypt.compare(currentPassword, user.passwordHash);

    if (!isCurrentPasswordValid) {
      res.status(401).json({
        success: false,
        message: 'Current password is incorrect',
        error: 'INVALID_PASSWORD'
      });
      return;
    }

    // Hash new password
    const saltRounds = parseInt(process.env.BCRYPT_ROUNDS || '12');
    const newPasswordHash = await bcrypt.hash(newPassword, saltRounds);

    // Update password
    await User.findByIdAndUpdate(userId, { passwordHash: newPasswordHash });

    logger.info(`Password changed for user: ${user.username}`);

    const response: ApiResponse = {
      success: true,
      message: 'Password changed successfully'
    };

    res.json(response);
  })
);

// Delete user account
router.delete(
  '/account',
  authenticateToken,
  [
    body('password').notEmpty().withMessage('Password is required to delete account')
  ],
  handleValidationErrors,
  asyncWrapper(async (req: AuthenticatedRequest, res: Response): Promise<void> => {
    const userId = req.user!.id;
    const { password } = req.body;

    const user = await User.findById(userId).select('+passwordHash');

    if (!user || !user.passwordHash) {
      res.status(404).json({
        success: false,
        message: 'User not found',
        error: 'USER_NOT_FOUND'
      });
      return;
    }

    // Verify password
    const isPasswordValid = await bcrypt.compare(password, user.passwordHash);

    if (!isPasswordValid) {
      res.status(401).json({
        success: false,
        message: 'Password is incorrect',
        error: 'INVALID_PASSWORD'
      });
      return;
    }

    // Delete user account
    await User.findByIdAndDelete(userId);

    logger.warn(`User account deleted: ${user.username}`);

    const response: ApiResponse = {
      success: true,
      message: 'Account deleted successfully'
    };

    res.json(response);
  })
);

export default router;