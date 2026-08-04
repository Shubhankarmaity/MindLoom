import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { config } from '../config';
import { AuthenticationError, AuthorizationError } from '../shared';
import { UserRole } from '@mindloom/shared-types';

// Extend Express Request to include user payload
declare global {
  namespace Express {
    interface Request {
      user?: {
        userId: string;
        email: string;
        role: UserRole;
      };
    }
  }
}

/**
 * Verifies the JWT access token from the Authorization header.
 */
export function authenticate(req: Request, _res: Response, next: NextFunction) {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    throw new AuthenticationError('Access token is required', 'AUTHENTICATION_REQUIRED');
  }

  const token = authHeader.split(' ')[1];
  if (!token) {
    throw new AuthenticationError('Access token is required', 'AUTHENTICATION_REQUIRED');
  }

  try {
    const decoded = jwt.verify(token, config.jwtAccessSecret) as {
      userId: string;
      email: string;
      role: UserRole;
    };
    req.user = decoded;
    next();
  } catch {
    throw new AuthenticationError('Invalid or expired access token', 'INVALID_TOKEN');
  }
}

/**
 * Checks if the authenticated user has one of the allowed roles.
 */
export function authorize(...allowedRoles: UserRole[]) {
  return (req: Request, _res: Response, next: NextFunction) => {
    if (!req.user) {
      throw new AuthenticationError();
    }
    if (!allowedRoles.includes(req.user.role)) {
      throw new AuthorizationError('You do not have permission to access this resource');
    }
    next();
  };
}
