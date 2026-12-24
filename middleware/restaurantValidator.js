import { query } from 'express-validator';

const CATEGORIES = ['khmer', 'chinese', 'fast-food', 'drinks', 'other'];
const SORTS = ['rating', '-rating', 'name'];

// Rules for GET /api/restaurants (they only record errors; validate.js answers 400)
export const restaurantQueryRules = [
  query('category')
    .optional()
    .isIn(CATEGORIES)
    .withMessage(`category must be one of: ${CATEGORIES.join(', ')}`),

  query('search')
    .optional()
    .isString()
    .withMessage('search must be text'),

  query('sort')
    .optional()
    .isIn(SORTS)
    .withMessage(`sort must be one of: ${SORTS.join(', ')}`),
];
