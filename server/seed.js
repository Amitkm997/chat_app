import dotenv from 'dotenv';
import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import { User } from './src/models/User.js';
import { connectDB } from './src/db.js';

dotenv.config();
await connectDB(process.env.MONGO_URI);

await User.deleteMany({});
const users = [
  { name: 'Alice', email: 'alice@test.com', password: 'alice123' },
  { name: 'Bob', email: 'bob@test.com', password: 'bob12345' },
  { name: 'Charlie', email: 'charlie@test.com', password: 'charlie123' }
];

for (const u of users) {
  const passwordHash = await bcrypt.hash(u.password, 10);
  await User.create({ name: u.name, email: u.email, passwordHash });
}

console.log('Seeded users');
await mongoose.disconnect();
