// TODO: write the controller functions. See Part 4, endpoints 1-5.
import Restaurant from '../models/Restaurant.js';
import MenuItem from '../models/MenuItem.js';
import Order from '../models/Order.js';
import Review from '../models/Review.js';

const CATEGORIES = ['khmer', 'chinese', 'fast-food', 'drinks', 'other'];
const SORTS = ['rating', '-rating', 'name'];

export const getAllRestaurants = async (req, res) => {
  const { category, search, sort } = req.query;
  const filter = {};

  // 1) category: must be one of the 5 categories
  if (category !== undefined) {
    if (!CATEGORIES.includes(category)) {
      const error = new Error(`category must be one of: ${CATEGORIES.join(', ')}`);
      error.statusCode = 400;
      throw error;
    }
    filter.category = category;
  }

  // 2) search: part of the name, big or small letters
  if (typeof search === 'string' && search !== '') {
    // escape characters like ( . * so they are read as normal text
    const safeSearch = search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    filter.name = { $regex: safeSearch, $options: 'i' };
  }

  // 3) sort: only rating, -rating or name
  if (sort !== undefined && !SORTS.includes(sort)) {
    const error = new Error(`sort must be one of: ${SORTS.join(', ')}`);
    error.statusCode = 400;
    throw error;
  }

  const result = await Restaurant.paginate(filter, req.pagination);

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

export const createRestaurant = async (req, res) => {
  const { name, category, address, phone, isOpen } = req.body ?? {};

  const restaurant = await Restaurant.create({
    name,
    category,
    address,
    phone,
    isOpen,
  });

  res.status(201).json({
    success: true,
    data: restaurant,
  });
};

export const replaceRestaurant = async (req, res) => {
  const restaurant = await Restaurant.findById(req.params.id);

  if (!restaurant) {
    const error = new Error('Restaurant not found');
    error.statusCode = 404;
    throw error;
  }

  const { name, category, address, phone, isOpen } = req.body ?? {};

  restaurant.name = name;
  restaurant.category = category;
  restaurant.address = address;
  restaurant.phone = phone;
  restaurant.isOpen = isOpen ?? true;

  await restaurant.save();

  res.status(200).json({
    success: true,
    data: restaurant,
  });
};

export const deleteRestaurant = async (req, res) => {
  // 1) Find the restaurant first (do not delete yet)
  const restaurant = await Restaurant.findById(req.params.id);

  if (!restaurant) {
    const error = new Error('Restaurant not found');
    error.statusCode = 404;
    throw error;
  }

  // 2) Rule: it must have no menu items
  const hasMenuItems = await MenuItem.exists({ restaurant: restaurant._id });

  if (hasMenuItems) {
    const error = new Error('Delete the menu items of this restaurant first');
    error.statusCode = 400;
    throw error;
  }

  // 3) Rule: it must have no pending or preparing order
  const hasActiveOrder = await Order.exists({
    restaurant: restaurant._id,
    status: { $in: ['pending', 'preparing'] },
  });

  if (hasActiveOrder) {
    const error = new Error('This restaurant still has an active order');
    error.statusCode = 400;
    throw error;
  }

  // 4) Delete its reviews, then the restaurant
  await Review.deleteMany({ restaurant: restaurant._id });
  await restaurant.deleteOne();

  res.status(200).json({
    success: true,
    message: 'Restaurant deleted',
  });
};
