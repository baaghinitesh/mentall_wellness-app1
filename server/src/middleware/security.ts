import { Request, Response, NextFunction } from 'express';
import rateLimit from 'express-rate-limit';
import { body, validationResult } from 'express-validator';
import { logger } from '../utils/logger';

// Rate limiting middleware
export const createRateLimiter = (windowMs: number = 15 * 60 * 1000, max: number = 100) => {
  return rateLimit({
    windowMs,
    max,
    message: {
      success: false,
      message: 'Too many requests from this IP, please try again later.',
      error: 'RATE_LIMIT_EXCEEDED'
    },
    standardHeaders: true,
    legacyHeaders: false,
    handler: (req: Request, res: Response) => {
      logger.warn(`Rate limit exceeded for IP: ${req.ip}`);
      res.status(429).json({
        success: false,
        message: 'Too many requests from this IP, please try again later.',
        error: 'RATE_LIMIT_EXCEEDED'
      });
    }
  });
};

// Input sanitization middleware
export const sanitizeInput = (req: Request, res: Response, next: NextFunction): void => {
  const sanitizeString = (str: string): string => {
    return str
      .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '') // Remove script tags
      .replace(/javascript:/gi, '') // Remove javascript: protocol
      .replace(/on\w+\s*=/gi, '') // Remove event handlers
      .trim();
  };

  const sanitizeObject = (obj: any): any => {
    if (typeof obj === 'string') {
      return sanitizeString(obj);
    }
    if (Array.isArray(obj)) {
      return obj.map(sanitizeObject);
    }
    if (obj && typeof obj === 'object') {
      const sanitized: any = {};
      for (const [key, value] of Object.entries(obj)) {
        sanitized[key] = sanitizeObject(value);
      }
      return sanitized;
    }
    return obj;
  };

  if (req.body) {
    req.body = sanitizeObject(req.body);
  }
  if (req.query) {
    req.query = sanitizeObject(req.query);
  }
  if (req.params) {
    req.params = sanitizeObject(req.params);
  }

  next();
};

// Content safety filter
export const contentSafetyFilter = (req: Request, res: Response, next: NextFunction): void => {
  const dangerousPatterns = [
    /\b(suicide|kill\s+myself|end\s+it\s+all|want\s+to\s+die)\b/i,
    /\b(self\s*harm|cut\s+myself|hurt\s+myself)\b/i,
    /\b(abuse|violence|attack)\b/i
  ];

  const checkContent = (text: string): boolean => {
    return dangerousPatterns.some(pattern => pattern.test(text));
  };

  const scanObject = (obj: any): boolean => {
    if (typeof obj === 'string') {
      return checkContent(obj);
    }
    if (Array.isArray(obj)) {
      return obj.some(scanObject);
    }
    if (obj && typeof obj === 'object') {
      return Object.values(obj).some(scanObject);
    }
    return false;
  };

  if (req.body && scanObject(req.body)) {
    logger.warn(`Potentially harmful content detected from IP: ${req.ip}`);
    res.status(400).json({
      success: false,
      message: 'Content contains potentially harmful language. Please reach out to a mental health professional if you need immediate support.',
      resources: {
        crisis: '988 - Suicide & Crisis Lifeline',
        text: 'Text HOME to 741741 - Crisis Text Line',
        emergency: '911 - Emergency Services'
      }
    });
    return;
  }

  next();
};

// Validation error handler
export const handleValidationErrors = (req: Request, res: Response, next: NextFunction): void => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    logger.warn(`Validation errors: ${JSON.stringify(errors.array())}`);
    res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors: errors.array()
    });
    return;
  }
  next();
};

// Common validation rules
export const moodValidation = [
  body('mood')
    .isIn(['happy', 'sad', 'anxious', 'calm', 'excited', 'angry', 'peaceful', 'stressed'])
    .withMessage('Invalid mood value'),
  body('intensity')
    .isInt({ min: 1, max: 10 })
    .withMessage('Intensity must be between 1 and 10'),
  body('tags')
    .optional()
    .isArray()
    .withMessage('Tags must be an array'),
  body('tags.*')
    .optional()
    .isLength({ max: 50 })
    .withMessage('Each tag must not exceed 50 characters'),
  body('notes')
    .optional()
    .isLength({ max: 1000 })
    .withMessage('Notes must not exceed 1000 characters')
];

export const chatValidation = [
  body('content')
    .isLength({ min: 1, max: 2000 })
    .withMessage('Message content must be between 1 and 2000 characters'),
  body('sessionId')
    .optional()
    .isUUID()
    .withMessage('Invalid session ID format'),
  body('mood')
    .optional()
    .isIn(['happy', 'sad', 'anxious', 'calm', 'excited', 'angry', 'peaceful', 'stressed'])
    .withMessage('Invalid mood value')
];