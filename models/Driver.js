// TODO: write the schema and model for Driver.
// See Part 2 (Data models) on the assignment page.
import mongoose from 'mongoose';
import mongoosePaginate from 'mongoose-paginate-v2';

const driverSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Driver name is required'],
      trim: true,
    },
    phone: {
      type: String,
      required: [true, 'Phone number is required'],
      unique: true,
      trim: true,
    },
    vehicle: {
      type: String,
      required: [true, 'Vehicle type is required'],
      enum: {
        values: ['motorbike', 'tuktuk', 'car'],
        message: 'Vehicle type must be motorbike, tuktuk or car',
      },
    },
    isAvailable: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true },
);
driverSchema.plugin(mongoosePaginate);
export default mongoose.model('Driver', driverSchema);
