// TODO: write the schema and model for Order (and the embedded OrderItem).
// See Part 2 (Data models) on the assignment page.
import mongoose from 'mongoose';
import mongoosePaginate from 'mongoose-paginate-v2';

const orderItemSchema = new mongoose.Schema(
  {
    menuItem: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'MenuItem',
      required: [true, 'Menu item is required'],
    },
    name: {
      type: String,
      required: [true, 'Item name is required'],
    },
    price: {
      type: Number,
      required: [true, 'Item price is required'],
    },
    quantity: {
      type: Number,
      required: [true, 'Quantity is required'],
      min: [1, 'Quantity must be at least 1'],
      validate: {
        validator: Number.isInteger,
        message: 'Quantity must be a whole number',
      },
    },
  },
  {
    _id: false,
  },
);

const orderSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
    customerName: {
      type: String,
      required: [true, 'Customer name is required'],
      trim: true,
    },
    customerPhone: {
      type: String,
      required: [true, 'Customer phone is required'],
      trim: true,
    },
    restaurant: {
      type: mongoose.Schema.Types.ObjectId,
      required: [true, 'Restaurant is required'],
      ref: 'Restaurant',
    },
    driver: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Driver',
    },
    items: {
      type: [orderItemSchema],
      validate: {
        validator: (items) => items.length > 0,
        message: 'Order needs at least one item',
      },
    },
    total: {
      type: Number,
      required: [true, 'Total is required'],
    },
    status: {
      type: String,
      enum: {
        values: ['pending', 'preparing', 'delivered', 'cancelled'],
        message: 'Status must be pending, preparing, delivered or cancelled',
      },
      default: 'pending',
    },
  },
  {
    timestamps: true,
  },
);
orderSchema.plugin(mongoosePaginate);
export default mongoose.model('Order', orderSchema);
