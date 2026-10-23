// apps/server/src/middleware/validate.ts

import type { NextFunction, Request, Response } from 'express';
import type { ZodTypeAny } from 'zod';

/** Parses req.body with a Zod schema; unknown keys are rejected by `.strict()` schemas. */
export function validateBody(schema: ZodTypeAny) {
  return (req: Request, _res: Response, next: NextFunction): void => {
    const result = schema.safeParse(req.body);
    if (!result.success) return next(result.error);
    req.body = result.data;
    next();
  };
}
