// TODO: create the router. See Part 4, endpoints 1-5.
import express from 'express';
import { getAllRestaurants } from '../controllers/restaurantController.js';

const router = express.Router();
router.get('/', getAllRestaurants);
export default router;
