import { Response } from 'express';
import type { IPaginationMeta } from '@mindloom/shared-types';

/**
 * Send a success response with the standard envelope.
 */
export function sendSuccess<T>(
  res: Response,
  data: T,
  message = 'Success',
  statusCode = 200,
  meta?: IPaginationMeta,
) {
  const response: Record<string, unknown> = {
    success: true,
    data,
    message,
  };
  if (meta) response.meta = meta;
  return res.status(statusCode).json(response);
}

/**
 * Send a created (201) response.
 */
export function sendCreated<T>(res: Response, data: T, message = 'Created successfully') {
  return sendSuccess(res, data, message, 201);
}

/**
 * Send a paginated success response.
 */
export function sendPaginated<T>(
  res: Response,
  data: T,
  total: number,
  page: number,
  limit: number,
  message = 'Success',
) {
  const meta: IPaginationMeta = {
    page,
    limit,
    total,
    totalPages: Math.ceil(total / limit),
  };
  return sendSuccess(res, data, message, 200, meta);
}
