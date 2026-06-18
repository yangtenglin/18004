import type { Request, Response, NextFunction } from 'express';

export function errorHandler(
  err: Error,
  req: Request,
  res: Response,
  next: NextFunction
): void {
  console.error(`[Error] ${req.method} ${req.path}:`, err);
  res.status(500).json({
    error: err.message || 'Internal Server Error',
    timestamp: new Date().toISOString()
  });
}

export function notFoundHandler(req: Request, res: Response): void {
  res.status(404).json({
    error: `Route ${req.method} ${req.path} not found`,
    timestamp: new Date().toISOString()
  });
}

export function validateBody(schema: Record<string, string>) {
  return (req: Request, res: Response, next: NextFunction): void => {
    const missing: string[] = [];
    for (const [key, type] of Object.entries(schema)) {
      if (req.body[key] === undefined) {
        missing.push(key);
      } else if (type !== 'any' && typeof req.body[key] !== type) {
        res.status(400).json({ error: `Field ${key} must be of type ${type}` });
        return;
      }
    }
    if (missing.length > 0) {
      res.status(400).json({ error: `Missing required fields: ${missing.join(', ')}` });
      return;
    }
    next();
  };
}
