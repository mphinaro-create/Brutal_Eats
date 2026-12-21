// TODO: write the controller functions. See Part 4, endpoints 1-5.
import Restaurant from '../models/Restaurant.js';

export const getAllRestaurants = async (req, res) => {
  const page = Number(req.query.page) || 1;
  const limit = Number(req.query.limit) || 10;
  if (page < 1 || limit < 1) {
    return res.status(400).json({
      success: false,
      error: 'Page and limit must be 1 or more',
    });
  }
  const sort = req.query.sort || '-createdAt';
  const skip = (page - 1) * limit;

  const restaurants = await Restaurant.find()
    .sort(sort)
    .skip(skip)
    .limit(limit);

  const total = await Restaurant.countDocuments();
  const totalPages = Math.ceil(total / limit);

  res.status(200).json({
    success: true,
    data: restaurants,
    pagination: {
      page,
      limit,
      total,
      totalPages,
      hasNextPage: page < totalPages,
      hasPrevPage: page > 1,
    },
  });
};

export const getRestaurant = async (req, res) => {
  const restaurant = await Restaurant.findById(req.params.id);

  if (!restaurant) {
    const error = new Error('Restaurant not found');
    error.statusCode = 404;
    throw error;
  }

  res.status(200).json({
    success: true,
    data: restaurant,
  });
};
