import { query } from 'express-validator';

const VEHICLES = ['motorbike', 'tuktuk', 'car'];

// Rules for GET /api/drivers (they only record errors; validate.js answers 400)
export const driverQueryRules = [
  query('vehicle')
    .optional()
    .custom((value) => VEHICLES.includes(value))
    .withMessage('Invalid vehicle'),

  query('isAvailable')
    .optional()
    .custom((value) => ['true', 'false'].includes(value))
    .withMessage('isAvailable must be true or false'),
];
