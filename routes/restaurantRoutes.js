// TODO: create the router. See Part 4, endpoints 1-5.
import express from 'express';
import pagination from '../middleware/pagination.js';
import validate from '../middleware/validate.js';
import { restaurantQueryRules } from '../middleware/restaurantValidator.js';
import {
  getAllRestaurants,
  getRestaurant,
  createRestaurant,
  replaceRestaurant,
  deleteRestaurant,
} from '../controllers/restaurantController.js';
import { authenticate, can } from '../middleware/auth.js';
const router = express.Router();
router.get('/', restaurantQueryRules, validate, pagination, getAllRestaurants);
router.get('/:id', getRestaurant);
router.post('/', authenticate, can('restaurant:write'), createRestaurant);
router.put('/:id', authenticate, can('restaurant:write'), replaceRestaurant);
router.delete('/:id', authenticate, can('restaurant:delete'), deleteRestaurant);

export default router;
