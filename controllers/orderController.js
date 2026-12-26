// TODO: write the controller functions. See Part 6, endpoints 11-15.
import mongoose from 'mongoose';
import Order from '../models/Order.js';
import Restaurant from '../models/Restaurant.js';
import MenuItem from '../models/MenuItem.js';
import Driver from '../models/Driver.js';

const createError = (statusCode, message) => {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
};

const MAX_ITEMS = 50;
const STATUSES = ['pending', 'preparing', 'delivered', 'cancelled'];
export const createOrder = async (req, res) => {
  const { customerName, customerPhone, restaurant, items } = req.body ?? {};

  // 1) customer: check before touching the database
  if (typeof customerName !== 'string' || customerName.trim() === '') {
    throw createError(400, 'Customer name is required');
  }
  if (typeof customerPhone !== 'string' || customerPhone.trim() === '') {
    throw createError(400, 'Customer phone is required');
  }

  // 2) restaurant id: right shape?
  if (!mongoose.isValidObjectId(restaurant)) {
    throw createError(400, 'Restaurant must be a valid id');
  }

  // 3) items: check the shape of every item, still no database
  if (!Array.isArray(items) || items.length === 0) {
    throw createError(400, 'Order needs at least one item');
  }
  if (items.length > MAX_ITEMS) {
    throw createError(400, `An order can have at most ${MAX_ITEMS} items`);
  }

  for (const item of items) {
    if (!item || typeof item !== 'object') {
      throw createError(400, 'Each item must be an object');
    }
    if (!mongoose.isValidObjectId(item.menuItem)) {
      throw createError(400, 'Menu item must be a valid id');
    }
    if (!Number.isInteger(item.quantity) || item.quantity < 1) {
      throw createError(400, 'Quantity must be a whole number, 1 or more');
    }
  }

  // 4) restaurant: must exist and be open (database call 1)
  const foundRestaurant = await Restaurant.findById(restaurant);
  if (!foundRestaurant) {
    throw createError(404, 'Restaurant not found');
  }
  if (!foundRestaurant.isOpen) {
    throw createError(400, 'Restaurant is closed');
  }

  // 5) get all menu items in ONE query (database call 2)
  const ids = items.map((item) => item.menuItem);
  const menuItems = await MenuItem.find({ _id: { $in: ids } });

  // 6) build each order item from the database, never from the client
  const orderItems = items.map((item) => {
    const menuItem = menuItems.find((m) => m._id.equals(item.menuItem));

    if (!menuItem) {
      throw createError(404, 'Menu item not found');
    }
    if (!menuItem.restaurant.equals(foundRestaurant._id)) {
      throw createError(400, `${menuItem.name} is not from this restaurant`);
    }
    if (!menuItem.isAvailable) {
      throw createError(400, `${menuItem.name} is not available`);
    }

    return {
      menuItem: menuItem._id,
      name: menuItem.name,
      price: menuItem.price,
      quantity: item.quantity,
    };
  });

  // 7) total = sum of price × quantity, rounded to 2 decimals
  let sum = 0;
  for (const item of orderItems) {
    sum += item.price * item.quantity;
  }
  const total = Math.round(sum * 100) / 100;

  // 8) save. status is not sent: the schema default makes it 'pending'
  const order = await Order.create({
    customerName,
    customerPhone,
    restaurant: foundRestaurant._id,
    items: orderItems,
    total,
  });

  res.status(201).json({ success: true, data: order });
};
// 12. GET /api/orders
export const getAllOrders = async (req, res) => {
  const { status, customerPhone, restaurant } = req.query;
  const filter = {};

  if (status !== undefined) {
    if (!STATUSES.includes(status)) {
      throw createError(400, 'Invalid status');
    }
    filter.status = status;
  }

  if (customerPhone !== undefined) {
    filter.customerPhone = customerPhone;
  }

  if (restaurant !== undefined) {
    if (!mongoose.isValidObjectId(restaurant)) {
      throw createError(400, 'Invalid restaurant id');
    }
    filter.restaurant = restaurant;
  }
  const result = await Order.paginate(filter, {
    ...req.pagination,
    sort: '-createdAt',
    populate: [
      { path: 'restaurant', select: 'name phone' },
      { path: 'driver', select: 'name phone' },
    ],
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

// 13. GET /api/orders/:id
export const getOrder = async (req, res) => {
  const order = await Order.findById(req.params.id)
    .populate('restaurant', 'name phone')
    .populate('driver', 'name phone');

  if (!order) {
    throw createError(404, 'Order not found');
  }

  res.status(200).json({ success: true, data: order });
};

// The order lifecycle: current status -> statuses it can change to
const NEXT_STATUSES = {
  pending: ['preparing', 'cancelled'],
  preparing: ['delivered'],
  delivered: [],
  cancelled: [],
};

// 14. PATCH /api/orders/:id/status
export const updateOrderStatus = async (req, res) => {
  const { status } = req.body ?? {};

  if (!STATUSES.includes(status)) {
    throw createError(400, 'Invalid status');
  }

  const order = await Order.findById(req.params.id);
  if (!order) {
    throw createError(404, 'Order not found');
  }

  if (!NEXT_STATUSES[order.status].includes(status)) {
    throw createError(
      400,
      `Cannot change status from ${order.status} to ${status}`,
    );
  }

  order.status = status;
  await order.save();

  // the order is finished, so its driver is free again
  if (order.driver && ['delivered', 'cancelled'].includes(status)) {
    await Driver.findByIdAndUpdate(order.driver, { isAvailable: true });
  }

  res.status(200).json({ success: true, data: order });
};

// 15. DELETE /api/orders/:id
export const deleteOrder = async (req, res) => {
  const order = await Order.findById(req.params.id);
  if (!order) {
    throw createError(404, 'Order not found');
  }

  if (!['pending', 'cancelled'].includes(order.status)) {
    throw createError(400, 'Only pending or cancelled orders can be deleted');
  }

  await order.deleteOne();

  // only for pending: the driver of a cancelled order may have a new order now
  if (order.status === 'pending' && order.driver) {
    await Driver.findByIdAndUpdate(order.driver, { isAvailable: true });
  }

  res.status(204).end();
};

// 25. PATCH /api/orders/:id/driver
export const assignDriver = async (req, res) => {
  const { driver: driverId } = req.body ?? {};

  if (!mongoose.isValidObjectId(driverId)) {
    throw createError(400, 'Driver must be a valid id');
  }

  // 1) the order: exists, not finished, no driver yet
  const order = await Order.findById(req.params.id);
  if (!order) {
    throw createError(404, 'Order not found');
  }
  if (!['pending', 'preparing'].includes(order.status)) {
    throw createError(400, `Cannot assign a driver to a ${order.status} order`);
  }
  if (order.driver) {
    throw createError(400, 'This order already has a driver');
  }

  // 2) the driver: exists
  const driver = await Driver.findById(driverId);
  if (!driver) {
    throw createError(404, 'Driver not found');
  }

  // 3) take the driver only if still free: check and change in ONE step,
  //    so two orders can never take the same driver at the same time
  const takenDriver = await Driver.findOneAndUpdate(
    { _id: driver._id, isAvailable: true },
    { isAvailable: false },
  );
  if (!takenDriver) {
    throw createError(400, 'Driver is not available');
  }

  // 4) ដាក់ driver ចូល order តែពេល order នៅគ្មាន driver
  //    ពិនិត្យ និងកែក្នុងជំហានតែមួយ ព្រោះ request 2 អាចមកព្រមគ្នា
  const updatedOrder = await Order.findOneAndUpdate(
    // ក) លក្ខខណ្ឌ: រក order ដែលត្រូវទាំង 3 ចំណុច
    {
      _id: order._id, // order នេះ
      driver: null, // នៅគ្មាន driver
      status: { $in: ['pending', 'preparing'] }, // មិនទាន់ចប់
    },
    // ខ) ការកែ: ដាក់ id របស់ driver
    { driver: driver._id },
    // គ) យក order ក្រោយកែ មិនមែនមុនកែ
    { returnDocument: 'after' },
  ).populate('driver', 'name phone'); // id → { _id, name, phone }

  // null = រកមិនឃើញ ព្រោះ request ផ្សេងបានយក order នេះមុន
  if (!updatedOrder) {
    // ដោះលែង driver ដែលជំហាន 3 បានយក បើមិនដូច្នេះគាត់ជាប់ «រវល់» រហូត
    await Driver.findByIdAndUpdate(driver._id, { isAvailable: true });
    throw createError(400, 'This order already has a driver');
  }

  res.status(200).json({ success: true, data: updatedOrder });
};
