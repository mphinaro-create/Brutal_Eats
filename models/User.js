import bcrypt from 'bcrypt';
import mongoose from 'mongoose';
import mongoosePaginate from 'mongoose-paginate-v2';

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Name is required'],
      trim: true,
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^[^\s@]+@[^\s@]+\.[^\s@]+$/, 'Email is not valid'],
    },
    // Pattern 1: លាក់ field នេះពេល find
    passwordHash: {
      type: String,
      select: false,
    },
    role: {
      type: String,
      enum: {
        values: ['customer', 'staff', 'admin'],
        message: 'Role must be customer, staff or admin',
      },
      default: 'customer',
    },
  },
  { timestamps: true },
);

// Pattern 2: hash ដោយស្វ័យប្រវត្តិ មុន save
userSchema.pre('save', async function () {
  if (!this.isModified('passwordHash')) return;
  this.passwordHash = await bcrypt.hash(this.passwordHash, 12);
});

// Pattern 3: ប្រៀបធៀប password
userSchema.methods.comparePassword = async function (candidatePassword) {
  if (!this.passwordHash) return false;
  return bcrypt.compare(candidatePassword, this.passwordHash);
};

// លុប hash ចេញពីគ្រប់ response
userSchema.set('toJSON', {
  transform: (doc, ret) => {
    delete ret.passwordHash;
    return ret;
  },
});

userSchema.plugin(mongoosePaginate);
export default mongoose.model('User', userSchema);
