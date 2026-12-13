import { Request, Response } from 'express';
import { AuthService } from '../services/authService';
import { UnauthorizedError } from '../utils/errors';
import { sendSuccess } from '../utils/response';
import { createLogger } from '../utils/logger';

const logger = createLogger('AuthController');

export class AuthController {
  /**
   * POST /api/auth/login
   */
  static async login(req: Request, res: Response) {
    try {
      const { email, password } = req.body;

      const authResponse = await AuthService.login({ email, password });

      logger.info('Login successful', { userId: authResponse.user.id });
      return sendSuccess(res, authResponse, 'Login successful');
    } catch (error: any) {
      if (error instanceof UnauthorizedError) {
        return res.status(401).json({
          success: false,
          message: error.message || 'Invalid email or password',
        });
      }

      if (
        error?.statusCode === 400 ||
        error?.name === 'ValidationError' ||
        error?.message?.toLowerCase().includes('valid email')
      ) {
        return res.status(400).json({
          success: false,
          message: error.message || 'Please provide a valid email address',
        });
      }

      logger.error('Login failed', { error });
      return res.status(500).json({
        success: false,
        message: 'Internal server error',
      });
    }
  }

  /**
   * GET /api/auth/me - Get current user from token
   */
  static async getMe(req: Request, res: Response) {
    try {
      const authHeader = req.headers.authorization;

      const bearerMatch = authHeader?.match(/^Bearer\s+(.+)$/i);
      if (!bearerMatch) {
        throw new UnauthorizedError('No token provided');
      }

      const token = bearerMatch[1].trim();
      if (!token) {
        throw new UnauthorizedError('No token provided');
      }

      const user = await AuthService.getUserFromToken(token);

      return sendSuccess(res, user);
    } catch (error) {
      if (error instanceof UnauthorizedError) {
        return res.status(401).json({
          success: false,
          message: error.message || 'Invalid or expired token',
        });
      }

      logger.error('Get current user failed', { error });
      return res.status(500).json({
        success: false,
        message: 'Internal server error',
      });
    }
  }
}