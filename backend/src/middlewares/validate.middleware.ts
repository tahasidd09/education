import type { NextFunction, Request, Response } from "express";
import type { ZodSchema } from "zod";

/**
 * Validates { body, query, params } against a Zod schema and replaces
 * req.body with the parsed (and type-coerced) result before the handler runs.
 */
export function validate(schema: ZodSchema) {
  return (req: Request, res: Response, next: NextFunction) => {
    const result = schema.safeParse({
      body: req.body,
      query: req.query,
      params: req.params,
    });

    if (!result.success) {
      return next(result.error);
    }

    req.body = result.data.body ?? req.body;
    if (result.data.query) {
      Object.assign(req.query, result.data.query);
    }
    return next();
  };
}
