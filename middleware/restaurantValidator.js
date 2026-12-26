import { query } from 'express-validator';

const CATEGORIES = ['khmer', 'chinese', 'fast-food', 'drinks', 'other'];
const SORTS = ['rating', '-rating', 'name'];

// Rules for GET /api/restaurants (they only record errors; validate.js answers 400)
export const restaurantQueryRules = [
  query('category')
    .optional()
    .custom((value) => CATEGORIES.includes(value))
    .withMessage(`category must be one of: ${CATEGORIES.join(', ')}`),

  query('search')
    .optional()
    .custom((value) => typeof value === 'string' && !value.includes('\0'))
    .withMessage('search must be text'),

  query('sort')
    .optional()
    .custom((value) => SORTS.includes(value))
    .withMessage(`sort must be one of: ${SORTS.join(', ')}`),
];
