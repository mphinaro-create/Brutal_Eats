import 'dotenv/config';
import bcrypt from 'bcrypt';
import mongoose from 'mongoose';
import User from '../models/User.js';

// 1) ពិនិត្យ password
const password = process.env.SEED_PASSWORD;
if (!password || password.length < 8) {
  console.error('Add SEED_PASSWORD (8 characters or more) to .env first.');
  process.exit(1);
}

// 2) ភ្ជាប់ database ហើយធ្វើ hash
await mongoose.connect(process.env.MONGODB_URI);
const passwordHash = await bcrypt.hash(password, 12);

// 3) បង្កើត user ម្នាក់ សម្រាប់ role នីមួយៗ
for (const role of ['admin', 'staff', 'customer']) {
  await User.findOneAndUpdate(
    { email: `${role}@brutaleats.test` },
    { name: `Test ${role}`, role, passwordHash },
    { upsert: true },
  );
  console.log(`${role}: ${role}@brutaleats.test`);
}

// 4) ផ្តាច់ database
await mongoose.disconnect();
