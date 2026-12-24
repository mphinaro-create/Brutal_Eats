import { validationResult } from 'express-validator';

// Reads the errors the rules recorded; if any, answer 400 and stop here
export default function validate(req, res, next) {
  const result = validationResult(req);

  if (result.isEmpty()) {
    return next();
  }

  const message = result
    .array()
    .map((e) => e.msg)
    .join(', ');

  return res.status(400).json({
    success: false,
    error: message,
  });
}
