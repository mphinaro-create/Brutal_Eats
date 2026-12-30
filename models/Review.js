// TODO: write the schema and model for Review.
// See Part 2 (Data models) on the assignment page.
import mongoose from 'mongoose';
import mongoosePaginate from 'mongoose-paginate-v2';

const reviewSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
    restaurant: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Restaurant',
      required: [true, 'Restaurant is required'],
    },
    customerName: {
      type: String,
      required: [true, 'Customer name is required'],
      trim: true,
      minLength: [2, 'Customer name must be at least 2 characters long'],
    },
    rating: {
      type: Number,
      required: [true, 'Rating is required'],
      min: [1, 'Rating must be from 1 to 5'],
      max: [5, 'Rating must be from 1 to 5'],
    },
    comment: {
      type: String,
      trim: true,
      maxLength: [500, 'Comment must be at most 500 characters long'],
    },
  },
  {
    timestamps: true,
  },
);
reviewSchema.plugin(mongoosePaginate);
export default mongoose.model('Review', reviewSchema);
