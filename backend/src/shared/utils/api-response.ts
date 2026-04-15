import { Response } from 'express';

export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  hasNext: boolean;
  hasPrev: boolean;
}

export function sendSuccess(res: Response, data: unknown, statusCode = 200, meta?: PaginationMeta) {
  const response: Record<string, unknown> = {
    success: true,
    data,
  };
  if (meta) {
    response.meta = meta;
  }
  return res.status(statusCode).json(response);
}

export function sendError(
  res: Response,
  code: string,
  message: string,
  statusCode: number,
  details?: unknown
) {
  const response: Record<string, unknown> = {
    success: false,
    error: { code, message },
  };
  if (details) {
    (response.error as Record<string, unknown>).details = details;
  }
  return res.status(statusCode).json(response);
}

export function buildPaginationMeta(page: number, limit: number, total: number): PaginationMeta {
  const totalPages = Math.ceil(total / limit);
  return {
    page,
    limit,
    total,
    totalPages,
    hasNext: page < totalPages,
    hasPrev: page > 1,
  };
}
