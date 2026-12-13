import { NextFunction, Request, Response } from 'express';
import { createLogger } from '../utils/logger';

const logger = createLogger('ErrorHandler');

export function errorHandler(
  err: any,
  req: Request,
  res: Response,
  next: NextFunction
) {
  if (res.headersSent) {
    return next(err);
  }

  const statusCode =
    Number(err?.statusCode || err?.status) ||
    (err?.name === 'ValidationError' ? 400 : 500);

  const isValidation = statusCode === 400 || err?.name === 'ValidationError';
  const message =
    err?.message ||
    (isValidation ? 'Please provide a valid email address' : 'Internal server error');

  if (statusCode >= 500) {
    logger.error('Unhandled server error', {
      path: req.originalUrl,
      method: req.method,
      statusCode,
      error: err,
    });
  } else {
    logger.warn('Handled client error', {
      path: req.originalUrl,
      method: req.method,
      statusCode,
      message,
    });
  }

  const responsePayload: Record<string, any> = {
    success: false,
    message,
  };

  if (err?.code || isValidation) {
    responsePayload.error = {
      code: err?.code || 'VALIDATION_ERROR',
      message,
      ...(err?.details ? { details: err.details } : {}),
    };
  }

  return res.status(statusCode).json(responsePayload);
}