// Part 7, endpoints 16-20.
import express from 'express';
import pagination from '../middleware/pagination.js';
import {
  getRestaurantReviews,
  createReview,
  getReview,
  updateReview,
  deleteReview,
} from '../controllers/reviewController.js';

// Used under /api/restaurants/:restaurantId/reviews
// mergeParams lets this router read restaurantId from the parent path
export const restaurantReviewRoutes = express.Router({ mergeParams: true });

restaurantReviewRoutes.get('/', pagination, getRestaurantReviews); // 16
restaurantReviewRoutes.post('/', createReview); // 17

// Used under /api/reviews
const router = express.Router();

router.get('/:id', getReview); // 18
router.patch('/:id', updateReview); // 19
router.delete('/:id', deleteReview); // 20

export default router;
