// Part 5, endpoints 6-10.
import mongoose from 'mongoose';
import MenuItem from '../models/MenuItem.js';
import Restaurant from '../models/Restaurant.js';

const createError = (statusCode, message) => {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
};

// 6. GET /api/menu-items
export const getAllMenuItems = async (req, res) => {
  const { restaurant, minPrice, maxPrice, isAvailable, sort } = req.query;
  const filter = {};

  // 1) restaurant
  if (restaurant !== undefined) {
    if (!mongoose.isValidObjectId(restaurant)) {
      throw createError(400, 'restaurant must be a valid id');
    }
    filter.restaurant = restaurant;
  }

  // 2) minPrice, maxPrice
  if (minPrice !== undefined || maxPrice !== undefined) {
    filter.price = {};

    if (minPrice !== undefined) {
      const min = Number(minPrice);
      if (Number.isNaN(min)) {
        throw createError(400, 'minPrice must be a number');
      }
      filter.price.$gte = min;
    }

    if (maxPrice !== undefined) {
      const max = Number(maxPrice);
      if (Number.isNaN(max)) {
        throw createError(400, 'maxPrice must be a number');
      }
      filter.price.$lte = max;
    }
  }

  // 3) isAvailable
  if (isAvailable !== undefined) {
    if (isAvailable !== 'true' && isAvailable !== 'false') {
      throw createError(400, 'isAvailable must be true or false');
    }
    filter.isAvailable = isAvailable === 'true';
  }

  // 4) sort
  if (sort !== undefined && !['price', '-price'].includes(sort)) {
    throw createError(400, 'sort must be price or -price');
  }

  const result = await MenuItem.paginate(filter, req.pagination);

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

// 7. GET /api/menu-items/:id
export const getMenuItem = async (req, res) => {
  const menuItem = await MenuItem.findById(req.params.id).populate(
    'restaurant',
    'name address',
  );

  if (!menuItem) {
    throw createError(404, 'Menu item not found');
  }

  res.status(200).json({ success: true, data: menuItem });
};

// 8. POST /api/menu-items
export const createMenuItem = async (req, res) => {
  const { name, description, price, restaurant, isAvailable } = req.body ?? {};

  if (restaurant) {
    const found = await Restaurant.findById(restaurant);
    if (!found) {
      throw createError(404, 'Restaurant not found');
    }
  }

  const menuItem = await MenuItem.create({
    name,
    description,
    price,
    restaurant,
    isAvailable,
  });

  res.status(201).json({ success: true, data: menuItem });
};

// 9. PATCH /api/menu-items/:id
export const updateMenuItem = async (req, res) => {
  const menuItem = await MenuItem.findById(req.params.id);

  if (!menuItem) {
    throw createError(404, 'Menu item not found');
  }

  // restaurant is not read from the body: an item cannot move to another restaurant
  const { name, description, price, isAvailable } = req.body ?? {};

  if (name !== undefined) menuItem.name = name;
  if (description !== undefined) menuItem.description = description;
  if (price !== undefined) menuItem.price = price;
  if (isAvailable !== undefined) menuItem.isAvailable = isAvailable;

  await menuItem.save();

  res.status(200).json({ success: true, data: menuItem });
};

// 10. DELETE /api/menu-items/:id
export const deleteMenuItem = async (req, res) => {
  const menuItem = await MenuItem.findByIdAndDelete(req.params.id);

  if (!menuItem) {
    throw createError(404, 'Menu item not found');
  }

  res.status(200).json({ success: true, message: 'Menu item deleted' });
};
