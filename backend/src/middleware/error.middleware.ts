import { Request, Response, NextFunction } from 'express';
import { ZodError } from 'zod';
import { AppError } from '../shared/errors';
import { sendError } from '../shared/utils/api-response';

export function errorHandler(err: Error, _req: Request, res: Response, _next: NextFunction) {
  // Known application errors
  if (err instanceof AppError) {
    return sendError(res, err.code, err.message, err.statusCode, err.details);
  }

  // Zod validation errors
  if (err instanceof ZodError) {
    const details = err.errors.map((e) => ({
      field: e.path.join('.'),
      message: e.message,
    }));
    return sendError(res, 'INVALID_INPUT', 'Validation failed', 400, details);
  }

  // Prisma known request errors
  if (err.name === 'PrismaClientKnownRequestError') {
    const prismaErr = err as unknown as { code: string; meta?: { target?: string[] } };
    if (prismaErr.code === 'P2002') {
      const target = prismaErr.meta?.target?.join(', ') || 'field';
      return sendError(res, 'CONFLICT', `Duplicate value for ${target}`, 409);
    }
    if (prismaErr.code === 'P2025') {
      return sendError(res, 'NOT_FOUND', 'Record not found', 404);
    }
  }

  // Unknown errors
  console.error('Unhandled error:', err);
  return sendError(res, 'INTERNAL_ERROR', 'An unexpected error occurred', 500);
}
