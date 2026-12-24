// Part 7, endpoints 16-20.
import Review from '../models/Review.js';
import Restaurant from '../models/Restaurant.js';

const createError = (statusCode, message) => {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
};

const SORTS = ['rating', '-rating'];

// Restaurant rating = average of all its reviews, 1 decimal place (0 = no reviews)
const updateRestaurantRating = async (restaurantId) => {
  const [result] = await Review.aggregate([
    { $match: { restaurant: restaurantId } },
    { $group: { _id: null, average: { $avg: '$rating' } } },
  ]);

  const average = result?.average ?? 0;
  const rating = Math.round(average * 10) / 10;

  await Restaurant.findByIdAndUpdate(restaurantId, { rating });
};

// 16. GET /api/restaurants/:restaurantId/reviews
export const getRestaurantReviews = async (req, res) => {
  const { rating, sort } = req.query;

  if (sort !== undefined && !SORTS.includes(sort)) {
    throw createError(400, 'sort must be rating or -rating');
  }

  const stars = Number(rating);
  if (
    rating !== undefined &&
    (!Number.isInteger(stars) || stars < 1 || stars > 5)
  ) {
    throw createError(400, 'Rating must be from 1 to 5');
  }

  const restaurant = await Restaurant.findById(req.params.restaurantId);
  if (!restaurant) {
    throw createError(404, 'Restaurant not found');
  }

  const filter = { restaurant: restaurant._id };
  if (rating !== undefined) {
    filter.rating = stars;
  }

  const result = await Review.paginate(filter, req.pagination);

  res.status(200).json({
    success: true,
    data: result.docs,
    pagination: {
      page: result.page,
      limit: result.limit,
      total: result.totalDocs,
      totalPages: result.totalPages,
      hasNextPage: result.hasNextPage,
      hasPrevPage: result.hasPrevPage,
    },
  });
};

// 17. POST /api/restaurants/:restaurantId/reviews
export const createReview = async (req, res) => {
  const restaurant = await Restaurant.findById(req.params.restaurantId);
  if (!restaurant) {
    throw createError(404, 'Restaurant not found');
  }

  const { customerName, rating, comment } = req.body ?? {};

  const review = await Review.create({
    restaurant: restaurant._id, // from the URL, never from the body
    customerName,
    rating,
    comment,
  });

  await updateRestaurantRating(review.restaurant);

  res.status(201).json({ success: true, data: review });
};

// 18. GET /api/reviews/:id
export const getReview = async (req, res) => {
  const review = await Review.findById(req.params.id).populate(
    'restaurant',
    'name',
  );

  if (!review) {
    throw createError(404, 'Review not found');
  }

  res.status(200).json({ success: true, data: review });
};

// 19. PATCH /api/reviews/:id
export const updateReview = async (req, res) => {
  const review = await Review.findById(req.params.id);
  if (!review) {
    throw createError(404, 'Review not found');
  }

  // only rating and comment can change
  const { rating, comment } = req.body ?? {};

  if (rating !== undefined) review.rating = rating;
  if (comment !== undefined) review.comment = comment;

  await review.save();
  await updateRestaurantRating(review.restaurant);

  res.status(200).json({ success: true, data: review });
};

// 20. DELETE /api/reviews/:id
export const deleteReview = async (req, res) => {
  const review = await Review.findByIdAndDelete(req.params.id);
  if (!review) {
    throw createError(404, 'Review not found');
  }

  await updateRestaurantRating(review.restaurant);

  res.status(200).json({ success: true, message: 'Review deleted' });
};
