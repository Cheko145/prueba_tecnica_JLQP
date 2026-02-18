import { Request, Response, NextFunction } from 'express';

interface AppError extends Error {
  statusCode?: number;
}

function errorHandler(err: AppError, _req: Request, res: Response, _next: NextFunction): void {
  console.error(`[Error] ${err.message}`);

  const statusCode = err.statusCode || 500;
  const message = statusCode === 500 ? 'Error interno del servidor' : err.message;

  res.status(statusCode).json({ error: message });
}

export default errorHandler;
