// TODO: create the router. See Part 4, endpoints 1-5.
import express from 'express';
import pagination from '../middleware/pagination.js';
import {
  getAllRestaurants,
  getRestaurant,
  createRestaurant,
  replaceRestaurant,
  deleteRestaurant,
} from '../controllers/restaurantController.js';

const router = express.Router();
router.get('/', pagination, getAllRestaurants);
router.get('/:id', getRestaurant);
router.post('/', createRestaurant);
router.put('/:id', replaceRestaurant);
router.delete('/:id', deleteRestaurant);

export default router;
