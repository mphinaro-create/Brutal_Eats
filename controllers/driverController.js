// Part 8, endpoints 21-24. (Endpoint 25 is in orderController.js)
import Driver from '../models/Driver.js';
import Order from '../models/Order.js';

const createError = (statusCode, message) => {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
};

// Does this driver have an order that is not finished yet?
const hasActiveOrder = (driverId) =>
  Order.exists({
    driver: driverId,
    status: { $in: ['pending', 'preparing'] },
  });

// 21. GET /api/drivers
export const getAllDrivers = async (req, res) => {
  // vehicle and isAvailable are already checked by driverQueryRules + validate
  const { vehicle, isAvailable } = req.query;
  const filter = {};

  if (vehicle !== undefined) {
    filter.vehicle = vehicle;
  }
  if (isAvailable !== undefined) {
    filter.isAvailable = isAvailable === 'true';
  }

  // sort is not a query parameter of this endpoint, so always newest first
  const result = await Driver.paginate(filter, {
    ...req.pagination,
    sort: '-createdAt',
  });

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

// 22. POST /api/drivers
export const createDriver = async (req, res) => {
  const { name, phone, vehicle, isAvailable } = req.body ?? {};

  // a phone that is already used gives error 11000; errorHandler answers 400
  const driver = await Driver.create({ name, phone, vehicle, isAvailable });

  res.status(201).json({ success: true, data: driver });
};

// 23. PATCH /api/drivers/:id
export const updateDriver = async (req, res) => {
  const driver = await Driver.findById(req.params.id);
  if (!driver) {
    throw createError(404, 'Driver not found');
  }

  const { name, phone, vehicle, isAvailable } = req.body ?? {};

  if (isAvailable !== undefined && typeof isAvailable !== 'boolean') {
    throw createError(400, 'isAvailable must be true or false');
  }

  // a driver who is still delivering cannot become free
  if (isAvailable === true && (await hasActiveOrder(driver._id))) {
    throw createError(400, 'This driver still has an active order');
  }

  if (name !== undefined) driver.name = name;
  if (phone !== undefined) driver.phone = phone;
  if (vehicle !== undefined) driver.vehicle = vehicle;
  if (isAvailable !== undefined) driver.isAvailable = isAvailable;

  await driver.save();

  res.status(200).json({ success: true, data: driver });
};

// 24. DELETE /api/drivers/:id
export const deleteDriver = async (req, res) => {
  const driver = await Driver.findById(req.params.id);
  if (!driver) {
    throw createError(404, 'Driver not found');
  }

  if (await hasActiveOrder(driver._id)) {
    throw createError(400, 'This driver still has an active order');
  }

  await driver.deleteOne();

  res.status(200).json({ success: true, message: 'Driver deleted' });
};
