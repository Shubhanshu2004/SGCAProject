import { NextResponse } from 'next/server';
import { ZodError } from 'zod';

export class AppError extends Error {
  constructor(
    public message: string,
    public statusCode: number = 400,
    public details?: any
  ) {
    super(message);
    this.name = 'AppError';
  }
}

export class ValidationError extends AppError {
  constructor(message: string, details?: any) {
    super(message, 400, details);
    this.name = 'ValidationError';
  }
}

export class NotFoundError extends AppError {
  constructor(message: string) {
    super(message, 404);
    this.name = 'NotFoundError';
  }
}

export class ConflictError extends AppError {
  constructor(message: string, details?: any) {
    super(message, 409, details);
    this.name = 'ConflictError';
  }
}

export class ForbiddenError extends AppError {
  constructor(message: string) {
    super(message, 403);
    this.name = 'ForbiddenError';
  }
}

/**
 * Handle API errors and return appropriate responses
 */
export function handleError(error: unknown) {
  console.error('[Error Handler]', error);

  // Handle ZodError (validation errors)
  if (error instanceof ZodError) {
    return NextResponse.json(
      {
        error: 'Validation failed',
        details: error.flatten(),
      },
      { status: 400 }
    );
  }

  // Handle AppError subclasses
  if (error instanceof AppError) {
    return NextResponse.json(
      {
        error: error.message,
        ...(error.details && { details: error.details }),
      },
      { status: error.statusCode }
    );
  }

  // Handle generic errors
  if (error instanceof Error) {
    // Check for Supabase specific errors
    if (error.message.includes('violates unique constraint')) {
      return NextResponse.json(
        { error: 'Duplicate entry - this resource already exists' },
        { status: 409 }
      );
    }

    if (error.message.includes('relation') && error.message.includes('does not exist')) {
      return NextResponse.json(
        { error: 'Database table not found' },
        { status: 500 }
      );
    }

    return NextResponse.json(
      { error: error.message || 'An error occurred' },
      { status: 500 }
    );
  }

  // Fallback
  return NextResponse.json(
    { error: 'An unexpected error occurred' },
    { status: 500 }
  );
}
