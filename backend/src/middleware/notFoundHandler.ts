import { Request, Response, NextFunction } from 'express';

export const notFoundHandler = (req: Request, res: Response, next: NextFunction): void => {
  res.status(404).json({
    success: false,
    error: {
      message: `路径 ${req.originalUrl} 不存在`,
      code: 'NOT_FOUND'
    },
    timestamp: new Date().toISOString()
  });
};
